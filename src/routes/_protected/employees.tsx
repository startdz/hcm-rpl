import { useQuery } from "@tanstack/react-query";
import { createFileRoute, redirect } from "@tanstack/react-router";
import {
	ArrowUpRight,
	Building2,
	Mail,
	Pencil,
	Plus,
	ShieldCheck,
	Trash2,
	Users,
} from "lucide-react";
import { useState } from "react";
import { EmployeeDialog } from "#/components/common/employee-dialog";
import { TeamDepartment } from "#/components/containers/widgets/team";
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
import type { Role } from "#/generated/prisma/client";
import { useDeleteEmployeeMutation } from "#/hooks/mutations/mutation.employee";
import {
	type EmployeeItem,
	employeesQueryOptions,
} from "#/hooks/queries/query.employee";
import { ROLE_LABEL } from "#/schemas/schema.employee";

const VIEWER_ROLES: Role[] = ["ADMIN", "HR", "MANAGER"];

export const Route = createFileRoute("/_protected/employees")({
	beforeLoad: ({ context }) => {
		if (!VIEWER_ROLES.includes(context.user.role))
			throw redirect({ to: "/dashboard" });
	},
	component: EmployeesPage,
});

type DialogState =
	| { mode: "create" }
	| { mode: "edit"; item: EmployeeItem }
	| null;

const fullName = (e: EmployeeItem) =>
	[e.first_name, e.last_name].filter(Boolean).join(" ");

