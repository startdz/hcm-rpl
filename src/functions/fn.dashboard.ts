import { createServerFn } from "@tanstack/react-start";
import { requireRole } from "#/middlewares/midd.auth";
import { getAdminDashboardRepoFn } from "#/repositories/repo.dashboard";

export const getAdminDashboardFn = createServerFn({ method: "GET" })
	.middleware([requireRole("ADMIN")])
	.handler(() => getAdminDashboardRepoFn());
