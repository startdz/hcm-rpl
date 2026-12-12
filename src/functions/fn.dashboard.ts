import { createServerFn } from "@tanstack/react-start";
import { requireRole } from "#/middlewares/midd.auth";
import {
	getAdminDashboardRepoFn,
	getHrDashboardRepoFn,
} from "#/repositories/repo.dashboard";

export const getAdminDashboardFn = createServerFn({ method: "GET" })
	.middleware([requireRole("ADMIN")])
	.handler(() => getAdminDashboardRepoFn());

export const getHrDashboardFn = createServerFn({ method: "GET" })
	.middleware([requireRole("HR")])
	.handler(() => getHrDashboardRepoFn());
