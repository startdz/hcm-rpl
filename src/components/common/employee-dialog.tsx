import { useQuery } from "@tanstack/react-query";
import { Button } from "#/components/ui/button";
import {
	Dialog,
	DialogContent,
	DialogDescription,
	DialogFooter,
	DialogHeader,
	DialogTitle,
} from "#/components/ui/dialog";
import { Input } from "#/components/ui/input";
import { Label } from "#/components/ui/label";
import { Switch } from "#/components/ui/switch";
import { Textarea } from "#/components/ui/textarea";
import { useEmployeeForm } from "#/hooks/forms/form.employee";
import { departmentsQueryOptions } from "#/hooks/queries/query.department";
import type { EmployeeItem } from "#/hooks/queries/query.employee";
import {
	GENDER_LABEL,
	GENDERS,
	ROLE_LABEL,
	ROLES,
} from "#/schemas/schema.employee";
import { FieldError } from "./field-error";

const selectClass =
	"h-9 w-full rounded-md border border-input bg-transparent px-3 text-sm shadow-xs outline-none focus-visible:ring-[3px] focus-visible:ring-ring/50 disabled:opacity-50 dark:bg-input/30";

type Props = {
	open: boolean;
	onOpenChange: (open: boolean) => void;
	item?: EmployeeItem;
};

export function EmployeeDialog({ open, onOpenChange, item }: Props) {
	return (
		<Dialog open={open} onOpenChange={onOpenChange}>
			<DialogContent className="max-h-[90vh] overflow-y-auto sm:max-w-2xl">
				<EmployeeForm item={item} onDone={() => onOpenChange(false)} />
			</DialogContent>
		</Dialog>
	);
}

function Shell({
	label,
	id,
	errors,
	hint,
	className,
	children,
}: {
	label: string;
	id: string;
	errors: unknown[];
	hint?: string;
	className?: string;
	children: React.ReactNode;
}) {
	return (
		<div className={`grid gap-2 ${className ?? ""}`}>
			<Label htmlFor={id}>{label}</Label>
			{children}
			{hint && <p className="text-muted-foreground text-xs">{hint}</p>}
			<FieldError errors={errors} />
		</div>
	);
}

