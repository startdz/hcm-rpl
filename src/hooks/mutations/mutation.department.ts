import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { toast } from "#/components/ui/toast";
import {
	createDepartmentFn,
	deleteDepartmentFn,
	updateDepartmentFn,
} from "#/functions/fn.department";
import { departmentKeys } from "../queries/query.department";

const useDepartmentMutation = <TInput, TResult>(
	fn: (args: { data: TInput }) => Promise<TResult>,
	successTitle: string,
) => {
	const queryClient = useQueryClient();

	return useMutation({
		mutationFn: fn,
		onSuccess: async () => {
			toast.add({ type: "success", title: successTitle });
			await queryClient.invalidateQueries({ queryKey: departmentKeys.all });
		},
		onError: (error) => {
			toast.add({ type: "error", title: error.message });
		},
	});
};

export const useCreateDepartmentMutation = () =>
	useDepartmentMutation(
		useServerFn(createDepartmentFn),
		"Department ditambahkan",
	);

export const useUpdateDepartmentMutation = () =>
	useDepartmentMutation(
		useServerFn(updateDepartmentFn),
		"Department diperbarui",
	);

export const useDeleteDepartmentMutation = () =>
	useDepartmentMutation(useServerFn(deleteDepartmentFn), "Department dihapus");
