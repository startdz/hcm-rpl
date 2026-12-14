import { queryOptions } from "@tanstack/react-query";
import { getEmployeesFn, listEmployeesFn } from "#/functions/fn.employee";
import type {
	getEmployeesRepoFn,
	listEmployeesRepoFn,
} from "#/repositories/repo.employee";

export type EmployeeItem = Awaited<
	ReturnType<typeof listEmployeesRepoFn>
>[number];

export type TeamMember = Awaited<ReturnType<typeof getEmployeesRepoFn>>[number];

export const teamQueryOptions = () =>
	queryOptions({
		queryKey: [...employeeKeys.all, "team"] as const,
		queryFn: () => getEmployeesFn({ data: {} }),
	});

export const employeeKeys = { all: ["employees"] as const };

export const employeesQueryOptions = () =>
	queryOptions({
		queryKey: employeeKeys.all,
		queryFn: () => listEmployeesFn(),
	});
