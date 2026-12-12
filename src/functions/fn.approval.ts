import { createServerFn } from "@tanstack/react-start";
import { requireRole } from "#/middlewares/midd.auth";
import {
	decideHrApprovalRepoFn,
	getApprovalHistoryRepoFn,
	getPendingApprovalsRepoFn,
} from "#/repositories/repo.approval";
import {
	ApprovalFilterSchema,
	HrDecisionSchema,
} from "#/schemas/schema.approval";

const approvers = [requireRole("HR")] as const;

export const getPendingApprovalsFn = createServerFn({ method: "GET" })
	.middleware(approvers)
	.validator(ApprovalFilterSchema)
	.handler(({ data, context }) =>
		getPendingApprovalsRepoFn(data, context.user),
	);

export const getApprovalHistoryFn = createServerFn({ method: "GET" })
	.middleware(approvers)
	.validator(ApprovalFilterSchema)
	.handler(({ data }) => getApprovalHistoryRepoFn(data));

export const decideHrApprovalFn = createServerFn({ method: "POST" })
	.middleware(approvers)
	.validator(HrDecisionSchema)
	.handler(({ data, context }) => decideHrApprovalRepoFn(data, context.user));
