import { useQuery } from "@tanstack/react-query";
import { createFileRoute, Link, redirect } from "@tanstack/react-router";
import { Eye, Pencil, XCircle } from "lucide-react";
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
		<div className="flex flex-col gap-4 p-4">
			<div className="flex flex-wrap items-end justify-between gap-3">
				<div>
					<h1 className="font-semibold text-xl">Status Pengajuan</h1>
					<p className="text-muted-foreground text-sm">
						Pengajuan cuti Anda beserta keputusannya.
					</p>
				</div>
				<Button render={<Link to="/my-leave/new" />}>Ajukan Cuti</Button>
			</div>

			<div className="rounded-lg border">
				<Table>
					<TableHeader>
						<TableRow>
							<TableHead>Jenis Cuti</TableHead>
							<TableHead>Periode</TableHead>
							<TableHead>Hari</TableHead>
							<TableHead>Status</TableHead>
							<TableHead>Diajukan</TableHead>
							<TableHead className="text-right">Aksi</TableHead>
						</TableRow>
					</TableHeader>
					<TableBody>
						{isPending && (
							<TableRow>
								<TableCell
									colSpan={6}
									className="text-center text-muted-foreground"
								>
									Memuat data...
								</TableCell>
							</TableRow>
						)}
						{isError && (
							<TableRow>
								<TableCell colSpan={6} className="text-center text-destructive">
									{error.message}
								</TableCell>
							</TableRow>
						)}
						{data?.length === 0 && (
							<TableRow>
								<TableCell
									colSpan={6}
									className="text-center text-muted-foreground"
								>
									Belum ada pengajuan cuti.
								</TableCell>
							</TableRow>
						)}
						{data?.map((r) => (
							<TableRow key={r.id}>
								<TableCell className="font-medium">
									{r.leave_type.name}
								</TableCell>
								<TableCell className="whitespace-nowrap">
									{formatDate(r.start_date)} – {formatDate(r.end_date)}
								</TableCell>
								<TableCell>{r.total_days}</TableCell>
								<TableCell>
									<LeaveStatusBadge status={r.status} />
									{(r.status === "REVISION" || r.status === "REJECTED") &&
										r.last_note && (
											<p className="mt-1 max-w-xs text-muted-foreground text-xs">
												Catatan: "{r.last_note}"
											</p>
										)}
								</TableCell>
								<TableCell className="whitespace-nowrap text-muted-foreground">
									{formatDateTime(r.created_at)}
								</TableCell>
								<TableCell className="text-right">
									<div className="flex justify-end gap-1">
										<Button
											size="icon"
											variant="ghost"
											aria-label="Lihat detail"
											onClick={() => setDetail(r)}
										>
											<Eye />
										</Button>
										{r.can_edit && (
											<Button
												size="icon"
												variant="ghost"
												aria-label="Perbaiki dan ajukan ulang"
												onClick={() => setEditing(r)}
											>
												<Pencil />
											</Button>
										)}
										{r.can_cancel && (
											<Button
												size="icon"
												variant="ghost"
												aria-label="Batalkan pengajuan"
												onClick={() => setCancelTarget(r)}
											>
												<XCircle />
											</Button>
										)}
									</div>
								</TableCell>
							</TableRow>
						))}
					</TableBody>
				</Table>
			</div>

			<MyLeaveDetailDialog item={detail} onClose={() => setDetail(null)} />

			{/* Perbaiki & ajukan ulang (status revisi) */}
			<Dialog
				open={editing !== null}
				onOpenChange={(open) => !open && setEditing(null)}
			>
				<DialogContent className="max-h-[90vh] overflow-y-auto sm:max-w-xl">
					<DialogHeader>
						<DialogTitle>Perbaiki Pengajuan</DialogTitle>
						<DialogDescription>
							{editing?.last_note
								? `Catatan reviewer: "${editing.last_note}"`
								: "Ubah data lalu kirim ulang."}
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

			<AlertDialog
				open={cancelTarget !== null}
				onOpenChange={(open) => !open && setCancelTarget(null)}
			>
				<AlertDialogContent>
					<AlertDialogHeader>
						<AlertDialogTitle>Batalkan pengajuan?</AlertDialogTitle>
						<AlertDialogDescription>
							Pengajuan {cancelTarget?.leave_type.name} akan dibatalkan dan
							jatah yang ditahan dikembalikan.
						</AlertDialogDescription>
					</AlertDialogHeader>
					<AlertDialogFooter>
						<AlertDialogCancel>Tidak</AlertDialogCancel>
						<AlertDialogAction onClick={confirmCancel}>
							Ya, batalkan
						</AlertDialogAction>
					</AlertDialogFooter>
				</AlertDialogContent>
			</AlertDialog>
		</div>
	);
}
