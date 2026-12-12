import { createServerFn } from "@tanstack/react-start";
import { requireRole } from "#/middlewares/midd.auth";
import {
	createLeaveTypeRepoFn,
	deleteLeaveTypeRepoFn,
	getLeaveTypesRepoFn,
	updateLeaveTypeRepoFn,
} from "#/repositories/repo.leave-type";
import {
	LeaveTypeIdSchema,
	LeaveTypeSchema,
	LeaveTypeUpdateSchema,
} from "#/schemas/schema.leave-type";

const adminOnly = [requireRole("ADMIN")];

export const getLeaveTypesFn = createServerFn({ method: "GET" })
	.middleware(adminOnly)
	.handler(() => getLeaveTypesRepoFn());

export const createLeaveTypeFn = createServerFn({ method: "POST" })
	.middleware(adminOnly)
	.validator(LeaveTypeSchema)
	.handler(({ data }) => createLeaveTypeRepoFn(data));

export const updateLeaveTypeFn = createServerFn({ method: "POST" })
	.middleware(adminOnly)
	.validator(LeaveTypeUpdateSchema)
	.handler(({ data }) => updateLeaveTypeRepoFn(data));

export const deleteLeaveTypeFn = createServerFn({ method: "POST" })
	.middleware(adminOnly)
	.validator(LeaveTypeIdSchema)
	.handler(({ data }) => deleteLeaveTypeRepoFn(data.id));
