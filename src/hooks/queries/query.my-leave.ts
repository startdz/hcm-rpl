import { queryOptions } from "@tanstack/react-query";
import {
	getMyBalancesFn,
	listMyLeaveRequestsFn,
} from "#/functions/fn.my-leave";
import type {
	getMyBalancesRepoFn,
	listMyLeaveRequestsRepoFn,
} from "#/repositories/repo.my-leave";

export type MyBalances = Awaited<ReturnType<typeof getMyBalancesRepoFn>>;
export type MyLeaveRequestItem = Awaited<
	ReturnType<typeof listMyLeaveRequestsRepoFn>
>[number];

export const myLeaveKeys = { all: ["my-leave"] as const };

export const myBalancesQueryOptions = (year?: number) =>
	queryOptions({
		queryKey: [...myLeaveKeys.all, "balances", year ?? "current"] as const,
		queryFn: () => getMyBalancesFn({ data: { year } }),
	});

export const myRequestsQueryOptions = () =>
	queryOptions({
		queryKey: [...myLeaveKeys.all, "requests"] as const,
		queryFn: () => listMyLeaveRequestsFn(),
	});
