import { prisma } from "#/db";
import { AppError } from "#/lib/app-error";
import type { AuthUser } from "#/lib/auth.server";
import { employeeScope } from "#/servers/server.auth-scope";

const employeeSelect = {
	id: true,
	first_name: true,
	last_name: true,
	phone: true,
	gender: true,
	is_active: true,
	department: { select: { id: true, name: true } },
	user: { select: { email: true, username: true, role: true } },
} as const;

export const getEmployeesRepoFn = async (
	user: AuthUser,
	requestedDepartmentId?: string,
) => {
	return prisma.employee.findMany({
		where: employeeScope(user, requestedDepartmentId),
		select: employeeSelect,
		orderBy: { first_name: "asc" },
	});
};

export const getEmployeeByIdRepoFn = async (user: AuthUser, id: string) => {
	// scope ikut masuk ke WHERE, jadi ID karyawan department lain
	// tidak akan pernah ditemukan oleh manager
	const employee = await prisma.employee.findFirst({
		where: { id, ...employeeScope(user) },
		select: employeeSelect,
	});

	if (!employee) {
		throw new AppError("NOT_FOUND", "Karyawan tidak ditemukan", 404);
	}

	return employee;
};