function EmployeesPage() {
	const { user: me } = Route.useRouteContext();
	const isAdmin = me.role === "ADMIN";
	const isManager = me.role === "MANAGER";
	const colSpan = isAdmin ? 6 : 5;

	const { data, isPending, isError, error } = useQuery(employeesQueryOptions());

	const deleteMutation = useDeleteEmployeeMutation();

	const [dialog, setDialog] = useState<DialogState>(null);
	const [deleteTarget, setDeleteTarget] = useState<EmployeeItem | null>(null);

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

	if (isManager) return <TeamDepartment />;

	const totalEmployees = data?.length ?? 0;
	const activeEmployees = data?.filter((item) => item.is_active).length ?? 0;
	const inactiveEmployees = totalEmployees - activeEmployees;
	const accountEmployees =
		data?.filter((item) => item.user !== null).length ?? 0;

	return (
		<div className="flex flex-col gap-6 p-4 sm:p-6">
			{/* Page header */}
			<div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
				<div className="space-y-1.5">
					<div className="flex items-center gap-2 text-muted-foreground text-xs font-medium">
						<Users className="size-3.5" />
						<span>Manajemen Organisasi</span>
						<span className="text-border">/</span>
						<span>Karyawan</span>
					</div>

					<h1 className="font-semibold text-2xl tracking-tight">
						Data Karyawan
					</h1>

					<p className="max-w-2xl text-muted-foreground text-sm leading-relaxed">
						{isAdmin
							? "Kelola informasi karyawan, akun login, dan hak akses pengguna dalam organisasi."
							: "Lihat daftar karyawan beserta informasi department dan role akun yang dimiliki."}
					</p>
				</div>

				{isAdmin && (
					<Button
						onClick={() => setDialog({ mode: "create" })}
						className="w-full shrink-0 rounded-lg sm:w-auto"
					>
						<Plus className="size-4" />
						Tambah Karyawan
					</Button>
				)}
			</div>

			{/* Summary cards */}
			<div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
				<div className="flex items-center gap-3 rounded-xl border bg-card p-4">
					<div className="flex size-10 shrink-0 items-center justify-center rounded-lg bg-primary/10 text-primary">
						<Users className="size-5" />
					</div>
					<div className="min-w-0">
						<p className="text-muted-foreground text-xs">Total Karyawan</p>
						<p className="font-semibold text-xl tabular-nums">
							{isPending ? "—" : totalEmployees}
						</p>
					</div>
				</div>

				<div className="flex items-center gap-3 rounded-xl border bg-card p-4">
					<div className="flex size-10 shrink-0 items-center justify-center rounded-lg bg-emerald-500/10 text-emerald-600 dark:text-emerald-400">
						<ShieldCheck className="size-5" />
					</div>
					<div className="min-w-0">
						<p className="text-muted-foreground text-xs">Karyawan Aktif</p>
						<p className="font-semibold text-xl tabular-nums">
							{isPending ? "—" : activeEmployees}
						</p>
					</div>
				</div>

				<div className="flex items-center gap-3 rounded-xl border bg-card p-4">
					<div className="flex size-10 shrink-0 items-center justify-center rounded-lg bg-muted text-muted-foreground">
						<Building2 className="size-5" />
					</div>
					<div className="min-w-0">
						<p className="text-muted-foreground text-xs">Akun Terdaftar</p>
						<p className="font-semibold text-xl tabular-nums">
							{isPending ? "—" : accountEmployees}
						</p>
					</div>
				</div>
			</div>

			{/* Employee table */}
			<section className="min-w-0 overflow-hidden rounded-xl border bg-card">
				<div className="flex flex-col gap-1 border-b px-4 py-3 sm:flex-row sm:items-center sm:justify-between">
					<div>
						<h2 className="font-medium text-sm">Daftar Karyawan</h2>
						<p className="text-muted-foreground text-xs">
							Informasi karyawan dan akses sistem
						</p>
					</div>

					{data && (
						<div className="flex items-center gap-2 text-muted-foreground text-xs">
							<span className="size-1.5 rounded-full bg-emerald-500" />
							{activeEmployees} aktif
							<span className="text-border">·</span>
							{inactiveEmployees} nonaktif
						</div>
					)}
				</div>

				<div className="overflow-x-auto">
					<Table>
						<TableHeader>
							<TableRow className="bg-muted/30 hover:bg-muted/30">
								<TableHead className="min-w-48 pl-4">Nama Karyawan</TableHead>
								<TableHead className="min-w-52">Akun Pengguna</TableHead>
								<TableHead className="min-w-40">Department</TableHead>
								<TableHead className="min-w-32">Role</TableHead>
								<TableHead className="min-w-28">Status</TableHead>
								{isAdmin && (
									<TableHead className="min-w-24 pr-4 text-right">
										Aksi
									</TableHead>
								)}
							</TableRow>
						</TableHeader>

						<TableBody>
							{isPending && (
								<TableRow>
									<TableCell colSpan={colSpan} className="h-40 text-center">
										<div className="flex flex-col items-center gap-2 text-muted-foreground">
											<div className="size-5 animate-spin rounded-full border-2 border-muted-foreground/30 border-t-primary" />
											<span className="text-sm">Memuat data karyawan...</span>
										</div>
									</TableCell>
								</TableRow>
							)}

							{isError && (
								<TableRow>
									<TableCell colSpan={colSpan} className="h-40 text-center">
										<div className="flex flex-col items-center gap-2">
											<p className="font-medium text-destructive text-sm">
												Gagal memuat data karyawan
											</p>
											<p className="max-w-md text-muted-foreground text-xs">
												{error.message}
											</p>
										</div>
									</TableCell>
								</TableRow>
							)}

							{data?.length === 0 && (
								<TableRow>
									<TableCell colSpan={colSpan} className="h-48 text-center">
										<div className="flex flex-col items-center gap-2">
											<div className="flex size-11 items-center justify-center rounded-xl bg-muted text-muted-foreground">
												<Users className="size-5" />
											</div>
											<p className="font-medium text-sm">Belum ada karyawan</p>
											<p className="text-muted-foreground text-xs">
												Data karyawan belum tersedia.
											</p>
										</div>
									</TableCell>
								</TableRow>
							)}

							{data?.map((item) => {
								const isMe = item.id === me.employee_id;

								return (
									<TableRow key={item.id} className="group">
										<TableCell className="pl-4">
											<div className="flex items-center gap-3">
												<div className="flex size-9 shrink-0 items-center justify-center rounded-full bg-muted font-semibold text-muted-foreground text-xs">
													{fullName(item)
														.split(" ")
														.filter(Boolean)
														.slice(0, 2)
														.map((name) => name.charAt(0).toUpperCase())
														.join("")}
												</div>

												<div className="flex min-w-0 flex-col gap-0.5">
													<span className="truncate font-medium text-sm">
														{fullName(item)}
													</span>
													{isMe && (
														<span className="w-fit rounded-md bg-primary/10 px-1.5 py-0.5 font-medium text-primary text-[10px]">
															Anda
														</span>
													)}
												</div>
											</div>
										</TableCell>

										<TableCell>
											{item.user ? (
												<div className="flex min-w-0 flex-col gap-0.5">
													<span className="flex items-center gap-1.5 truncate text-sm">
														<Mail className="size-3 shrink-0 text-muted-foreground" />
														{item.user.email}
													</span>
													<span className="pl-4.5 text-muted-foreground text-xs">
														@{item.user.username}
													</span>
												</div>
											) : (
												<span className="text-muted-foreground text-xs">
													Belum memiliki akun
												</span>
											)}
										</TableCell>

										<TableCell>
											<div className="flex items-center gap-2 text-sm">
												<Building2 className="size-3.5 shrink-0 text-muted-foreground" />
												{item.department.name}
											</div>
										</TableCell>

										<TableCell>
											{item.user ? (
												<Badge
													variant="outline"
													className="rounded-md font-medium"
												>
													{ROLE_LABEL[item.user.role]}
												</Badge>
											) : (
												<span className="text-muted-foreground text-xs">—</span>
											)}
										</TableCell>

										<TableCell>
											<Badge
												variant={item.is_active ? "default" : "secondary"}
												className="rounded-md"
											>
												<span
													className={`mr-1.5 size-1.5 rounded-full ${item.is_active ? "bg-primary-foreground" : "bg-muted-foreground"}`}
												/>
												{item.is_active ? "Aktif" : "Nonaktif"}
											</Badge>
										</TableCell>

										{isAdmin && (
											<TableCell className="pr-4">
												<div className="flex items-center justify-end gap-1">
													<Button
														size="icon"
														variant="ghost"
														className="size-8 rounded-lg text-muted-foreground hover:text-foreground"
														aria-label={`Edit ${fullName(item)}`}
														title="Edit karyawan"
														onClick={() => setDialog({ mode: "edit", item })}
													>
														<Pencil className="size-4" />
													</Button>

													<Button
														size="icon"
														variant="ghost"
														className="size-8 rounded-lg text-muted-foreground hover:bg-destructive/10 hover:text-destructive"
														aria-label={`Hapus ${fullName(item)}`}
														disabled={isMe}
														title={
															isMe
																? "Tidak bisa menghapus akun sendiri"
																: "Hapus karyawan"
														}
														onClick={() => setDeleteTarget(item)}
													>
														<Trash2 className="size-4" />
													</Button>
												</div>
											</TableCell>
										)}
									</TableRow>
								);
							})}
						</TableBody>
					</Table>
				</div>

				<div className="flex items-center justify-between border-t bg-muted/20 px-4 py-3">
					<p className="text-muted-foreground text-xs">
						Menampilkan{" "}
						<span className="font-medium text-foreground tabular-nums">
							{isPending ? "—" : totalEmployees}
						</span>{" "}
						karyawan
					</p>

					<span className="flex items-center gap-1 text-muted-foreground text-xs">
						<ArrowUpRight className="size-3.5" />
						Data karyawan
					</span>
				</div>
			</section>

			{/* Employee create/edit dialog */}
			{isAdmin && (
				<>
					<EmployeeDialog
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
								<AlertDialogTitle>Hapus karyawan?</AlertDialogTitle>
								<AlertDialogDescription>
									{deleteTarget && (
										<>
											<span className="font-medium text-foreground">
												{fullName(deleteTarget)}
											</span>{" "}
											beserta akun loginnya akan dihapus permanen. Jika sudah
											punya riwayat cuti, gunakan Nonaktifkan.
										</>
									)}
								</AlertDialogDescription>
							</AlertDialogHeader>

							<AlertDialogFooter>
								<AlertDialogCancel disabled={deleteMutation.isPending}>
									Batal
								</AlertDialogCancel>
								<AlertDialogAction
									onClick={confirmDelete}
									disabled={deleteMutation.isPending}
								>
									{deleteMutation.isPending ? (
										<>
											<span className="size-3.5 animate-spin rounded-full border-2 border-current border-t-transparent" />
											Menghapus...
										</>
									) : (
										<>
											<Trash2 className="size-4" />
											Hapus Karyawan
										</>
									)}
								</AlertDialogAction>
							</AlertDialogFooter>
						</AlertDialogContent>
					</AlertDialog>
				</>
			)}
		</div>
	);
}
