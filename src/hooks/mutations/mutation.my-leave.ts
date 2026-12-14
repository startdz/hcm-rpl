import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { toast } from "#/components/ui/toast";
import {
	cancelLeaveRequestFn,
	createLeaveRequestFn,
	resubmitLeaveRequestFn,
} from "#/functions/fn.my-leave";
import { approvalKeys } from "../queries/query.approval";
import { dashboardKeys } from "../queries/query.dashboard";
import { leaveRequestKeys } from "../queries/query.leave-request";
import { myLeaveKeys } from "../queries/query.my-leave";
import { reportKeys } from "../queries/query.report";

const useMyLeaveMutation = <TInput, TResult>(
	fn: (args: { data: TInput }) => Promise<TResult>,
	successTitle: string,
) => {
	const queryClient = useQueryClient();

	return useMutation({
		mutationFn: fn,
		onSuccess: async () => {
			toast.add({ type: "success", title: successTitle });
			await Promise.all(
				[
					myLeaveKeys,
					approvalKeys,
					leaveRequestKeys,
					reportKeys,
					dashboardKeys,
				].map((k) => queryClient.invalidateQueries({ queryKey: k.all })),
			);
		},
		onError: (error) => {
			toast.add({ type: "error", title: error.message });
		},
	});
};

export const useCreateLeaveRequestMutation = () =>
	useMyLeaveMutation(
		useServerFn(createLeaveRequestFn),
		"Pengajuan cuti terkirim",
	);

export const useResubmitLeaveRequestMutation = () =>
	useMyLeaveMutation(
		useServerFn(resubmitLeaveRequestFn),
		"Pengajuan diperbaiki dan dikirim ulang",
	);

export const useCancelLeaveRequestMutation = () =>
	useMyLeaveMutation(useServerFn(cancelLeaveRequestFn), "Pengajuan dibatalkan");
