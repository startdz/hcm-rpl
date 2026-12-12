import { queryOptions } from "@tanstack/react-query";
import { listEmployeesFn } from "#/functions/fn.employee";
import type { listEmployeesRepoFn } from "#/repositories/repo.employee";

export type EmployeeItem = Awaited<
	ReturnType<typeof listEmployeesRepoFn>
>[number];

export const employeeKeys = { all: ["employees"] as const };

export const employeesQueryOptions = () =>
	queryOptions({
		queryKey: employeeKeys.all,
		queryFn: () => listEmployeesFn(),
	});
