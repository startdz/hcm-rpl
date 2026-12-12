import { useMutation, useQueryClient } from "@tanstack/react-query";
import { decideHrApprovalFn } from "#/functions/fn.approval";
import { approvalKeys } from "#/hooks/queries/query.approval";
import { dashboardKeys } from "#/hooks/queries/query.dashboard";
import { reportKeys } from "#/hooks/queries/query.report";
import type { HrDecisionInput } from "#/schemas/schema.approval";

export const useDecideApproval = () => {
	const queryClient = useQueryClient();

	return useMutation({
		mutationFn: (input: HrDecisionInput) => decideHrApprovalFn({ data: input }),
		// dikembalikan agar mutation baru selesai setelah data segar
		onSuccess: () =>
			Promise.all([
				queryClient.invalidateQueries({ queryKey: approvalKeys.all }),
				queryClient.invalidateQueries({ queryKey: dashboardKeys.all }),
				queryClient.invalidateQueries({ queryKey: reportKeys.all }),
			]),
	});
};
