import { keepPreviousData, queryOptions } from "@tanstack/react-query";
import {
	getApprovalHistoryFn,
	getPendingApprovalsFn,
	listManagerQueueFn,
} from "#/functions/fn.approval";
import type {
	getApprovalHistoryRepoFn,
	getPendingApprovalsRepoFn,
	listManagerQueueRepoFn,
} from "#/repositories/repo.approval";
import type { ApprovalFilter } from "#/schemas/schema.approval";

export type PendingApproval = Awaited<
	ReturnType<typeof getPendingApprovalsRepoFn>
>[number];

export type ApprovalHistoryItem = Awaited<
	ReturnType<typeof getApprovalHistoryRepoFn>
>[number];

export type ManagerQueueItem = Awaited<
	ReturnType<typeof listManagerQueueRepoFn>
>[number];

export const approvalKeys = {
	all: ["approvals"] as const,
	pending: (f: ApprovalFilter) => ["approvals", "pending", f] as const,
	history: (f: ApprovalFilter) => ["approvals", "history", f] as const,
};

export const pendingApprovalsQueryOptions = (filter: ApprovalFilter) =>
	queryOptions({
		queryKey: approvalKeys.pending(filter),
		queryFn: () => getPendingApprovalsFn({ data: filter }),
		placeholderData: keepPreviousData,
	});

export const approvalHistoryQueryOptions = (filter: ApprovalFilter) =>
	queryOptions({
		queryKey: approvalKeys.history(filter),
		queryFn: () => getApprovalHistoryFn({ data: filter }),
		placeholderData: keepPreviousData,
	});

export const managerQueueQueryOptions = () =>
	queryOptions({
		queryKey: [...approvalKeys.all, "manager-queue"] as const,
		queryFn: () => listManagerQueueFn(),
	});
