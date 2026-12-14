import {
	type QueryClient,
	useMutation,
	useQueryClient,
} from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { toast } from "#/components/ui/toast";
import {
	cancelLeaveRequestFn,
	createLeaveRequestFn,
	resubmitLeaveRequestFn,
} from "#/functions/fn.my-leave";
import type { SubmitLeaveResult } from "#/repositories/repo.my-leave";
import { approvalKeys } from "../queries/query.approval";
import { dashboardKeys } from "../queries/query.dashboard";
import { leaveRequestKeys } from "../queries/query.leave-request";
import { myLeaveKeys } from "../queries/query.my-leave";
import { reportKeys } from "../queries/query.report";

// pengajuan baru memengaruhi antrean manager, dashboard, data cuti, dan laporan
const refreshAll = (queryClient: QueryClient) =>
	Promise.all(
		[
			myLeaveKeys,
			approvalKeys,
			leaveRequestKeys,
			reportKeys,
			dashboardKeys,
		].map((k) => queryClient.invalidateQueries({ queryKey: k.all })),
	);

const useSubmitMutation = <TInput>(
	fn: (args: { data: TInput }) => Promise<SubmitLeaveResult>,
	successTitle: string,
) => {
	const queryClient = useQueryClient();

	return useMutation({
		mutationFn: fn,
		onSuccess: async (result) => {
			// bentrok tanggal: tidak ada yang berubah, form yang menampilkan AlertDialog
			if (!result.ok) return;

			toast.add({ type: "success", title: successTitle });
			await refreshAll(queryClient);
		},
		onError: (error) => {
			toast.add({ type: "error", title: error.message });
		},
	});
};

export const useCreateLeaveRequestMutation = () =>
	useSubmitMutation(
		useServerFn(createLeaveRequestFn),
		"Pengajuan cuti terkirim",
	);

export const useResubmitLeaveRequestMutation = () =>
	useSubmitMutation(
		useServerFn(resubmitLeaveRequestFn),
		"Pengajuan diperbaiki dan dikirim ulang",
	);

export const useCancelLeaveRequestMutation = () => {
	const queryClient = useQueryClient();
	const cancel = useServerFn(cancelLeaveRequestFn);

	return useMutation({
		mutationFn: cancel,
		onSuccess: async () => {
			toast.add({ type: "success", title: "Pengajuan dibatalkan" });
			await refreshAll(queryClient);
		},
		onError: (error) => {
			toast.add({ type: "error", title: error.message });
		},
	});
};
