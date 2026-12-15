import { useQuery } from "@tanstack/react-query";
import { createFileRoute, Link, redirect } from "@tanstack/react-router";
import {
	ArrowRight,
	CalendarDays,
	Clock3,
	Eye,
	FilePlus2,
	Pencil,
	RefreshCw,
	XCircle,
} from "lucide-react";
import { useState } from "react";
import { LeaveStatusBadge } from "#/components/common/leave-status-badge";
import { MyLeaveDetailDialog } from "#/components/common/my-leave-detail-dialog";
import { LeaveRequestForm } from "#/components/forms/leave-request-form";
import {
	AlertDialog,
	AlertDialogAction,
	AlertDialogCancel,
	AlertDialogContent,
	AlertDialogDescription,
	AlertDialogFooter,
	AlertDialogHeader,
	AlertDialogTitle,
} from "#/components/ui/alert-dialog";
import { Button } from "#/components/ui/button";
import {
	Dialog,
	DialogContent,
	DialogDescription,
	DialogHeader,
	DialogTitle,
} from "#/components/ui/dialog";
import {
	Table,
	TableBody,
	TableCell,
	TableHead,
	TableHeader,
	TableRow,
} from "#/components/ui/table";
import { useCancelLeaveRequestMutation } from "#/hooks/mutations/mutation.my-leave";
import {
	type MyLeaveRequestItem,
	myRequestsQueryOptions,
} from "#/hooks/queries/query.my-leave";
import { formatDate, formatDateTime } from "#/lib/format";

export const Route = createFileRoute("/_protected/my-leave/requests")({
	beforeLoad: ({ context }) => {
		if (!["STAFF", "MANAGER"].includes(context.user.role)) {
			throw redirect({ to: "/dashboard" });
		}
	},
	component: MyRequestsPage,
});

