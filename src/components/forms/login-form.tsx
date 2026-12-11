import { IconEye, IconEyeClosed } from "@tabler/icons-react";
import { Link } from "@tanstack/react-router";
import type { VariantProps } from "class-variance-authority";
import { cn } from "cn";
import { Activity } from "react";
import { useLoginForm } from "#/hooks/forms/form.auth";
import { errorState, invalidState } from "#/lib/form-helper";
import { Button } from "../ui/button";
import { Field, FieldError, FieldGroup, FieldLabel } from "../ui/field";
import { Input } from "../ui/input";
import {
	InputGroup,
	InputGroupAddon,
	InputGroupButton,
	InputGroupInput,
} from "../ui/input-group";

function LoginForm({ className, ...props }: React.ComponentProps<"form">) {
	const FORM_ID = "login-form";

	const {
		form: { Field: Controller, Subscribe },
		isPending,
		openEye,
		setOpenEye,
		onSubmit,
	} = useLoginForm();

	return (
		<form
			id={FORM_ID}
			onSubmit={onSubmit}
			className={cn("flex flex-col gap-6", className)}
			{...props}
		>
			<FieldGroup>
				<div className="flex flex-col items-center gap-1 text-center">
					<h1 className="text-2xl font-bold">Login to your account</h1>
					<p className="text-sm text-balance text-muted-foreground">
						Enter your email below to login to your account
					</p>
				</div>
				<Controller
					name="email"
					validators={{
						onChangeAsyncDebounceMs: 1000,
						onChangeAsync: async (data) => {
							await new Promise((resolve) => setTimeout(resolve, 1000));
							if (data.value.includes("error")) {
								return "Email is not available";
							}
							return undefined;
						},
					}}
				>
					{(field) => (
						<Field data-invalid={invalidState(field)}>
							<FieldLabel htmlFor={field.name} id={field.name}>
								Email
							</FieldLabel>
							<Input
								id={field.name}
								name={field.name}
								value={field.state.value}
								onChange={(e) => field.handleChange(e.target.value)}
								type="email"
								placeholder="Enter your email company"
								onBlur={field.handleBlur}
								autoCapitalize="off"
								autoComplete="off"
								aria-invalid={invalidState(field)}
							/>
							<Activity mode={invalidState(field) ? "visible" : "hidden"}>
								<FieldError errors={errorState(field)} />
							</Activity>
						</Field>
					)}
				</Controller>
				<Controller
					name="password"
					validators={{
						onChangeAsyncDebounceMs: 1000,
						onChangeAsync: async (data) => {
							await new Promise((resolve) => setTimeout(resolve, 1000));
							if (data.value.includes("error")) {
								return "Password is required";
							}
							return undefined;
						},
					}}
				>
					{(field) => (
						<Field data-invalid={invalidState(field)}>
							<div className="flex items-center">
								<FieldLabel htmlFor={field.name} id={field.name}>
									Password
								</FieldLabel>
								<Link
									to="/forgot-password"
									className="ml-auto text-sm underline-offset-4 hover:underline"
								>
									Forgot your password?
								</Link>
							</div>
							<InputGroup className="overflow-hidden">
								<InputGroupInput
									id={field.name}
									name={field.name}
									aria-invalid={invalidState(field)}
									value={field.state.value}
									onChange={(e) => field.handleChange(e.target.value)}
									onBlur={field.handleBlur}
									autoComplete="off"
									placeholder="Enter your password"
									type={openEye ? "text" : "password"}
								/>
								<InputGroupAddon align="inline-end">
									<InputGroupButton
										onClick={() => setOpenEye((prev) => !prev)}
										variant="ghost"
										size="icon-sm"
									>
										{openEye ? <IconEye /> : <IconEyeClosed />}
									</InputGroupButton>
								</InputGroupAddon>
							</InputGroup>
							<Activity mode={invalidState(field) ? "visible" : "hidden"}>
								<FieldError errors={errorState(field)} />
							</Activity>
						</Field>
					)}
				</Controller>
				<Subscribe selector={(state) => [state.canSubmit, state.isSubmitting]}>
					{([canSubmit, isSubmitting]) => {
						const PENDING = isSubmitting || isPending;

						const LABELS = ((): string => {
							if (isSubmitting || isPending) return "Wait for a seccond...";
							if (!canSubmit) return "Please complete required field.";
							return "Login";
						})();

						const VARIANTS = ((): VariantProps<typeof Button>["variant"] => {
							if (isSubmitting || isPending) return "secondary";
							if (!canSubmit) return "destructive";
							return "default";
						})();

						return (
							<Field>
								<Button
									type="submit"
									form={FORM_ID}
									variant={VARIANTS}
									disabled={PENDING}
								>
									{LABELS}
								</Button>
							</Field>
						);
					}}
				</Subscribe>
			</FieldGroup>
		</form>
	);
}

export { LoginForm };
