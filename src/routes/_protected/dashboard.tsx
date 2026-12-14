import { createFileRoute } from "@tanstack/react-router";
import { AdminDashboard } from "#/components/containers/widgets/admin-dashboard";
import { HRDashboard } from "#/components/containers/widgets/hr-dashboard";
import { ManagerDashboard } from "#/components/containers/widgets/manager-dashboard";
import { StaffDashboard } from "#/components/containers/widgets/staff-dashboard";

export const Route = createFileRoute("/_protected/dashboard")({
	component: DashboardPage,
});

function DashboardPage() {
	const { user } = Route.useRouteContext(); // sesuaikan dengan cara kamu mengambil user
	if (user.role === "ADMIN") return <AdminDashboard />;
	if (user.role === "HR") return <HRDashboard />;
	if (user.role === "MANAGER") return <ManagerDashboard />;
	return <StaffDashboard />;
}