function MyRequestsPage() {
	const { user } = Route.useRouteContext();
	const { data, isPending, isError, error } = useQuery(
		myRequestsQueryOptions(),
	);
	const cancelMutation = useCancelLeaveRequestMutation();

	const [detail, setDetail] = useState<MyLeaveRequestItem | null>(null);
	const [editing, setEditing] = useState<MyLeaveRequestItem | null>(null);
	const [cancelTarget, setCancelTarget] = useState<MyLeaveRequestItem | null>(
		null,
	);

	const confirmCancel = async () => {
		if (!cancelTarget) return;
		try {
			await cancelMutation.mutateAsync({ data: { id: cancelTarget.id } });
		} catch {
			// error sudah ditampilkan oleh mutation
		} finally {
			setCancelTarget(null);
		}
	};

	return (
		<div className="mx-auto flex w-full max-w-7xl flex-col gap-6 p-4 sm:p-6">
			{/* Page header */}
			<div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
				<div className="flex items-start gap-4">
					<div className="flex size-12 shrink-0 items-center justify-center rounded-2xl bg-primary/10 text-primary">
						<CalendarDays className="size-6" />
					</div>
					<div className="min-w-0">
						<h1 className="font-heading text-2xl font-bold tracking-tight sm:text-3xl">
							Status Pengajuan
						</h1>
						<p className="mt-1 text-sm text-muted-foreground">
							Pantau pengajuan cuti, keputusan, dan tindak lanjut yang
							diperlukan.
						</p>
					</div>
				</div>

				<Button
					render={<Link to="/my-leave/new" />}
					className="h-10 w-full gap-2 rounded-lg sm:w-auto"
				>
					<FilePlus2 className="size-4" />
					Ajukan Cuti
					<ArrowRight className="size-4" />
				</Button>
			</div>

			{/* Main content */}
			<section className="overflow-hidden rounded-xl border bg-card shadow-sm">
				<div className="flex flex-col gap-3 border-b px-5 py-4 sm:flex-row sm:items-center sm:justify-between sm:px-6">
					<div className="flex items-center gap-3">
						<div className="flex size-9 items-center justify-center rounded-lg bg-muted">
							<Clock3 className="size-4 text-muted-foreground" />
						</div>
						<div>
							<h2 className="text-sm font-semibold">Riwayat pengajuan cuti</h2>
							<p className="text-xs text-muted-foreground">
								Daftar pengajuan dan status terkini
							</p>
						</div>
					</div>

					{data && (
						<p className="text-xs text-muted-foreground">
							{data.length} pengajuan tercatat
						</p>
					)}
				</div>

				<div className="overflow-x-auto">
					<Table>
						<TableHeader>
							<TableRow className="bg-muted/40 hover:bg-muted/40">
								<TableHead className="h-11 min-w-40 pl-5 font-semibold sm:pl-6">
									Jenis Cuti
								</TableHead>
								<TableHead className="min-w-52 font-semibold">
									Periode
								</TableHead>
								<TableHead className="min-w-20 font-semibold">Durasi</TableHead>
								<TableHead className="min-w-36 font-semibold">Status</TableHead>
								<TableHead className="min-w-40 font-semibold">
									Tanggal Pengajuan
								</TableHead>
								<TableHead className="w-32 pr-5 text-right font-semibold sm:pr-6">
									Aksi
								</TableHead>
							</TableRow>
						</TableHeader>

						<TableBody>
							{isPending && (
								<TableRow>
									<TableCell colSpan={6} className="h-40 text-center">
										<div className="flex flex-col items-center gap-2">
											<RefreshCw className="size-5 animate-spin text-muted-foreground" />
											<p className="text-sm text-muted-foreground">
												Memuat data pengajuan...
											</p>
										</div>
									</TableCell>
								</TableRow>
							)}

							{isError && (
								<TableRow>
									<TableCell colSpan={6} className="h-40 text-center">
										<div className="flex flex-col items-center gap-2">
											<XCircle className="size-5 text-destructive" />
											<p className="text-sm font-medium text-destructive">
												Gagal memuat pengajuan
											</p>
											<p className="max-w-md text-xs text-muted-foreground">
												{error.message}
											</p>
										</div>
									</TableCell>
								</TableRow>
							)}

							{data?.length === 0 && (
								<TableRow>
									<TableCell colSpan={6} className="h-56 text-center">
										<div className="flex flex-col items-center gap-3">
											<div className="flex size-12 items-center justify-center rounded-xl bg-muted">
												<CalendarDays className="size-5 text-muted-foreground" />
											</div>
											<div>
												<p className="text-sm font-semibold">
													Belum ada pengajuan cuti
												</p>
												<p className="mt-1 text-xs text-muted-foreground">
													Pengajuan cuti yang kamu buat akan muncul di sini.
												</p>
											</div>
											<Button
												size="sm"
												variant="outline"
												className="mt-1 gap-2 rounded-lg"
												render={<Link to="/my-leave/new" />}
											>
												<FilePlus2 className="size-4" />
												Buat pengajuan
											</Button>
										</div>
									</TableCell>
								</TableRow>
							)}

							{data?.map((r) => (
								<TableRow key={r.id} className="group">
									<TableCell className="py-4 pl-5 sm:pl-6">
										<div className="flex flex-col gap-1">
											<span className="font-semibold text-foreground">
												{r.leave_type.name}
											</span>
											<span className="text-xs text-muted-foreground">
												Pengajuan cuti
											</span>
										</div>
									</TableCell>

									<TableCell className="py-4">
										<div className="flex items-center gap-2 whitespace-nowrap text-sm">
											<CalendarDays className="size-4 shrink-0 text-muted-foreground" />
											<span>
												{formatDate(r.start_date)} – {formatDate(r.end_date)}
											</span>
										</div>
									</TableCell>

									<TableCell className="py-4">
										<div className="flex items-baseline gap-1">
											<span className="font-semibold tabular-nums">
												{r.total_days}
											</span>
											<span className="text-xs text-muted-foreground">
												hari
											</span>
										</div>
									</TableCell>

									<TableCell className="py-4">
										<div className="flex flex-col items-start gap-2">
											<LeaveStatusBadge status={r.status} />
											{(r.status === "REVISION" || r.status === "REJECTED") &&
												r.last_note && (
													<div className="max-w-56 rounded-md bg-muted/70 px-2.5 py-2">
														<p className="line-clamp-2 text-xs leading-relaxed text-muted-foreground">
															Catatan: "{r.last_note}"
														</p>
													</div>
												)}
										</div>
									</TableCell>

									<TableCell className="py-4">
										<span className="whitespace-nowrap text-sm text-muted-foreground">
											{formatDateTime(r.created_at)}
										</span>
									</TableCell>

									<TableCell className="py-4 pr-5 sm:pr-6">
										<div className="flex justify-end gap-1">
											<Button
												size="icon"
												variant="ghost"
												className="size-8 rounded-lg text-muted-foreground hover:text-foreground"
												aria-label="Lihat detail"
												title="Lihat detail"
												onClick={() => setDetail(r)}
											>
												<Eye className="size-4" />
											</Button>

											{r.can_edit && (
												<Button
													size="icon"
													variant="ghost"
													className="size-8 rounded-lg text-muted-foreground hover:text-primary"
													aria-label="Perbaiki dan ajukan ulang"
													title="Perbaiki pengajuan"
													onClick={() => setEditing(r)}
												>
													<Pencil className="size-4" />
												</Button>
											)}

											{r.can_cancel && (
												<Button
													size="icon"
													variant="ghost"
													className="size-8 rounded-lg text-muted-foreground hover:bg-destructive/10 hover:text-destructive"
													aria-label="Batalkan pengajuan"
													title="Batalkan pengajuan"
													onClick={() => setCancelTarget(r)}
												>
													<XCircle className="size-4" />
												</Button>
											)}
										</div>
									</TableCell>
								</TableRow>
							))}
						</TableBody>
					</Table>
				</div>

				<div className="border-t bg-muted/20 px-5 py-3 sm:px-6">
					<p className="text-xs text-muted-foreground">
						Gunakan tombol aksi untuk melihat detail, memperbaiki, atau
						membatalkan pengajuan sesuai statusnya.
					</p>
				</div>
			</section>

			{/* Detail pengajuan */}
			<MyLeaveDetailDialog item={detail} onClose={() => setDetail(null)} />

			{/* Perbaiki & ajukan ulang */}
			<Dialog
				open={editing !== null}
				onOpenChange={(open) => !open && setEditing(null)}
			>
				<DialogContent className="max-h-[90vh] overflow-y-auto rounded-xl sm:max-w-xl">
					<DialogHeader>
						<DialogTitle className="font-heading text-lg">
							Perbaiki Pengajuan
						</DialogTitle>
						<DialogDescription>
							{editing?.last_note
								? `Catatan reviewer: "${editing.last_note}"`
								: "Ubah data pengajuan lalu kirim ulang."}
						</DialogDescription>
					</DialogHeader>

					{editing && (
						<LeaveRequestForm
							key={editing.id}
							isManager={user.role === "MANAGER"}
							item={editing}
							onSuccess={() => setEditing(null)}
							onCancel={() => setEditing(null)}
						/>
					)}
				</DialogContent>
			</Dialog>

			{/* Konfirmasi pembatalan */}
			<AlertDialog
				open={cancelTarget !== null}
				onOpenChange={(open) => !open && setCancelTarget(null)}
			>
				<AlertDialogContent className="rounded-xl">
					<AlertDialogHeader>
						<AlertDialogTitle className="font-heading">
							Batalkan pengajuan?
						</AlertDialogTitle>
						<AlertDialogDescription className="leading-relaxed">
							Pengajuan{" "}
							<span className="font-semibold text-foreground">
								{cancelTarget?.leave_type.name}
							</span>{" "}
							akan dibatalkan dan jatah yang ditahan dikembalikan.
						</AlertDialogDescription>
					</AlertDialogHeader>

					<AlertDialogFooter>
						<AlertDialogCancel>Tidak</AlertDialogCancel>
						<AlertDialogAction
							onClick={confirmCancel}
							className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
						>
							Ya, batalkan
						</AlertDialogAction>
					</AlertDialogFooter>
				</AlertDialogContent>
			</AlertDialog>
		</div>
	);
}
