import { useQuery } from "@tanstack/react-query";
import {
	AlertDialog,
	AlertDialogAction,
	AlertDialogContent,
	AlertDialogDescription,
	AlertDialogFooter,
	AlertDialogHeader,
	AlertDialogTitle,
} from "#/components/ui/alert-dialog";
import { Button } from "#/components/ui/button";
import { Input } from "#/components/ui/input";
import { Label } from "#/components/ui/label";
import { Textarea } from "#/components/ui/textarea";
import { useLeaveRequestForm } from "#/hooks/forms/form.my-leave";
import {
	type MyLeaveRequestItem,
	myBalancesQueryOptions,
} from "#/hooks/queries/query.my-leave";
import { countWorkingDays } from "#/lib/leave-days";
import { FieldError } from "../common/field-error";

type Props = {
	isManager: boolean;
	item?: MyLeaveRequestItem;
	onSuccess: () => void;
	onCancel?: () => void;
};

const selectClass =
	"h-9 w-full rounded-md border border-input bg-transparent px-3 text-sm shadow-xs outline-none focus-visible:ring-[3px] focus-visible:ring-ring/50 dark:bg-input/30";

export function LeaveRequestForm({
	isManager,
	item,
	onSuccess,
	onCancel,
}: Props) {
	const { form, onSubmit, isEdit, isPending, conflict, clearConflict } =
		useLeaveRequestForm({ item, onSuccess });

	const balances = useQuery(myBalancesQueryOptions());
	const options = balances.data?.balances.filter((b) => b.is_active) ?? [];
	const todayYmd = new Date().toLocaleDateString("en-CA"); // YYYY-MM-DD, waktu lokal

	return (
		<>
			<form onSubmit={onSubmit} className="grid gap-4">
				<p className="rounded-lg bg-muted p-3 text-sm">
					{isManager
						? "Pengajuan Anda langsung diteruskan ke HR untuk disetujui atau ditolak."
						: "Pengajuan akan ditinjau oleh manager department Anda, lalu diputuskan oleh HR."}
				</p>

				<form.Field name="leave_type_id">
					{(f) => (
						<div className="grid gap-2">
							<Label htmlFor={f.name}>Jenis cuti</Label>
							<select
								id={f.name}
								className={selectClass}
								value={f.state.value}
								disabled={balances.isPending}
								onChange={(e) => f.handleChange(e.target.value)}
							>
								<option value="">
									{balances.isPending ? "Memuat..." : "Pilih jenis cuti"}
								</option>
								{options.map((b) => (
									<option key={b.leave_type_id} value={b.leave_type_id}>
										{b.leave_type} (tersedia {b.available} hari)
									</option>
								))}
							</select>
							<FieldError errors={f.state.meta.errors} />
						</div>
					)}
				</form.Field>

				<div className="grid gap-4 sm:grid-cols-2">
					<form.Field name="start_date">
						{(f) => (
							<div className="grid gap-2">
								<Label htmlFor={f.name}>Tanggal mulai</Label>
								<Input
									id={f.name}
									type="date"
									min={todayYmd}
									value={f.state.value}
									onBlur={f.handleBlur}
									onChange={(e) => f.handleChange(e.target.value)}
								/>
								<FieldError errors={f.state.meta.errors} />
							</div>
						)}
					</form.Field>

					<form.Subscribe selector={(s) => s.values.start_date}>
						{(start) => (
							<form.Field name="end_date">
								{(f) => (
									<div className="grid gap-2">
										<Label htmlFor={f.name}>Tanggal selesai</Label>
										<Input
											id={f.name}
											type="date"
											min={start || todayYmd}
											value={f.state.value}
											onBlur={f.handleBlur}
											onChange={(e) => f.handleChange(e.target.value)}
										/>
										<FieldError errors={f.state.meta.errors} />
									</div>
								)}
							</form.Field>
						)}
					</form.Subscribe>
				</div>

				{/* Pratinjau jumlah hari kerja & jatah */}
				<form.Subscribe selector={(s) => s.values}>
					{(v) => {
						if (!v.start_date || !v.end_date || v.end_date < v.start_date)
							return null;

						const days = countWorkingDays(v.start_date, v.end_date);
						const selected = options.find(
							(o) => o.leave_type_id === v.leave_type_id,
						);
						const sameYear =
							Number(v.start_date.slice(0, 4)) === balances.data?.year;
						const insufficient =
							selected && sameYear && days > selected.available;

						return (
							<p
								className={`text-sm ${insufficient ? "text-destructive" : "text-muted-foreground"}`}
							>
								Jumlah hari kerja (Senin–Jumat):{" "}
								<span className="font-medium">{days}</span>
								{selected &&
									sameYear &&
									` · tersedia ${selected.available} hari`}
								{insufficient && " — melebihi sisa jatah"}
							</p>
						);
					}}
				</form.Subscribe>

				<form.Field name="reason">
					{(f) => (
						<div className="grid gap-2">
							<Label htmlFor={f.name}>Alasan</Label>
							<Textarea
								id={f.name}
								rows={3}
								value={f.state.value}
								onBlur={f.handleBlur}
								onChange={(e) => f.handleChange(e.target.value)}
							/>
							<FieldError errors={f.state.meta.errors} />
						</div>
					)}
				</form.Field>

				<div className="flex justify-end gap-2">
					{onCancel && (
						<Button type="button" variant="outline" onClick={onCancel}>
							Batal
						</Button>
					)}
					<Button type="submit" disabled={isPending}>
						{isPending ? "Mengirim..." : isEdit ? "Kirim ulang" : "Ajukan cuti"}
					</Button>
				</div>
			</form>

			<AlertDialog
				open={conflict !== null}
				onOpenChange={(open) => !open && clearConflict()}
			>
				<AlertDialogContent>
					<AlertDialogHeader>
						<AlertDialogTitle>Tanggal tidak tersedia</AlertDialogTitle>
						<AlertDialogDescription>{conflict}</AlertDialogDescription>
					</AlertDialogHeader>
					<AlertDialogFooter>
						<AlertDialogAction onClick={clearConflict}>
							Mengerti, pilih tanggal lain
						</AlertDialogAction>
					</AlertDialogFooter>
				</AlertDialogContent>
			</AlertDialog>
		</>
	);
}
