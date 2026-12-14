import { AppError } from "#/lib/app-error";
import type { AuthUser } from "#/lib/auth.server";

/**
 * Menentukan department yang boleh diakses.
 * - ADMIN/HR : bebas (undefined = semua department)
 * - MANAGER  : dikunci ke department sendiri; meminta department lain = DITOLAK 403
 * - lainnya  : tidak punya akses
 */
export const resolveDepartmentId = (user: AuthUser, requested?: string) => {
	switch (user.role) {
		case "ADMIN":
		case "HR":
			return requested;
		case "MANAGER":
			if (requested && requested !== user.department_id) {
				throw new AppError(
					"FORBIDDEN",
					"Anda tidak boleh mengakses data department lain",
					403,
				);
			}
			return user.department_id;
		default:
			throw new AppError("FORBIDDEN", "Anda tidak memiliki akses", 403);
	}
};
