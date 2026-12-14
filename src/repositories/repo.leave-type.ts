import { prisma } from "#/db";
import { AppError } from "#/lib/app-error";
import type {
	LeaveTypeInput,
	LeaveTypeUpdateInput,
} from "#/schemas/schema.leave-type";

const leaveTypeSelect = {
	id: true,
	name: true,
	quota_per_year: true,
	is_active: true,
	created_at: true,
	updated_at: true,
	_count: { select: { leave_requests: true, leave_balances: true } },
} as const;

// unique di DB case-sensitive, jadi "Cuti Tahunan" dan "cuti tahunan" lolos.
// Cek manual tanpa membedakan huruf besar/kecil.
const assertNameAvailable = async (name: string, exceptId?: string) => {
	const exists = await prisma.leaveType.findFirst({
		where: {
			name: { equals: name, mode: "insensitive" },
			...(exceptId ? { id: { not: exceptId } } : {}),
		},
		select: { id: true },
	});

	if (exists) {
		throw new AppError("CONFLICT", "Nama jenis cuti sudah digunakan", 409);
	}
};

// untuk dropdown/filter; semua jenis cuti termasuk yang nonaktif (riwayat tetap terbaca)
export const getLeaveTypeOptionsRepoFn = () =>
	prisma.leaveType.findMany({
		orderBy: { name: "asc" },
		select: { id: true, name: true, is_active: true },
	});

export const getLeaveTypesRepoFn = () =>
	prisma.leaveType.findMany({
		orderBy: { name: "asc" },
		select: leaveTypeSelect,
	});

export const createLeaveTypeRepoFn = async (values: LeaveTypeInput) => {
	await assertNameAvailable(values.name);

	return prisma.leaveType.create({
		data: values,
		select: leaveTypeSelect,
	});
};

export const updateLeaveTypeRepoFn = async ({
	id,
	...values
}: LeaveTypeUpdateInput) => {
	const current = await prisma.leaveType.findUnique({
		where: { id },
		select: { id: true },
	});
	if (!current) {
		throw new AppError("NOT_FOUND", "Jenis cuti tidak ditemukan", 404);
	}

	await assertNameAvailable(values.name, id);

	return prisma.leaveType.update({
		where: { id },
		data: values,
		select: leaveTypeSelect,
	});
};

export const deleteLeaveTypeRepoFn = async (id: string) => {
	const current = await prisma.leaveType.findUnique({
		where: { id },
		select: {
			id: true,
			_count: { select: { leave_requests: true, leave_balances: true } },
		},
	});
	if (!current) {
		throw new AppError("NOT_FOUND", "Jenis cuti tidak ditemukan", 404);
	}

	// relasi di schema onDelete: Restrict, jadi cek dulu supaya pesannya jelas
	if (current._count.leave_requests > 0 || current._count.leave_balances > 0) {
		throw new AppError(
			"CONFLICT",
			"Jenis cuti sudah dipakai dan tidak bisa dihapus. Nonaktifkan saja.",
			409,
		);
	}

	await prisma.leaveType.delete({ where: { id } });
	return { id };
};
