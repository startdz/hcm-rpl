import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { toast } from "#/components/ui/toast";
import {
	createEmployeeFn,
	deleteEmployeeFn,
	updateEmployeeFn,
} from "#/functions/fn.employee";
import { departmentKeys } from "../queries/query.department";
import { employeeKeys } from "../queries/query.employee";

const useEmployeeMutation = <TInput, TResult>(
	fn: (args: { data: TInput }) => Promise<TResult>,
	successTitle: string,
) => {
	const queryClient = useQueryClient();

	return useMutation({
		mutationFn: fn,
		onSuccess: async () => {
			toast.add({ type: "success", title: successTitle });
			await Promise.all([
				queryClient.invalidateQueries({ queryKey: employeeKeys.all }),
				queryClient.invalidateQueries({ queryKey: departmentKeys.all }),
			]);
		},
		onError: (error) => {
			toast.add({ type: "error", title: error.message });
		},
	});
};

export const useCreateEmployeeMutation = () =>
	useEmployeeMutation(useServerFn(createEmployeeFn), "Karyawan ditambahkan");

export const useUpdateEmployeeMutation = () =>
	useEmployeeMutation(useServerFn(updateEmployeeFn), "Karyawan diperbarui");

export const useDeleteEmployeeMutation = () =>
	useEmployeeMutation(useServerFn(deleteEmployeeFn), "Karyawan dihapus");
