import { queryOptions } from "@tanstack/react-query";
import { getDepartmentsFn } from "#/functions/fn.department";
import type { getDepartmentsRepoFn } from "#/repositories/repo.department";

export type DepartmentItem = Awaited<
	ReturnType<typeof getDepartmentsRepoFn>
>[number];

export const departmentKeys = { all: ["departments"] as const };

export const departmentsQueryOptions = () =>
	queryOptions({
		queryKey: departmentKeys.all,
		queryFn: () => getDepartmentsFn(),
	});