function EmployeeForm({
	item,
	onDone,
}: {
	item?: EmployeeItem;
	onDone: () => void;
}) {
	const { form, onSubmit, isEdit, isPending } = useEmployeeForm({
		item,
		onSuccess: onDone,
	});
	const departments = useQuery(departmentsQueryOptions());

	return (
		<form onSubmit={onSubmit} className="grid gap-4">
			<DialogHeader>
				<DialogTitle>
					{isEdit ? "Edit Karyawan" : "Tambah Karyawan"}
				</DialogTitle>
				<DialogDescription>
					Data karyawan dan akun login dibuat bersamaan.
				</DialogDescription>
			</DialogHeader>

			<p className="font-medium text-sm">Data karyawan</p>
			<div className="grid gap-4 sm:grid-cols-2">
				<form.Field name="first_name">
					{(f) => (
						<Shell label="Nama depan" id={f.name} errors={f.state.meta.errors}>
							<Input
								id={f.name}
								value={f.state.value}
								onBlur={f.handleBlur}
								onChange={(e) => f.handleChange(e.target.value)}
							/>
						</Shell>
					)}
				</form.Field>

				<form.Field name="last_name">
					{(f) => (
						<Shell
							label="Nama belakang"
							id={f.name}
							errors={f.state.meta.errors}
						>
							<Input
								id={f.name}
								value={f.state.value}
								onBlur={f.handleBlur}
								onChange={(e) => f.handleChange(e.target.value)}
							/>
						</Shell>
					)}
				</form.Field>

				<form.Field name="phone">
					{(f) => (
						<Shell label="Telepon" id={f.name} errors={f.state.meta.errors}>
							<Input
								id={f.name}
								type="tel"
								value={f.state.value}
								onBlur={f.handleBlur}
								onChange={(e) => f.handleChange(e.target.value)}
							/>
						</Shell>
					)}
				</form.Field>

				<form.Field name="gender">
					{(f) => (
						<Shell
							label="Jenis kelamin"
							id={f.name}
							errors={f.state.meta.errors}
						>
							<select
								id={f.name}
								className={selectClass}
								value={f.state.value}
								onChange={(e) =>
									f.handleChange(e.target.value as (typeof GENDERS)[number])
								}
							>
								{GENDERS.map((g) => (
									<option key={g} value={g}>
										{GENDER_LABEL[g]}
									</option>
								))}
							</select>
						</Shell>
					)}
				</form.Field>

				<form.Field name="date_birth">
					{(f) => (
						<Shell
							label="Tanggal lahir"
							id={f.name}
							errors={f.state.meta.errors}
						>
							<Input
								id={f.name}
								type="date"
								value={f.state.value}
								onBlur={f.handleBlur}
								onChange={(e) => f.handleChange(e.target.value)}
							/>
						</Shell>
					)}
				</form.Field>

				<form.Field name="department_id">
					{(f) => (
						<Shell label="Department" id={f.name} errors={f.state.meta.errors}>
							<select
								id={f.name}
								className={selectClass}
								value={f.state.value}
								disabled={departments.isPending}
								onChange={(e) => f.handleChange(e.target.value)}
							>
								<option value="">
									{departments.isPending ? "Memuat..." : "Pilih department"}
								</option>
								{departments.data?.map((d) => (
									<option key={d.id} value={d.id}>
										{d.name}
									</option>
								))}
							</select>
						</Shell>
					)}
				</form.Field>

				<form.Field name="full_address">
					{(f) => (
						<Shell
							label="Alamat"
							id={f.name}
							errors={f.state.meta.errors}
							className="sm:col-span-2"
						>
							<Textarea
								id={f.name}
								rows={2}
								value={f.state.value}
								onBlur={f.handleBlur}
								onChange={(e) => f.handleChange(e.target.value)}
							/>
						</Shell>
					)}
				</form.Field>
			</div>

			<p className="font-medium text-sm">Akun login</p>
			<div className="grid gap-4 sm:grid-cols-2">
				<form.Field name="email">
					{(f) => (
						<Shell label="Email" id={f.name} errors={f.state.meta.errors}>
							<Input
								id={f.name}
								type="email"
								value={f.state.value}
								onBlur={f.handleBlur}
								onChange={(e) => f.handleChange(e.target.value)}
							/>
						</Shell>
					)}
				</form.Field>

				<form.Field name="username">
					{(f) => (
						<Shell label="Username" id={f.name} errors={f.state.meta.errors}>
							<Input
								id={f.name}
								value={f.state.value}
								onBlur={f.handleBlur}
								onChange={(e) => f.handleChange(e.target.value)}
							/>
						</Shell>
					)}
				</form.Field>

				<form.Field name="role">
					{(f) => (
						<Shell label="Role" id={f.name} errors={f.state.meta.errors}>
							<select
								id={f.name}
								className={selectClass}
								value={f.state.value}
								onChange={(e) =>
									f.handleChange(e.target.value as (typeof ROLES)[number])
								}
							>
								{ROLES.map((r) => (
									<option key={r} value={r}>
										{ROLE_LABEL[r]}
									</option>
								))}
							</select>
						</Shell>
					)}
				</form.Field>

				<form.Field name="password">
					{(f) => (
						<Shell
							label={isEdit ? "Password baru" : "Password"}
							id={f.name}
							errors={f.state.meta.errors}
							hint={
								isEdit
									? "Kosongkan jika tidak diubah. Mengganti password mengeluarkan karyawan dari semua device."
									: undefined
							}
						>
							<Input
								id={f.name}
								type="password"
								autoComplete="new-password"
								value={f.state.value}
								onBlur={f.handleBlur}
								onChange={(e) => f.handleChange(e.target.value)}
							/>
						</Shell>
					)}
				</form.Field>
			</div>

			<form.Field name="is_active">
				{(f) => (
					<div className="flex items-center justify-between rounded-lg border p-3">
						<div className="grid gap-0.5">
							<Label htmlFor={f.name}>Aktif</Label>
							<span className="text-muted-foreground text-xs">
								Nonaktif: akun tidak bisa login dan session langsung dicabut.
							</span>
						</div>
						<Switch
							id={f.name}
							checked={f.state.value}
							onCheckedChange={(v) => f.handleChange(v)}
						/>
					</div>
				)}
			</form.Field>

			<DialogFooter>
				<Button type="button" variant="outline" onClick={onDone}>
					Batal
				</Button>
				<Button type="submit" disabled={isPending}>
					{isPending ? "Menyimpan..." : "Simpan"}
				</Button>
			</DialogFooter>
		</form>
	);
}
