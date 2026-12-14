import { createServerFn } from "@tanstack/react-start";
import { authMiddleware, requireRole } from "#/middlewares/midd.auth";
import {
	createLeaveTypeRepoFn,
	deleteLeaveTypeRepoFn,
	getLeaveTypeOptionsRepoFn,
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

// semua user yang login boleh membaca daftar nama jenis cuti
export const getLeaveTypeOptionsFn = createServerFn({ method: "GET" })
	.middleware([authMiddleware])
	.handler(() => getLeaveTypeOptionsRepoFn());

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
