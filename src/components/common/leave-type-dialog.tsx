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
import { useLeaveTypeForm } from "#/hooks/forms/form.leave-type";
import type { LeaveTypeItem } from "#/hooks/queries/query.leave-type";

type Props = {
	open: boolean;
	onOpenChange: (open: boolean) => void;
	item?: LeaveTypeItem;
};

export function LeaveTypeDialog({ open, onOpenChange, item }: Props) {
	return (
		<Dialog open={open} onOpenChange={onOpenChange}>
			<DialogContent>
				<LeaveTypeForm item={item} onDone={() => onOpenChange(false)} />
			</DialogContent>
		</Dialog>
	);
}

function LeaveTypeForm({
	item,
	onDone,
}: {
	item?: LeaveTypeItem;
	onDone: () => void;
}) {
	const { form, onSubmit, isEdit, isPending } = useLeaveTypeForm({
		item,
		onSuccess: onDone,
	});

	return (
		<form onSubmit={onSubmit} className="grid gap-4">
			<DialogHeader>
				<DialogTitle>
					{isEdit ? "Edit Jenis Cuti" : "Tambah Jenis Cuti"}
				</DialogTitle>
				<DialogDescription>
					Kuota dihitung dalam hari per tahun.
				</DialogDescription>
			</DialogHeader>

			<form.Field name="name">
				{(field) => (
					<div className="grid gap-2">
						<Label htmlFor={field.name}>Nama</Label>
						<Input
							id={field.name}
							placeholder="Contoh: Cuti Tahunan"
							value={field.state.value}
							onBlur={field.handleBlur}
							onChange={(e) => field.handleChange(e.target.value)}
						/>
						<FieldError errors={field.state.meta.errors} />
					</div>
				)}
			</form.Field>

			<form.Field name="quota_per_year">
				{(field) => (
					<div className="grid gap-2">
						<Label htmlFor={field.name}>Kuota per tahun (hari)</Label>
						<Input
							id={field.name}
							type="number"
							min={1}
							max={365}
							value={Number.isNaN(field.state.value) ? "" : field.state.value}
							onBlur={field.handleBlur}
							onChange={(e) => field.handleChange(e.target.valueAsNumber)}
						/>
						<FieldError errors={field.state.meta.errors} />
					</div>
				)}
			</form.Field>

			<form.Field name="is_active">
				{(field) => (
					<div className="flex items-center justify-between rounded-lg border p-3">
						<div className="grid gap-0.5">
							<Label htmlFor={field.name}>Aktif</Label>
							<span className="text-muted-foreground text-xs">
								Jenis cuti nonaktif tidak bisa dipilih saat pengajuan.
							</span>
						</div>
						<Switch
							id={field.name}
							checked={field.state.value}
							onCheckedChange={(v) => field.handleChange(v)}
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

function FieldError({ errors }: { errors: unknown[] }) {
	const message = errors
		.map((e) =>
			typeof e === "string" ? e : (e as { message?: string })?.message,
		)
		.filter(Boolean)[0];

	return message ? <p className="text-destructive text-sm">{message}</p> : null;
}
