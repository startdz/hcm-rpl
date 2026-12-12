import { useQuery } from "@tanstack/react-query";
import { createFileRoute, redirect } from "@tanstack/react-router";
import { Pencil, Plus, Trash2 } from "lucide-react";
import { useState } from "react";
import { DepartmentDialog } from "#/components/common/department-dialog";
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
import { useDeleteDepartmentMutation } from "#/hooks/mutations/mutation.department";
import {
	type DepartmentItem,
	departmentsQueryOptions,
} from "#/hooks/queries/query.department";

export const Route = createFileRoute("/_protected/departments")({
	beforeLoad: ({ context }) => {
		if (context.user.role !== "ADMIN") throw redirect({ to: "/dashboard" });
	},
	component: DepartmentsPage,
});

type DialogState =
	| { mode: "create" }
	| { mode: "edit"; item: DepartmentItem }
	| null;

function DepartmentsPage() {
	const { data, isPending, isError, error } = useQuery(
		departmentsQueryOptions(),
	);
	const deleteMutation = useDeleteDepartmentMutation();

	const [dialog, setDialog] = useState<DialogState>(null);
	const [deleteTarget, setDeleteTarget] = useState<DepartmentItem | null>(null);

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
					<h1 className="font-semibold text-xl">Department</h1>
					<p className="text-muted-foreground text-sm">
						Daftar department beserta manager-nya.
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
							<TableHead>Manager</TableHead>
							<TableHead>Jumlah Karyawan</TableHead>
							<TableHead className="text-right">Aksi</TableHead>
						</TableRow>
					</TableHeader>
					<TableBody>
						{isPending && (
							<TableRow>
								<TableCell
									colSpan={4}
									className="text-center text-muted-foreground"
								>
									Memuat data...
								</TableCell>
							</TableRow>
						)}
						{isError && (
							<TableRow>
								<TableCell colSpan={4} className="text-center text-destructive">
									{error.message}
								</TableCell>
							</TableRow>
						)}
						{data?.length === 0 && (
							<TableRow>
								<TableCell
									colSpan={4}
									className="text-center text-muted-foreground"
								>
									Belum ada department.
								</TableCell>
							</TableRow>
						)}
						{data?.map((item) => (
							<TableRow key={item.id}>
								<TableCell className="font-medium">{item.name}</TableCell>
								<TableCell>
									{item.managers.length > 0 ? (
										item.managers.map((m) => m.full_name).join(", ")
									) : (
										<Badge variant="destructive">Belum ada manager</Badge>
									)}
								</TableCell>
								<TableCell>{item.employee_count}</TableCell>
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
											disabled={item.employee_count > 0}
											title={
												item.employee_count > 0
													? "Masih memiliki karyawan"
													: "Hapus"
											}
											onClick={() => setDeleteTarget(item)}
										>
											<Trash2 />
										</Button>
									</div>
								</TableCell>
							</TableRow>
						))}
					</TableBody>
				</Table>
			</div>

			<DepartmentDialog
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
						<AlertDialogTitle>Hapus department?</AlertDialogTitle>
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
