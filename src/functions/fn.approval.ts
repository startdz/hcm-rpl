import { createServerFn } from "@tanstack/react-start";
import { requireRole } from "#/middlewares/midd.auth";
import {
	decideAsManagerRepoFn,
	decideHrApprovalRepoFn,
	getApprovalHistoryRepoFn,
	getPendingApprovalsRepoFn,
	listManagerQueueRepoFn,
} from "#/repositories/repo.approval";
import {
	ApprovalFilterSchema,
	HrDecisionSchema,
	ManagerDecisionSchema,
} from "#/schemas/schema.approval";

const approvers = [requireRole("HR")] as const;
const managerOnly = [requireRole("MANAGER")] as const;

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

export const listManagerQueueFn = createServerFn({ method: "GET" })
	.middleware(managerOnly)
	.handler(({ context }) => listManagerQueueRepoFn(context.user));

export const decideAsManagerFn = createServerFn({ method: "POST" })
	.middleware(managerOnly)
	.validator(ManagerDecisionSchema)
	.handler(({ data, context }) => decideAsManagerRepoFn(data, context.user));
