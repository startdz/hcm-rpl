import { useForm } from "@tanstack/react-form";
import { useState } from "react";
import { type LoginFieldInput, LoginSchema } from "#/schemas/schema.auth";
import { useLoginMutation } from "../mutations/mutation.auth";

export const useLoginForm = () => {
	const [openEye, setOpenEye] = useState(false);

	const { mutateAsync, reset, isPending } = useLoginMutation();

	const defaultValues: LoginFieldInput = {
		email: "",
		password: "",
	} satisfies LoginFieldInput;

	const form = useForm({
		defaultValues,
		validators: {
			onSubmit: LoginSchema,
		},
		onSubmit: async ({ value }) => {
			// RESET MUTATATION
			reset();

			// MUTATING
			await mutateAsync({ data: value });

			// CLEAR FORM
			form.reset();
		},
	});

	const onSubmit = (e: React.SubmitEvent<HTMLFormElement>) => {
		e.preventDefault();
		e.stopPropagation();
		form.handleSubmit();
	};

	return {
		form,
		openEye,
		setOpenEye,
		onSubmit,
		isPending,
	};
};
