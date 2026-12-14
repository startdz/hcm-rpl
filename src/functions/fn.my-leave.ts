import { createServerFn } from "@tanstack/react-start";
import { requireRole } from "#/middlewares/midd.auth";
import {
	cancelMyLeaveRequestRepoFn,
	createMyLeaveRequestRepoFn,
	getMyBalancesRepoFn,
	listMyLeaveRequestsRepoFn,
	resubmitMyLeaveRequestRepoFn,
} from "#/repositories/repo.my-leave";
import { LeaveRequestIdSchema } from "#/schemas/schema.leave-request";
import {
	LeaveRequestCreateSchema,
	LeaveRequestResubmitSchema,
	MyBalanceFilterSchema,
} from "#/schemas/schema.my-leave";

// Hanya karyawan yang punya menu "Cuti Saya"
const employees = [requireRole("STAFF", "MANAGER")] as const;

export const getMyBalancesFn = createServerFn({ method: "GET" })
	.middleware(employees)
	.validator(MyBalanceFilterSchema)
	.handler(({ data, context }) => getMyBalancesRepoFn(context.user, data.year));

export const listMyLeaveRequestsFn = createServerFn({ method: "GET" })
	.middleware(employees)
	.handler(({ context }) => listMyLeaveRequestsRepoFn(context.user));

export const createLeaveRequestFn = createServerFn({ method: "POST" })
	.middleware(employees)
	.validator(LeaveRequestCreateSchema)
	.handler(({ data, context }) =>
		createMyLeaveRequestRepoFn(data, context.user),
	);

export const resubmitLeaveRequestFn = createServerFn({ method: "POST" })
	.middleware(employees)
	.validator(LeaveRequestResubmitSchema)
	.handler(({ data, context }) =>
		resubmitMyLeaveRequestRepoFn(data, context.user),
	);

export const cancelLeaveRequestFn = createServerFn({ method: "POST" })
	.middleware(employees)
	.validator(LeaveRequestIdSchema)
	.handler(({ data, context }) =>
		cancelMyLeaveRequestRepoFn(data.id, context.user),
	);
