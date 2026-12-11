import { createFileRoute } from "@tanstack/react-router";
import { LoginForm } from "#/components/forms/login-form";

export const Route = createFileRoute("/_auth/sign-in")({
	component: LoginPage,
});

function LoginPage() {
	return <LoginForm />;
}
