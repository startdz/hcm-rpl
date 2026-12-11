import { cn } from "cn";
import { Button } from "../ui/button";
import { Field, FieldGroup, FieldLabel } from "../ui/field";
import { Input } from "../ui/input";

function ForgotPasswordForm({
	className,
	...props
}: React.ComponentProps<"form">) {
	return (
		<form className={cn("flex flex-col gap-6", className)} {...props}>
			<FieldGroup>
				<div className="flex flex-col items-center gap-1 text-center">
					<h1 className="text-2xl font-bold">Forgot Password</h1>
					<p className="text-sm text-balance text-muted-foreground">
						Enter your email to get verification code
					</p>
				</div>
				<Field>
					<FieldLabel htmlFor="email">Email</FieldLabel>
					<Input id="email" type="email" placeholder="m@example.com" required />
				</Field>
				<Field>
					<Button type="submit">Get Verification Code</Button>
				</Field>
			</FieldGroup>
		</form>
	);
}

export { ForgotPasswordForm };
