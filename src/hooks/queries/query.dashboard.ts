import { queryOptions } from "@tanstack/react-query";
import {
	getAdminDashboardFn,
	getHrDashboardFn,
} from "#/functions/fn.dashboard";
import type {
	getAdminDashboardRepoFn,
	getHrDashboardRepoFn,
} from "#/repositories/repo.dashboard";

export type AdminDashboard = Awaited<
	ReturnType<typeof getAdminDashboardRepoFn>
>;

export type HrDashboard = Awaited<ReturnType<typeof getHrDashboardRepoFn>>;

export const dashboardKeys = {
	all: ["dashboard"] as const,
	admin: () => ["dashboard", "admin"] as const,
	hr: () => ["dashboard", "hr"] as const,
};

export const adminDashboardQueryOptions = () =>
	queryOptions({
		queryKey: dashboardKeys.admin(),
		queryFn: () => getAdminDashboardFn(),
		staleTime: 30_000,
	});

export const hrDashboardQueryOptions = () =>
	queryOptions({
		queryKey: dashboardKeys.hr(),
		queryFn: () => getHrDashboardFn(),
		staleTime: 30_000,
	});
