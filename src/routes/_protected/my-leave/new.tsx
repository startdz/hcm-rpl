import { createFileRoute, redirect, useNavigate } from "@tanstack/react-router";
import { ArrowLeft, CalendarPlus, ClipboardList } from "lucide-react";
import { LeaveRequestForm } from "#/components/forms/leave-request-form";
import { Button } from "#/components/ui/button";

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
		<div className="mx-auto flex w-full max-w-3xl flex-col gap-6 p-4 sm:p-6">
			<div className="flex flex-col gap-5">
				<Button
					variant="ghost"
					size="sm"
					className="-ml-2 w-fit gap-2 text-muted-foreground"
					onClick={() => navigate({ to: "/my-leave/requests" })}
				>
					<ArrowLeft className="size-4" />
					Kembali ke pengajuan
				</Button>

				<div className="flex items-start gap-4">
					<div className="flex size-12 shrink-0 items-center justify-center rounded-2xl bg-primary/10 text-primary">
						<CalendarPlus className="size-6" />
					</div>

					<div className="min-w-0 flex-1">
						<h1 className="text-2xl font-semibold tracking-tight sm:text-3xl">
							Ajukan Cuti
						</h1>
						<p className="mt-1 text-sm leading-relaxed text-muted-foreground">
							Lengkapi formulir berikut untuk mengajukan permohonan cuti.
							Pastikan jenis cuti dan periode tanggal sudah sesuai.
						</p>
					</div>
				</div>
			</div>

			<div className="rounded-xl border bg-card shadow-sm">
				<div className="flex items-center gap-3 border-b px-5 py-4 sm:px-6">
					<div className="flex size-9 items-center justify-center rounded-lg bg-muted">
						<ClipboardList className="size-4 text-muted-foreground" />
					</div>
					<div>
						<h2 className="font-semibold">Formulir pengajuan</h2>
						<p className="text-xs text-muted-foreground">
							Isi seluruh informasi yang diperlukan
						</p>
					</div>
				</div>

				<div className="p-5 sm:p-6">
					<LeaveRequestForm
						isManager={user.role === "MANAGER"}
						onSuccess={() => navigate({ to: "/my-leave/requests" })}
					/>
				</div>
			</div>

			<p className="text-center text-xs leading-relaxed text-muted-foreground">
				Pastikan informasi yang kamu masukkan sudah benar sebelum mengirim
				pengajuan.
			</p>
		</div>
	);
}
