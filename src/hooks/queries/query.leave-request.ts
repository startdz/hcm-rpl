import { keepPreviousData, queryOptions } from "@tanstack/react-query";
import {
	getLeaveRequestDetailFn,
	listLeaveRequestsFn,
} from "#/functions/fn.leave-request";
import type {
	getLeaveRequestDetailRepoFn,
	listLeaveRequestsRepoFn,
} from "#/repositories/repo.leave-request";
import type { LeaveRequestFilter } from "#/schemas/schema.leave-request";

export type LeaveRequestList = Awaited<
	ReturnType<typeof listLeaveRequestsRepoFn>
>;
export type LeaveRequestRow = LeaveRequestList["rows"][number];
export type LeaveRequestDetail = Awaited<
	ReturnType<typeof getLeaveRequestDetailRepoFn>
>;

const ALL = ["leave-requests"] as const;

export const leaveRequestKeys = {
	all: ALL,
	list: (filter: LeaveRequestFilter) => [...ALL, "list", filter] as const,
	detail: (id: string) => [...ALL, "detail", id] as const,
};

export const leaveRequestsQueryOptions = (filter: LeaveRequestFilter) =>
	queryOptions({
		queryKey: leaveRequestKeys.list(filter),
		queryFn: () => listLeaveRequestsFn({ data: filter }),
		placeholderData: keepPreviousData, // ganti halaman/filter tanpa tabel berkedip kosong
	});

export const leaveRequestDetailQueryOptions = (id: string) =>
	queryOptions({
		queryKey: leaveRequestKeys.detail(id),
		queryFn: () => getLeaveRequestDetailFn({ data: { id } }),
	});
