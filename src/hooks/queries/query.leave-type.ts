import { queryOptions } from "@tanstack/react-query";
import {
	getLeaveTypeOptionsFn,
	getLeaveTypesFn,
} from "#/functions/fn.leave-type";
import type { getLeaveTypesRepoFn } from "#/repositories/repo.leave-type";

export type LeaveTypeItem = Awaited<
	ReturnType<typeof getLeaveTypesRepoFn>
>[number];

export const leaveTypeKeys = { all: ["leave-types"] as const };

export const leaveTypesQueryOptions = () =>
	queryOptions({
		queryKey: leaveTypeKeys.all,
		queryFn: () => getLeaveTypesFn(),
	});

export const leaveTypeOptionsQueryOptions = () =>
	queryOptions({
		queryKey: [...leaveTypeKeys.all, "options"] as const,
		queryFn: () => getLeaveTypeOptionsFn(),
	});
