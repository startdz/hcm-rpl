import { createServerFn } from "@tanstack/react-start";
import { requireRole } from "#/middlewares/midd.auth";
import {
	getAdminDashboardRepoFn,
	getHrDashboardRepoFn,
	getManagerDashboardRepoFn,
	getStaffDashboardRepoFn,
} from "#/repositories/repo.dashboard";

export const getAdminDashboardFn = createServerFn({ method: "GET" })
	.middleware([requireRole("ADMIN")])
	.handler(() => getAdminDashboardRepoFn());

export const getHrDashboardFn = createServerFn({ method: "GET" })
	.middleware([requireRole("HR")])
	.handler(() => getHrDashboardRepoFn());

export const getManagerDashboardFn = createServerFn({ method: "GET" })
	.middleware([requireRole("MANAGER")] as const)
	.handler(({ context }) => getManagerDashboardRepoFn(context.user));

export const getStaffDashboardFn = createServerFn({ method: "GET" })
	.middleware([requireRole("STAFF")] as const)
	.handler(({ context }) => getStaffDashboardRepoFn(context.user));
