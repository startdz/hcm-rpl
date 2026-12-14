import { createFileRoute, redirect, useNavigate } from "@tanstack/react-router";
import { LeaveRequestForm } from "#/components/forms/leave-request-form";

export const Route = createFileRoute("/_protected/my-leave/new")({
	beforeLoad: ({ context }) => {
		if (!["STAFF", "MANAGER"].includes(context.user.role)) {
			throw redirect({ to: "/dashboard" });
		}
	},
	component: NewLeavePage,
});

function NewLeavePage() {
	const { user } = Route.useRouteContext();
	const navigate = useNavigate();

	return (
		<div className="mx-auto flex w-full max-w-xl flex-col gap-4 p-4">
			<div>
				<h1 className="font-semibold text-xl">Ajukan Cuti</h1>
				<p className="text-muted-foreground text-sm">
					Isi jenis cuti, tanggal, dan alasan.
				</p>
			</div>
			<div className="rounded-lg border p-4">
				<LeaveRequestForm
					isManager={user.role === "MANAGER"}
					onSuccess={() => navigate({ to: "/my-leave/requests" })}
				/>
			</div>
		</div>
	);
}
