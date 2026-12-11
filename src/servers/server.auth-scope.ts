import type { Prisma } from "#/generated/prisma/client";
import { AppError } from "#/lib/app-error";
import type { AuthUser } from "#/lib/auth.server";

const forbidden = (msg = "Anda tidak memiliki akses ke data ini") =>
	new AppError("FORBIDDEN", msg, 403);

/**
 * Filter Prisma untuk data karyawan sesuai role.
 * - ADMIN/HR : semua department (boleh filter department tertentu)
 * - MANAGER  : hanya department sendiri; minta department lain = DITOLAK 403
 * - STAFF    : tidak boleh melihat daftar karyawan
 */
export const employeeScope = (
	user: AuthUser,
	requestedDepartmentId?: string,
): Prisma.EmployeeWhereInput => {
	switch (user.role) {
		case "ADMIN":
		case "HR":
			return requestedDepartmentId
				? { department_id: requestedDepartmentId }
				: {};

		case "MANAGER":
			if (
				requestedDepartmentId &&
				requestedDepartmentId !== user.department_id
			) {
				throw forbidden("Anda tidak boleh mengakses department lain");
			}
			return { department_id: user.department_id };

		default:
			throw forbidden();
	}
};

/**
 * Filter Prisma untuk pengajuan cuti sesuai role.
 * - STAFF    : hanya milik sendiri
 * - MANAGER  : hanya karyawan di department sendiri
 * - HR/ADMIN : semua
 */
export const leaveRequestScope = (
	user: AuthUser,
): Prisma.LeaveRequestWhereInput => {
	switch (user.role) {
		case "STAFF":
			return { employee_id: user.employee_id };
		case "MANAGER":
			return { employee: { department_id: user.department_id } };
		default:
			return {};
	}
};
