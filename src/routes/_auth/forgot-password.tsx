import { createFileRoute } from "@tanstack/react-router";
import { ForgotPasswordForm } from "#/components/forms/forgot-password-form";

export const Route = createFileRoute("/_auth/forgot-password")({
	component: ForgotPasswordPage,
});

function ForgotPasswordPage() {
	return <ForgotPasswordForm />;
}
