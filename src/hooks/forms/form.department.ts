import { useForm } from "@tanstack/react-form";
import {
	type DepartmentInput,
	DepartmentSchema,
} from "#/schemas/schema.department";
import {
	useCreateDepartmentMutation,
	useUpdateDepartmentMutation,
} from "../mutations/mutation.department";
import type { DepartmentItem } from "../queries/query.department";

type Options = {
	item?: DepartmentItem; // ada = mode edit
	onSuccess: () => void;
};

export const useDepartmentForm = ({ item, onSuccess }: Options) => {
	const create = useCreateDepartmentMutation();
	const update = useUpdateDepartmentMutation();

	const defaultValues: DepartmentInput = { name: item?.name ?? "" };

	const form = useForm({
		defaultValues,
		validators: { onSubmit: DepartmentSchema },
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
