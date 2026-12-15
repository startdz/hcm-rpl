import { useQuery } from "@tanstack/react-query";
import { createFileRoute, redirect } from "@tanstack/react-router";
import { Pencil, Plus, Trash2, WalletCards } from "lucide-react";
import { useState } from "react";
import { LeaveTypeDialog } from "#/components/common/leave-type-dialog";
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
import { Badge } from "#/components/ui/badge";
import { Button } from "#/components/ui/button";
import {
	Table,
	TableBody,
	TableCell,
	TableHead,
	TableHeader,
	TableRow,
} from "#/components/ui/table";
import { useDeleteLeaveTypeMutation } from "#/hooks/mutations/mutation.leave-type";
import {
	type LeaveTypeItem,
	leaveTypesQueryOptions,
} from "#/hooks/queries/query.leave-type";

export const Route = createFileRoute("/_protected/leave-types")({
	beforeLoad: ({ context }) => {
		if (context.user.role !== "ADMIN") throw redirect({ to: "/dashboard" });
	},
	component: LeaveTypesPage,
});

type DialogState =
	| { mode: "create" }
	| { mode: "edit"; item: LeaveTypeItem }
	| null;

function LeaveTypesPage() {
	const { data, isPending, isError, error } = useQuery(
		leaveTypesQueryOptions(),
	);
	const deleteMutation = useDeleteLeaveTypeMutation();

	const [dialog, setDialog] = useState<DialogState>(null);
	const [deleteTarget, setDeleteTarget] = useState<LeaveTypeItem | null>(null);

	const confirmDelete = async () => {
		if (!deleteTarget) return;
		try {
			await deleteMutation.mutateAsync({ data: { id: deleteTarget.id } });
		} catch {
			// error sudah ditampilkan oleh mutation
		} finally {
			setDeleteTarget(null);
		}
	};

	return (
		<div className="flex flex-col gap-6 p-4 sm:p-6">
			<div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
				<div className="flex items-start gap-3">
					<div className="flex size-11 shrink-0 items-center justify-center rounded-xl bg-primary/10 text-primary">
						<WalletCards className="size-5" />
					</div>
					<div className="space-y-1">
						<h1 className="font-heading font-semibold text-2xl tracking-tight">
							Jenis Cuti
						</h1>
						<p className="text-muted-foreground text-sm">
							Kelola master jenis cuti, kuota tahunan, dan status penggunaannya.
						</p>
					</div>
				</div>
				<Button
					onClick={() => setDialog({ mode: "create" })}
					className="w-full sm:w-auto"
				>
					<Plus className="size-4" />
					Tambah Jenis Cuti
				</Button>
			</div>

			<div className="overflow-hidden rounded-xl border bg-card">
				<div className="flex flex-col gap-1 border-b px-5 py-4 sm:flex-row sm:items-center sm:justify-between">
					<div>
						<h2 className="font-heading font-semibold">Daftar Jenis Cuti</h2>
						<p className="text-muted-foreground text-sm">
							Informasi kuota dan status setiap jenis cuti.
						</p>
					</div>
					<Badge variant="outline" className="w-fit">
						{data?.length ?? 0} jenis cuti
					</Badge>
				</div>

				<div className="overflow-x-auto">
					<Table>
						<TableHeader>
							<TableRow className="bg-muted/40 hover:bg-muted/40">
								<TableHead className="h-11 pl-5">Nama Jenis Cuti</TableHead>
								<TableHead className="h-11">Kuota Tahunan</TableHead>
								<TableHead className="h-11">Status</TableHead>
								<TableHead className="h-11">Penggunaan</TableHead>
								<TableHead className="h-11 pr-5 text-right">Aksi</TableHead>
							</TableRow>
						</TableHeader>
						<TableBody>
							{isPending && (
								<TableRow>
									<TableCell
										colSpan={5}
										className="h-32 text-center text-muted-foreground"
									>
										<div className="flex flex-col items-center gap-2">
											<div className="size-5 animate-spin rounded-full border-2 border-primary/30 border-t-primary" />
											<span className="text-sm">Memuat data jenis cuti...</span>
										</div>
									</TableCell>
								</TableRow>
							)}
							{isError && (
								<TableRow>
									<TableCell
										colSpan={5}
										className="h-32 text-center text-destructive"
									>
										{error.message}
									</TableCell>
								</TableRow>
							)}
							{data?.length === 0 && (
								<TableRow>
									<TableCell colSpan={5} className="h-36 text-center">
										<div className="flex flex-col items-center gap-2">
											<div className="flex size-10 items-center justify-center rounded-full bg-muted text-muted-foreground">
												<WalletCards className="size-5" />
											</div>
											<p className="font-medium text-sm">
												Belum ada jenis cuti
											</p>
											<p className="text-muted-foreground text-xs">
												Tambahkan jenis cuti untuk mulai mengelola kuota.
											</p>
										</div>
									</TableCell>
								</TableRow>
							)}
							{data?.map((item) => {
								const usage =
									item._count.leave_requests + item._count.leave_balances;
								return (
									<TableRow key={item.id} className="group">
										<TableCell className="py-4 pl-5">
											<div className="flex items-center gap-3">
												<div className="flex size-9 shrink-0 items-center justify-center rounded-lg bg-primary/10 text-primary">
													<WalletCards className="size-4" />
												</div>
												<span className="font-medium">{item.name}</span>
											</div>
										</TableCell>
										<TableCell>
											<span className="font-semibold tabular-nums">
												{item.quota_per_year}
											</span>
											<span className="ml-1 text-muted-foreground text-xs">
												hari/tahun
											</span>
										</TableCell>
										<TableCell>
											<Badge
												variant={item.is_active ? "default" : "secondary"}
												className="font-medium"
											>
												{item.is_active ? "Aktif" : "Nonaktif"}
											</Badge>
										</TableCell>
										<TableCell>
											<Badge
												variant="outline"
												className={
													usage > 0
														? "border-primary/20 bg-primary/5 text-primary"
														: "text-muted-foreground"
												}
											>
												{usage > 0 ? "Sudah digunakan" : "Belum digunakan"}
											</Badge>
										</TableCell>
										<TableCell className="pr-5">
											<div className="flex justify-end gap-1">
												<Button
													size="icon"
													variant="ghost"
													className="size-8 text-muted-foreground hover:text-primary"
													aria-label={`Edit ${item.name}`}
													onClick={() => setDialog({ mode: "edit", item })}
												>
													<Pencil className="size-4" />
												</Button>
												<Button
													size="icon"
													variant="ghost"
													className="size-8 text-muted-foreground hover:text-destructive"
													aria-label={`Hapus ${item.name}`}
													disabled={usage > 0}
													title={
														usage > 0
															? "Sudah dipakai, nonaktifkan saja"
															: "Hapus"
													}
													onClick={() => setDeleteTarget(item)}
												>
													<Trash2 className="size-4" />
												</Button>
											</div>
										</TableCell>
									</TableRow>
								);
							})}
						</TableBody>
					</Table>
				</div>
				<div className="border-t bg-muted/20 px-5 py-3">
					<p className="text-muted-foreground text-xs">
						Jenis cuti yang sudah digunakan tidak dapat dihapus. Nonaktifkan
						jenis cuti tersebut jika tidak ingin digunakan kembali.
					</p>
				</div>
			</div>

			<LeaveTypeDialog
				open={dialog !== null}
				onOpenChange={(open) => !open && setDialog(null)}
				item={dialog?.mode === "edit" ? dialog.item : undefined}
			/>

			<AlertDialog
				open={deleteTarget !== null}
				onOpenChange={(open) => !open && setDeleteTarget(null)}
			>
				<AlertDialogContent>
					<AlertDialogHeader>
						<AlertDialogTitle>Hapus jenis cuti?</AlertDialogTitle>
						<AlertDialogDescription>
							"{deleteTarget?.name}" akan dihapus permanen.
						</AlertDialogDescription>
					</AlertDialogHeader>
					<AlertDialogFooter>
						<AlertDialogCancel>Batal</AlertDialogCancel>
						<AlertDialogAction onClick={confirmDelete}>Hapus</AlertDialogAction>
					</AlertDialogFooter>
				</AlertDialogContent>
			</AlertDialog>
		</div>
	);
}
