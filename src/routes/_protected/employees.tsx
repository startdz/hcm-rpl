import { useQuery } from "@tanstack/react-query";
import { createFileRoute, redirect } from "@tanstack/react-router";
import { Pencil, Plus, Trash2 } from "lucide-react";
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

	return (
		<div className="flex flex-col gap-4 p-4">
			<div className="flex items-center justify-between">
				<div>
					<h1 className="font-semibold text-xl">Karyawan</h1>
					<p className="text-muted-foreground text-sm">
						{isAdmin
							? "Kelola data karyawan dan akun login."
							: "Daftar karyawan dan role akunnya."}
					</p>
				</div>
				{isAdmin && (
					<Button onClick={() => setDialog({ mode: "create" })}>
						<Plus /> Tambah
					</Button>
				)}
			</div>

			<div className="rounded-lg border">
				<Table>
					<TableHeader>
						<TableRow>
							<TableHead>Nama</TableHead>
							<TableHead>Email</TableHead>
							<TableHead>Department</TableHead>
							<TableHead>Role</TableHead>
							<TableHead>Status</TableHead>
							{isAdmin && <TableHead className="text-right">Aksi</TableHead>}
						</TableRow>
					</TableHeader>
					<TableBody>
						{isPending && (
							<TableRow>
								<TableCell
									colSpan={colSpan}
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
									Belum ada karyawan.
								</TableCell>
							</TableRow>
						)}
						{data?.map((item) => {
							const isMe = item.id === me.employee_id;
							return (
								<TableRow key={item.id}>
									<TableCell className="font-medium">
										{fullName(item)}
										{isMe && (
											<span className="ml-2 text-muted-foreground text-xs">
												(Anda)
											</span>
										)}
									</TableCell>
									<TableCell>
										<div>{item.user?.email}</div>
										<div className="text-muted-foreground text-xs">
											@{item.user?.username}
										</div>
									</TableCell>
									<TableCell>{item.department.name}</TableCell>
									<TableCell>
										{item.user && (
											<Badge variant="outline">
												{ROLE_LABEL[item.user.role]}
											</Badge>
										)}
									</TableCell>
									<TableCell>
										<Badge variant={item.is_active ? "default" : "secondary"}>
											{item.is_active ? "Aktif" : "Nonaktif"}
										</Badge>
									</TableCell>
									{isAdmin && (
										<TableCell className="text-right">
											<div className="flex justify-end gap-1">
												<Button
													size="icon"
													variant="ghost"
													aria-label={`Edit ${fullName(item)}`}
													onClick={() => setDialog({ mode: "edit", item })}
												>
													<Pencil />
												</Button>
												<Button
													size="icon"
													variant="ghost"
													aria-label={`Hapus ${fullName(item)}`}
													disabled={isMe}
													title={
														isMe ? "Tidak bisa menghapus akun sendiri" : "Hapus"
													}
													onClick={() => setDeleteTarget(item)}
												>
													<Trash2 />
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
									{deleteTarget && fullName(deleteTarget)} beserta akun loginnya
									akan dihapus permanen. Jika sudah punya riwayat cuti, gunakan
									Nonaktifkan.
								</AlertDialogDescription>
							</AlertDialogHeader>
							<AlertDialogFooter>
								<AlertDialogCancel>Batal</AlertDialogCancel>
								<AlertDialogAction onClick={confirmDelete}>
									Hapus
								</AlertDialogAction>
							</AlertDialogFooter>
						</AlertDialogContent>
					</AlertDialog>
				</>
			)}
		</div>
	);
}
