import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { toast } from "#/components/ui/toast";
import { decideAsManagerFn, decideHrApprovalFn } from "#/functions/fn.approval";
import { approvalKeys } from "#/hooks/queries/query.approval";
import { dashboardKeys } from "#/hooks/queries/query.dashboard";
import { reportKeys } from "#/hooks/queries/query.report";
import type {
	HrDecisionInput,
	ManagerDecision,
} from "#/schemas/schema.approval";
import { leaveRequestKeys } from "../queries/query.leave-request";

const SUCCESS_TITLE: Record<ManagerDecision, string> = {
	APPROVED: "Pengajuan disetujui dan diteruskan ke HR",
	REJECTED: "Pengajuan ditolak",
	REVISION: "Pengajuan dikembalikan untuk direvisi",
};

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

export const useManagerDecisionMutation = () => {
	const queryClient = useQueryClient();
	const decide = useServerFn(decideAsManagerFn);

	return useMutation({
		mutationFn: decide,
		onSuccess: async (_result, variables) => {
			toast.add({
				type: "success",
				title: SUCCESS_TITLE[variables.data.decision],
			});
			await Promise.all([
				queryClient.invalidateQueries({ queryKey: approvalKeys.all }),
				queryClient.invalidateQueries({ queryKey: leaveRequestKeys.all }),
				queryClient.invalidateQueries({ queryKey: reportKeys.all }),
				queryClient.invalidateQueries({ queryKey: dashboardKeys.all }),
			]);
		},
		onError: (error) => {
			toast.add({ type: "error", title: error.message });
		},
	});
};
