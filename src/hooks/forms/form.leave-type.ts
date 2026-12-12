import { useForm } from "@tanstack/react-form";
import {
	type LeaveTypeInput,
	LeaveTypeSchema,
} from "#/schemas/schema.leave-type";
import {
	useCreateLeaveTypeMutation,
	useUpdateLeaveTypeMutation,
} from "../mutations/mutation.leave-type";
import type { LeaveTypeItem } from "../queries/query.leave-type";

type Options = {
	item?: LeaveTypeItem; // ada = mode edit
	onSuccess: () => void;
};

export const useLeaveTypeForm = ({ item, onSuccess }: Options) => {
	const create = useCreateLeaveTypeMutation();
	const update = useUpdateLeaveTypeMutation();

	const defaultValues: LeaveTypeInput = {
		name: item?.name ?? "",
		quota_per_year: item?.quota_per_year ?? 12,
		is_active: item?.is_active ?? true,
	};

	const form = useForm({
		defaultValues,
		validators: { onSubmit: LeaveTypeSchema },
		onSubmit: async ({ value }) => {
			try {
				if (item) {
					await update.mutateAsync({ data: { id: item.id, ...value } });
				} else {
					await create.mutateAsync({ data: value });
				}
				onSuccess();
			} catch {
				// error sudah ditampilkan oleh mutation; form tetap terisi
			}
		},
	});

	const onSubmit = (e: React.FormEvent<HTMLFormElement>) => {
		e.preventDefault();
		e.stopPropagation();
		form.handleSubmit();
	};

	return {
		form,
		onSubmit,
		isEdit: !!item,
		isPending: create.isPending || update.isPending,
	};
};
