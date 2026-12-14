import { queryOptions } from "@tanstack/react-query";
import {
	getAdminDashboardFn,
	getHrDashboardFn,
	getManagerDashboardFn,
	getStaffDashboardFn,
} from "#/functions/fn.dashboard";
import type {
	getAdminDashboardRepoFn,
	getHrDashboardRepoFn,
	getManagerDashboardRepoFn,
	getStaffDashboardRepoFn,
} from "#/repositories/repo.dashboard";

export type AdminDashboard = Awaited<
	ReturnType<typeof getAdminDashboardRepoFn>
>;

export type ManagerDashboardData = Awaited<
	ReturnType<typeof getManagerDashboardRepoFn>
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

export const managerDashboardQueryOptions = () =>
	queryOptions({
		queryKey: [...dashboardKeys.all, "manager"] as const,
		queryFn: () => getManagerDashboardFn(),
	});

export type StaffDashboardData = Awaited<
	ReturnType<typeof getStaffDashboardRepoFn>
>;

export const staffDashboardQueryOptions = () =>
	queryOptions({
		queryKey: [...dashboardKeys.all, "staff"] as const,
		queryFn: () => getStaffDashboardFn(),
	});
