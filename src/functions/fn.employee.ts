import { createServerFn } from "@tanstack/react-start";
import z from "zod";
import { requireRole } from "#/middlewares/midd.auth";
import {
	getEmployeeByIdRepoFn,
	getEmployeesRepoFn,
} from "#/repositories/repo.employee";

export const getEmployeesFn = createServerFn({ method: "GET" })
	.middleware([requireRole("MANAGER", "HR", "ADMIN")])
	.validator(z.object({ department_id: z.uuid().optional() }))
	.handler(async ({ data, context }) =>
		getEmployeesRepoFn(context.user, data.department_id),
	);

export const getEmployeeByIdFn = createServerFn({ method: "GET" })
	.middleware([requireRole("MANAGER", "HR", "ADMIN")])
	.validator(z.object({ id: z.uuid() }))
	.handler(async ({ data, context }) =>
		getEmployeeByIdRepoFn(context.user, data.id),
	);
