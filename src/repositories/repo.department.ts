import { prisma } from "#/db";
import { AppError } from "#/lib/app-error";
import type {
	DepartmentInput,
	DepartmentUpdateInput,
} from "#/schemas/schema.department";

// unique di DB case-sensitive, cek manual tanpa membedakan huruf besar/kecil
const assertNameAvailable = async (name: string, exceptId?: string) => {
	const exists = await prisma.department.findFirst({
		where: {
			name: { equals: name, mode: "insensitive" },
			...(exceptId ? { id: { not: exceptId } } : {}),
		},
		select: { id: true },
	});

	if (exists) {
		throw new AppError("CONFLICT", "Nama department sudah digunakan", 409);
	}
};

export const getDepartmentsRepoFn = async () => {
	const rows = await prisma.department.findMany({
		orderBy: { name: "asc" },
		select: {
			id: true,
			name: true,
			created_at: true,
			updated_at: true,
			_count: { select: { employees: true } },
			// manager aktif di department ini
			employees: {
				where: {
					is_active: true,
					user: { role: "MANAGER", is_active: true },
				},
				select: { id: true, first_name: true, last_name: true },
			},
		},
	});

	return rows.map(({ employees, _count, ...dept }) => ({
		...dept,
		employee_count: _count.employees,
		managers: employees.map((m) => ({
			id: m.id,
			full_name: [m.first_name, m.last_name].filter(Boolean).join(" "),
		})),
	}));
};

export const createDepartmentRepoFn = async (values: DepartmentInput) => {
	await assertNameAvailable(values.name);

	return prisma.department.create({
		data: values,
		select: { id: true, name: true },
	});
};

export const updateDepartmentRepoFn = async ({
	id,
	...values
}: DepartmentUpdateInput) => {
	const current = await prisma.department.findUnique({
		where: { id },
		select: { id: true },
	});
	if (!current) {
		throw new AppError("NOT_FOUND", "Department tidak ditemukan", 404);
	}

	await assertNameAvailable(values.name, id);

	return prisma.department.update({
		where: { id },
		data: values,
		select: { id: true, name: true },
	});
};

export const deleteDepartmentRepoFn = async (id: string) => {
	const current = await prisma.department.findUnique({
		where: { id },
		select: { id: true, _count: { select: { employees: true } } },
	});
	if (!current) {
		throw new AppError("NOT_FOUND", "Department tidak ditemukan", 404);
	}

	if (current._count.employees > 0) {
		throw new AppError(
			"CONFLICT",
			`Department masih memiliki ${current._count.employees} karyawan. Pindahkan karyawan terlebih dahulu.`,
			409,
		);
	}

	await prisma.department.delete({ where: { id } });
	return { id };
};
