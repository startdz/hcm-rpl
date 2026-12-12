import { queryOptions } from "@tanstack/react-query";
import { getAdminDashboardFn } from "#/functions/fn.dashboard";
import type { getAdminDashboardRepoFn } from "#/repositories/repo.dashboard";

export type AdminDashboard = Awaited<
	ReturnType<typeof getAdminDashboardRepoFn>
>;

export const dashboardKeys = {
	all: ["dashboard"] as const,
	admin: () => ["dashboard", "admin"] as const,
};

export const adminDashboardQueryOptions = () =>
	queryOptions({
		queryKey: dashboardKeys.admin(),
		queryFn: () => getAdminDashboardFn(),
		staleTime: 30_000,
	});
