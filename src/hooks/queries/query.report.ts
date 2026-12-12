import { keepPreviousData, queryOptions } from "@tanstack/react-query";
import { getLeaveReportFn } from "#/functions/fn.report";
import type { getLeaveReportRepoFn } from "#/repositories/repo.report";
import type { ReportFilter } from "#/schemas/schema.report";

export type LeaveReport = Awaited<ReturnType<typeof getLeaveReportRepoFn>>;

export const reportKeys = {
	all: ["reports"] as const,
	leave: (filter: ReportFilter) => ["reports", "leave", filter] as const,
};

export const leaveReportQueryOptions = (filter: ReportFilter) =>
	queryOptions({
		queryKey: reportKeys.leave(filter),
		queryFn: () => getLeaveReportFn({ data: filter }),
		placeholderData: keepPreviousData,
	});
