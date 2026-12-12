import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { toast } from "#/components/ui/toast";
import {
	createLeaveTypeFn,
	deleteLeaveTypeFn,
	updateLeaveTypeFn,
} from "#/functions/fn.leave-type";
import { leaveTypeKeys } from "../queries/query.leave-type";

const useLeaveTypeMutation = <TInput, TResult>(
	fn: (args: { data: TInput }) => Promise<TResult>,
	successTitle: string,
) => {
	const queryClient = useQueryClient();

	return useMutation({
		mutationFn: fn,
		onSuccess: async () => {
			toast.add({ type: "success", title: successTitle });
			await queryClient.invalidateQueries({ queryKey: leaveTypeKeys.all });
		},
		onError: (error) => {
			toast.add({ type: "error", title: error.message });
		},
	});
};

export const useCreateLeaveTypeMutation = () =>
	useLeaveTypeMutation(
		useServerFn(createLeaveTypeFn),
		"Jenis cuti ditambahkan",
	);

export const useUpdateLeaveTypeMutation = () =>
	useLeaveTypeMutation(useServerFn(updateLeaveTypeFn), "Jenis cuti diperbarui");

export const useDeleteLeaveTypeMutation = () =>
	useLeaveTypeMutation(useServerFn(deleteLeaveTypeFn), "Jenis cuti dihapus");
