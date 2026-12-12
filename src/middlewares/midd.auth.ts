import { createMiddleware } from "@tanstack/react-start";
import type { Role } from "#/generated/prisma/client";
import { AppError } from "#/lib/app-error";
import { getAuthUser } from "#/lib/auth.server";

export const authMiddleware = createMiddleware({ type: "function" }).server(
	async ({ next }) => {
		const user = await getAuthUser();

		if (!user) {
			throw new AppError("UNAUTHORIZED", "Silakan login terlebih dahulu", 401);
		}

		return next({ context: { user } });
	},
);

export const requireRole = (...roles: Role[]) =>
	createMiddleware({ type: "function" })
		.middleware([authMiddleware])
		.server(async ({ next, context }) => {
			if (!roles.includes(context.user.role)) {
				throw new AppError("FORBIDDEN", "Anda tidak memiliki akses", 403);
			}
			return next();
		});
