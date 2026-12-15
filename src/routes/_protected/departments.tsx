import { useQuery } from "@tanstack/react-query";
import { createFileRoute, redirect } from "@tanstack/react-router";
import {
	AlertTriangle,
	Building2,
	Network,
	Pencil,
	Plus,
	Trash2,
	UserRound,
	Users,
} from "lucide-react";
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
		<div className="mx-auto flex w-full max-w-7xl flex-col gap-6 p-4 sm:p-6">
			{/* Page header */}
			<div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
				<div className="flex items-start gap-3">
					<div className="flex size-11 shrink-0 items-center justify-center rounded-xl bg-primary/10 text-primary">
						<Building2 className="size-5" />
					</div>
					<div className="space-y-1">
						<h1 className="font-heading font-bold text-2xl tracking-tight sm:text-3xl">
							Department
						</h1>
						<p className="max-w-xl text-muted-foreground text-sm leading-relaxed">
							Kelola struktur organisasi, manager, dan distribusi karyawan
							berdasarkan department.
						</p>
					</div>
				</div>
				<Button
					onClick={() => setDialog({ mode: "create" })}
					className="w-full gap-2 sm:w-auto"
				>
					<Plus className="size-4" />
					Tambah Department
				</Button>
			</div>

			{/* Summary */}
			<div className="grid gap-3 sm:grid-cols-2">
				<div className="flex items-center gap-4 rounded-xl border bg-card p-4">
					<div className="flex size-11 shrink-0 items-center justify-center rounded-xl bg-primary/10 text-primary">
						<Building2 className="size-5" />
					</div>
					<div>
						<p className="text-muted-foreground text-sm">Total Department</p>
						<p className="font-heading font-bold text-2xl tabular-nums">
							{data ? data.length : "–"}
						</p>
					</div>
				</div>
				<div className="flex items-center gap-4 rounded-xl border bg-card p-4">
					<div className="flex size-11 shrink-0 items-center justify-center rounded-xl bg-emerald-500/10 text-emerald-600">
						<Users className="size-5" />
					</div>
					<div>
						<p className="text-muted-foreground text-sm">Total Karyawan</p>
						<p className="font-heading font-bold text-2xl tabular-nums">
							{data
								? data.reduce((total, item) => total + item.employee_count, 0)
								: "–"}
						</p>
					</div>
				</div>
			</div>

			{/* Department table */}
			<section className="overflow-hidden rounded-xl border bg-card">
				<div className="flex flex-col gap-1 border-b px-4 py-4 sm:px-5">
					<div className="flex items-center gap-2">
						<Network className="size-4 text-primary" />
						<h2 className="font-heading font-semibold text-base">
							Struktur Department
						</h2>
					</div>
					<p className="text-muted-foreground text-xs">
						Daftar department beserta manager dan jumlah karyawannya.
					</p>
				</div>

				<div className="overflow-x-auto">
					<Table>
						<TableHeader>
							<TableRow className="bg-muted/50 hover:bg-muted/50">
								<TableHead className="pl-5">Nama Department</TableHead>
								<TableHead>Manager</TableHead>
								<TableHead>Jumlah Karyawan</TableHead>
								<TableHead className="pr-5 text-right">Aksi</TableHead>
							</TableRow>
						</TableHeader>
						<TableBody>
							{isPending && (
								<TableRow>
									<TableCell colSpan={4} className="h-32 text-center">
										<div className="flex flex-col items-center gap-2 text-muted-foreground">
											<div className="size-5 animate-spin rounded-full border-2 border-primary border-t-transparent" />
											<span className="text-sm">Memuat data department...</span>
										</div>
									</TableCell>
								</TableRow>
							)}
							{isError && (
								<TableRow>
									<TableCell colSpan={4} className="h-32 text-center">
										<div className="flex flex-col items-center gap-2 text-destructive">
											<AlertTriangle className="size-5" />
											<span className="text-sm">{error.message}</span>
										</div>
									</TableCell>
								</TableRow>
							)}
							{data?.length === 0 && (
								<TableRow>
									<TableCell colSpan={4} className="h-40 text-center">
										<div className="flex flex-col items-center gap-2">
											<div className="flex size-11 items-center justify-center rounded-full bg-muted text-muted-foreground">
												<Building2 className="size-5" />
											</div>
											<p className="font-medium text-sm">
												Belum ada department
											</p>
											<p className="text-muted-foreground text-xs">
												Tambahkan department untuk mulai mengelola struktur
												organisasi.
											</p>
										</div>
									</TableCell>
								</TableRow>
							)}
							{data?.map((item) => (
								<TableRow key={item.id} className="group">
									<TableCell className="py-4 pl-5">
										<div className="flex items-center gap-3">
											<div className="flex size-9 shrink-0 items-center justify-center rounded-lg bg-primary/10 text-primary">
												<Building2 className="size-4" />
											</div>
											<span className="font-medium text-foreground">
												{item.name}
											</span>
										</div>
									</TableCell>
									<TableCell>
										{item.managers.length > 0 ? (
											<div className="flex flex-wrap gap-2">
												{item.managers.map((m) => (
													<div
														key={m.full_name}
														className="flex items-center gap-2 rounded-full border bg-muted/30 py-1 pr-3 pl-1.5"
													>
														<div className="flex size-6 items-center justify-center rounded-full bg-primary/10 text-primary">
															<UserRound className="size-3.5" />
														</div>
														<span className="text-sm">{m.full_name}</span>
													</div>
												))}
											</div>
										) : (
											<Badge
												variant="destructive"
												className="gap-1.5 font-normal"
											>
												<AlertTriangle className="size-3" />
												Belum ada manager
											</Badge>
										)}
									</TableCell>
									<TableCell>
										<div className="flex items-center gap-2">
											<Users className="size-4 text-muted-foreground" />
											<span className="font-medium tabular-nums">
												{item.employee_count}
											</span>
											<span className="text-muted-foreground text-xs">
												karyawan
											</span>
										</div>
									</TableCell>
									<TableCell className="pr-5">
										<div className="flex justify-end gap-1">
											<Button
												size="icon"
												variant="ghost"
												className="size-9 text-muted-foreground hover:text-primary"
												aria-label={`Edit ${item.name}`}
												onClick={() => setDialog({ mode: "edit", item })}
											>
												<Pencil className="size-4" />
											</Button>
											<Button
												size="icon"
												variant="ghost"
												className="size-9 text-muted-foreground hover:bg-destructive/10 hover:text-destructive"
												aria-label={`Hapus ${item.name}`}
												disabled={item.employee_count > 0}
												title={
													item.employee_count > 0
														? "Masih memiliki karyawan"
														: "Hapus"
												}
												onClick={() => setDeleteTarget(item)}
											>
												<Trash2 className="size-4" />
											</Button>
										</div>
									</TableCell>
								</TableRow>
							))}
						</TableBody>
					</Table>
				</div>

				<div className="border-t bg-muted/20 px-4 py-3 sm:px-5">
					<p className="text-muted-foreground text-xs">
						Department yang masih memiliki karyawan tidak dapat dihapus.
					</p>
				</div>
			</section>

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
							"{deleteTarget?.name}" akan dihapus permanen. Tindakan ini tidak
							dapat dibatalkan.
						</AlertDialogDescription>
					</AlertDialogHeader>
					<AlertDialogFooter>
						<AlertDialogCancel>Batal</AlertDialogCancel>
						<AlertDialogAction onClick={confirmDelete}>
							Hapus Department
						</AlertDialogAction>
					</AlertDialogFooter>
				</AlertDialogContent>
			</AlertDialog>
		</div>
	);
}
