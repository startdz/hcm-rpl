import bcrypt from "bcryptjs";
import { prisma } from "#/db";
import type { Prisma } from "#/generated/prisma/client";
import { resolveDepartmentId } from "#/lib/access-scope.server";
import { AppError } from "#/lib/app-error";
import type { AuthUser } from "#/lib/auth.server";
import type {
	EmployeeCreateInput,
	EmployeeUpdateInput,
} from "#/schemas/schema.employee";

const employeeSelect = {
	id: true,
	first_name: true,
	last_name: true,
	phone: true,
	gender: true,
	full_address: true,
	date_birth: true,
	is_active: true,
	created_at: true,
	department: { select: { id: true, name: true } },
	user: {
		select: {
			id: true,
			email: true,
			username: true,
			role: true,
			is_active: true,
		},
	},
} as const;

// @db.Date disimpan sebagai tanggal saja; pakai UTC supaya tidak bergeser oleh zona waktu server
const toDateOnly = (value: string) => new Date(`${value}T00:00:00.000Z`);

const fullName = (e: { first_name: string; last_name: string | null }) =>
	[e.first_name, e.last_name].filter(Boolean).join(" ");

const assertDepartmentExists = async (id: string) => {
	const dept = await prisma.department.findUnique({
		where: { id },
		select: { id: true },
	});
	if (!dept) {
		throw new AppError("NOT_FOUND", "Department tidak ditemukan", 404);
	}
};

// email & username sudah dinormalkan huruf kecil oleh schema
const assertAccountAvailable = async (
	{ email, username }: { email: string; username: string },
	exceptUserId?: string,
) => {
	const clash = await prisma.user.findFirst({
		where: {
			OR: [{ email }, { username }],
			...(exceptUserId ? { id: { not: exceptUserId } } : {}),
		},
		select: { email: true },
	});

	if (clash) {
		throw new AppError(
			"CONFLICT",
			clash.email === email
				? "Email sudah digunakan"
				: "Username sudah digunakan",
			409,
		);
	}
};

// Daftar karyawan sesuai scope role (versi ringkas, tanpa alamat & tanggal lahir)
export const getEmployeesRepoFn = async (
	user: AuthUser,
	requestedDepartmentId?: string,
) => {
	const departmentId = resolveDepartmentId(user, requestedDepartmentId);

	const rows = await prisma.employee.findMany({
		where: departmentId ? { department_id: departmentId } : {},
		orderBy: [{ is_active: "desc" }, { first_name: "asc" }],
		select: {
			id: true,
			first_name: true,
			last_name: true,
			phone: true,
			is_active: true,
			department: { select: { name: true } },
			user: { select: { email: true, username: true, role: true } },
		},
	});

	return rows.map((r) => ({
		id: r.id,
		name: fullName(r),
		phone: r.phone,
		is_active: r.is_active,
		department: r.department.name,
		email: r.user?.email ?? null,
		username: r.user?.username ?? null,
		role: r.user?.role ?? null,
		is_me: r.id === user.employee_id,
	}));
};

// Aturan: department yang masih punya karyawan aktif harus punya >= 1 manager aktif.
// Dipanggil DI DALAM transaksi, jadi pelanggaran otomatis di-rollback.
const assertDepartmentHasManager = async (
	tx: Prisma.TransactionClient,
	departmentId: string,
) => {
	const activeCount = await tx.employee.count({
		where: { department_id: departmentId, is_active: true },
	});
	if (activeCount === 0) return;

	const managerCount = await tx.employee.count({
		where: {
			department_id: departmentId,
			is_active: true,
			user: { role: "MANAGER", is_active: true },
		},
	});

	if (managerCount === 0) {
		throw new AppError(
			"CONFLICT",
			"Department harus memiliki minimal 1 manager aktif. Tambahkan atau pilih manager terlebih dahulu.",
			409,
		);
	}
};

export const listEmployeesRepoFn = () =>
	prisma.employee.findMany({
		orderBy: [{ department: { name: "asc" } }, { first_name: "asc" }],
		select: employeeSelect,
	});

