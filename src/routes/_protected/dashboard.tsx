import { createFileRoute } from "@tanstack/react-router";
import { AdminDashboard } from "#/components/containers/widgets/admin-dashboard";

export const Route = createFileRoute("/_protected/dashboard")({
	component: DashboardPage,
});

function DashboardPage() {
	const { user } = Route.useRouteContext(); // sesuaikan dengan cara kamu mengambil user
	if (user.role === "ADMIN") return <AdminDashboard />;
	return <div>Hello "/_protected/dashboard"!</div>;
}
