import { useForm } from "@tanstack/react-form";
import { toYmd } from "#/lib/leave-days";
import {
	LeaveRequestCreateSchema,
	type LeaveRequestFormInput,
} from "#/schemas/schema.my-leave";
import {
	useCreateLeaveRequestMutation,
	useResubmitLeaveRequestMutation,
} from "../mutations/mutation.my-leave";
import type { MyLeaveRequestItem } from "../queries/query.my-leave";

type Options = {
	item?: MyLeaveRequestItem; // ada = ajukan ulang
	onSuccess: () => void;
};

export const useLeaveRequestForm = ({ item, onSuccess }: Options) => {
	const create = useCreateLeaveRequestMutation();
	const resubmit = useResubmitLeaveRequestMutation();

	const defaultValues: LeaveRequestFormInput = {
		leave_type_id: item?.leave_type.id ?? "",
		start_date: item ? toYmd(item.start_date) : "",
		end_date: item ? toYmd(item.end_date) : "",
		reason: item?.reason ?? "",
	};

	const form = useForm({
		defaultValues,
		validators: { onSubmit: LeaveRequestCreateSchema },
		onSubmit: async ({ value }) => {
			try {
				if (item) {
					await resubmit.mutateAsync({ data: { id: item.id, ...value } });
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
		isPending: create.isPending || resubmit.isPending,
	};
};