export const createEmployeeRepoFn = async (values: EmployeeCreateInput) => {
	await assertDepartmentExists(values.department_id);
	await assertAccountAvailable(values);

	const password_hash = await bcrypt.hash(values.password, 10);

	return prisma.$transaction(async (tx) => {
		const employee = await tx.employee.create({
			data: {
				first_name: values.first_name,
				last_name: values.last_name || null,
				phone: values.phone,
				gender: values.gender,
				full_address: values.full_address,
				date_birth: toDateOnly(values.date_birth),
				is_active: values.is_active,
				department_id: values.department_id,
				user: {
					create: {
						email: values.email,
						username: values.username,
						password_hash,
						role: values.role,
						is_active: values.is_active,
					},
				},
			},
			select: { id: true },
		});

		await assertDepartmentHasManager(tx, values.department_id);
		return employee;
	});
};

export const updateEmployeeRepoFn = async (
	values: EmployeeUpdateInput,
	actor: AuthUser,
) => {
	const current = await prisma.employee.findUnique({
		where: { id: values.id },
		select: {
			id: true,
			department_id: true,
			user: { select: { id: true, role: true } },
		},
	});
	if (!current?.user) {
		throw new AppError("NOT_FOUND", "Karyawan tidak ditemukan", 404);
	}
	const userId = current.user.id;

	// admin tidak boleh mengunci dirinya sendiri
	const isSelf = actor.employee_id === current.id;
	if (isSelf && (values.role !== current.user.role || !values.is_active)) {
		throw new AppError(
			"FORBIDDEN",
			"Anda tidak dapat mengubah role atau menonaktifkan akun sendiri",
			403,
		);
	}

	if (values.department_id !== current.department_id) {
		await assertDepartmentExists(values.department_id);
	}
	await assertAccountAvailable(values, userId);

	const password_hash = values.password
		? await bcrypt.hash(values.password, 10)
		: undefined;

	// akun dinonaktifkan atau password direset admin = paksa logout
	const revokeSessions = !isSelf && (!values.is_active || !!password_hash);

	await prisma.$transaction(async (tx) => {
		await tx.employee.update({
			where: { id: values.id },
			data: {
				first_name: values.first_name,
				last_name: values.last_name || null,
				phone: values.phone,
				gender: values.gender,
				full_address: values.full_address,
				date_birth: toDateOnly(values.date_birth),
				is_active: values.is_active,
				department_id: values.department_id,
				user: {
					update: {
						email: values.email,
						username: values.username,
						role: values.role,
						is_active: values.is_active,
						...(password_hash ? { password_hash } : {}),
					},
				},
			},
		});

		if (revokeSessions) {
			await tx.session.deleteMany({ where: { user_id: userId } });
		}

		await assertDepartmentHasManager(tx, values.department_id);
		if (current.department_id !== values.department_id) {
			await assertDepartmentHasManager(tx, current.department_id);
		}
	});

	return { id: values.id };
};

export const deleteEmployeeRepoFn = async (id: string, actor: AuthUser) => {
	if (actor.employee_id === id) {
		throw new AppError(
			"FORBIDDEN",
			"Anda tidak dapat menghapus akun sendiri",
			403,
		);
	}

	const current = await prisma.employee.findUnique({
		where: { id },
		select: {
			department_id: true,
			_count: { select: { leave_requests: true, leave_approvals: true } },
		},
	});
	if (!current) {
		throw new AppError("NOT_FOUND", "Karyawan tidak ditemukan", 404);
	}

	if (current._count.leave_requests > 0 || current._count.leave_approvals > 0) {
		throw new AppError(
			"CONFLICT",
			"Karyawan memiliki riwayat cuti dan tidak bisa dihapus. Nonaktifkan saja.",
			409,
		);
	}

	// user, session, dan leave_balances ikut terhapus (onDelete: Cascade)
	await prisma.$transaction(async (tx) => {
		await tx.employee.delete({ where: { id } });
		await assertDepartmentHasManager(tx, current.department_id);
	});

	return { id };
};
