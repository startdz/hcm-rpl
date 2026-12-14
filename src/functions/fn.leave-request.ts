import { createServerFn } from "@tanstack/react-start";
import { requireRole } from "#/middlewares/midd.auth";
import {
	getLeaveRequestDetailRepoFn,
	listLeaveRequestsRepoFn,
} from "#/repositories/repo.leave-request";
import {
	LeaveRequestFilterSchema,
	LeaveRequestIdSchema,
} from "#/schemas/schema.leave-request";

// Sementara ADMIN saja. Untuk membuka ke HR/MANAGER cukup tambah role di sini
// (scope per role sudah ditangani di repository).
const viewers = [requireRole("ADMIN", "HR", "MANAGER")] as const;

export const listLeaveRequestsFn = createServerFn({ method: "GET" })
	.middleware(viewers)
	.validator(LeaveRequestFilterSchema)
	.handler(({ data, context }) => listLeaveRequestsRepoFn(data, context.user));

export const getLeaveRequestDetailFn = createServerFn({ method: "GET" })
	.middleware(viewers)
	.validator(LeaveRequestIdSchema)
	.handler(({ data, context }) =>
		getLeaveRequestDetailRepoFn(data.id, context.user),
	);
