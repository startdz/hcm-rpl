import { useForm } from "@tanstack/react-form";
import {
	EmployeeCreateSchema,
	EmployeeEditFormSchema,
	type EmployeeFormInput,
} from "#/schemas/schema.employee";
import {
	useCreateEmployeeMutation,
	useUpdateEmployeeMutation,
} from "../mutations/mutation.employee";
import type { EmployeeItem } from "../queries/query.employee";

type Options = {
	item?: EmployeeItem; // ada = mode edit
	onSuccess: () => void;
};

export const useEmployeeForm = ({ item, onSuccess }: Options) => {
	const create = useCreateEmployeeMutation();
	const update = useUpdateEmployeeMutation();

	const defaultValues: EmployeeFormInput = {
		first_name: item?.first_name ?? "",
		last_name: item?.last_name ?? "",
		phone: item?.phone ?? "",
		gender: item?.gender ?? "MALE",
		// @db.Date dibaca sebagai UTC 00:00, jadi potongan ISO-nya sudah tanggal yang benar
		date_birth: item ? item.date_birth.toISOString().slice(0, 10) : "",
		full_address: item?.full_address ?? "",
		department_id: item?.department.id ?? "",
		is_active: item?.is_active ?? true,
		email: item?.user?.email ?? "",
		username: item?.user?.username ?? "",
		role: item?.user?.role ?? "STAFF",
		password: "",
	};

	const form = useForm({
		defaultValues,
		validators: {
			onSubmit: item ? EmployeeEditFormSchema : EmployeeCreateSchema,
		},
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
