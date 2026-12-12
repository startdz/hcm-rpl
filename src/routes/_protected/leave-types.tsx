import { useQuery } from "@tanstack/react-query";
import { createFileRoute, redirect } from "@tanstack/react-router";
import { Pencil, Plus, Trash2 } from "lucide-react";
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
		<div className="flex flex-col gap-4 p-4">
			<div className="flex items-center justify-between">
				<div>
					<h1 className="font-semibold text-xl">Jenis Cuti</h1>
					<p className="text-muted-foreground text-sm">
						Master jenis cuti dan kuota per tahun.
					</p>
				</div>
				<Button onClick={() => setDialog({ mode: "create" })}>
					<Plus /> Tambah
				</Button>
			</div>

			<div className="rounded-lg border">
				<Table>
					<TableHeader>
						<TableRow>
							<TableHead>Nama</TableHead>
							<TableHead>Kuota (hari/tahun)</TableHead>
							<TableHead>Status</TableHead>
							<TableHead>Dipakai</TableHead>
							<TableHead className="text-right">Aksi</TableHead>
						</TableRow>
					</TableHeader>
					<TableBody>
						{isPending && (
							<TableRow>
								<TableCell
									colSpan={5}
									className="text-center text-muted-foreground"
								>
									Memuat data...
								</TableCell>
							</TableRow>
						)}
						{isError && (
							<TableRow>
								<TableCell colSpan={5} className="text-center text-destructive">
									{error.message}
								</TableCell>
							</TableRow>
						)}
						{data?.length === 0 && (
							<TableRow>
								<TableCell
									colSpan={5}
									className="text-center text-muted-foreground"
								>
									Belum ada jenis cuti.
								</TableCell>
							</TableRow>
						)}
						{data?.map((item) => {
							const usage =
								item._count.leave_requests + item._count.leave_balances;
							return (
								<TableRow key={item.id}>
									<TableCell className="font-medium">{item.name}</TableCell>
									<TableCell>{item.quota_per_year}</TableCell>
									<TableCell>
										<Badge variant={item.is_active ? "default" : "secondary"}>
											{item.is_active ? "Aktif" : "Nonaktif"}
										</Badge>
									</TableCell>
									<TableCell>{usage > 0 ? "Ya" : "Belum"}</TableCell>
									<TableCell className="text-right">
										<div className="flex justify-end gap-1">
											<Button
												size="icon"
												variant="ghost"
												aria-label={`Edit ${item.name}`}
												onClick={() => setDialog({ mode: "edit", item })}
											>
												<Pencil />
											</Button>
											<Button
												size="icon"
												variant="ghost"
												aria-label={`Hapus ${item.name}`}
												disabled={usage > 0}
												title={
													usage > 0
														? "Sudah dipakai, nonaktifkan saja"
														: "Hapus"
												}
												onClick={() => setDeleteTarget(item)}
											>
												<Trash2 />
											</Button>
										</div>
									</TableCell>
								</TableRow>
							);
						})}
					</TableBody>
				</Table>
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
