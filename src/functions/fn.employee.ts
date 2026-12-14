import { createServerFn } from "@tanstack/react-start";
import { requireRole } from "#/middlewares/midd.auth";
import {
	createEmployeeRepoFn,
	deleteEmployeeRepoFn,
	listEmployeesRepoFn,
	updateEmployeeRepoFn,
} from "#/repositories/repo.employee";
import {
	EmployeeCreateSchema,
	EmployeeIdSchema,
	EmployeeUpdateSchema,
} from "#/schemas/schema.employee";

// `as const` supaya tipe context.user terbawa ke handler
const adminOnly = [requireRole("ADMIN")] as const;
// HR hanya boleh membaca daftar karyawan
const readers = [requireRole("ADMIN", "HR")] as const;

export const listEmployeesFn = createServerFn({ method: "GET" })
	.middleware(readers)
	.handler(() => listEmployeesRepoFn());

export const createEmployeeFn = createServerFn({ method: "POST" })
	.middleware(adminOnly)
	.validator(EmployeeCreateSchema)
	.handler(({ data }) => createEmployeeRepoFn(data));

export const updateEmployeeFn = createServerFn({ method: "POST" })
	.middleware(adminOnly)
	.validator(EmployeeUpdateSchema)
	.handler(({ data, context }) => updateEmployeeRepoFn(data, context.user));

export const deleteEmployeeFn = createServerFn({ method: "POST" })
	.middleware(adminOnly)
	.validator(EmployeeIdSchema)
	.handler(({ data, context }) => deleteEmployeeRepoFn(data.id, context.user));
