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
import { useDepartmentForm } from "#/hooks/forms/form.department";
import type { DepartmentItem } from "#/hooks/queries/query.department";
import { FieldError } from "./field-error";

type Props = {
	open: boolean;
	onOpenChange: (open: boolean) => void;
	item?: DepartmentItem;
};

export function DepartmentDialog({ open, onOpenChange, item }: Props) {
	return (
		<Dialog open={open} onOpenChange={onOpenChange}>
			<DialogContent>
				<DepartmentForm item={item} onDone={() => onOpenChange(false)} />
			</DialogContent>
		</Dialog>
	);
}

function DepartmentForm({
	item,
	onDone,
}: {
	item?: DepartmentItem;
	onDone: () => void;
}) {
	const { form, onSubmit, isEdit, isPending } = useDepartmentForm({
		item,
		onSuccess: onDone,
	});

	return (
		<form onSubmit={onSubmit} className="grid gap-4">
			<DialogHeader>
				<DialogTitle>
					{isEdit ? "Edit Department" : "Tambah Department"}
				</DialogTitle>
				<DialogDescription>
					Manager dan karyawan ditambahkan lewat menu Karyawan.
				</DialogDescription>
			</DialogHeader>

			<form.Field name="name">
				{(field) => (
					<div className="grid gap-2">
						<Label htmlFor={field.name}>Nama department</Label>
						<Input
							id={field.name}
							placeholder="Contoh: Finance"
							value={field.state.value}
							onBlur={field.handleBlur}
							onChange={(e) => field.handleChange(e.target.value)}
						/>
						<FieldError errors={field.state.meta.errors} />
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
