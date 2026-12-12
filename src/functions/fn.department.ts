import { createServerFn } from "@tanstack/react-start";
import { requireRole } from "#/middlewares/midd.auth";
import {
	createDepartmentRepoFn,
	deleteDepartmentRepoFn,
	getDepartmentsRepoFn,
	updateDepartmentRepoFn,
} from "#/repositories/repo.department";
import {
	DepartmentIdSchema,
	DepartmentSchema,
	DepartmentUpdateSchema,
} from "#/schemas/schema.department";

const adminOnly = [requireRole("ADMIN")];

export const getDepartmentsFn = createServerFn({ method: "GET" })
	.middleware(adminOnly)
	.handler(() => getDepartmentsRepoFn());

export const createDepartmentFn = createServerFn({ method: "POST" })
	.middleware(adminOnly)
	.validator(DepartmentSchema)
	.handler(({ data }) => createDepartmentRepoFn(data));

export const updateDepartmentFn = createServerFn({ method: "POST" })
	.middleware(adminOnly)
	.validator(DepartmentUpdateSchema)
	.handler(({ data }) => updateDepartmentRepoFn(data));

export const deleteDepartmentFn = createServerFn({ method: "POST" })
	.middleware(adminOnly)
	.validator(DepartmentIdSchema)
	.handler(({ data }) => deleteDepartmentRepoFn(data.id));
