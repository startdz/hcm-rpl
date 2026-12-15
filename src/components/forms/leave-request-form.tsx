import { useQuery } from "@tanstack/react-query";
import { CalendarDays, CheckCircle2, Clock3, Info, Wallet } from "lucide-react";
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
	"h-10 w-full rounded-lg border border-input bg-background px-3 text-sm shadow-xs outline-none transition-colors focus-visible:border-ring focus-visible:ring-[3px] focus-visible:ring-ring/20 disabled:cursor-not-allowed disabled:opacity-50";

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
	const todayYmd = new Date().toLocaleDateString("en-CA");

	return (
		<>
			<form onSubmit={onSubmit} className="grid gap-6">
				{/* Informasi alur persetujuan */}
				<div className="flex gap-3 rounded-xl border bg-muted/40 p-4">
					<div className="flex size-9 shrink-0 items-center justify-center rounded-lg bg-background shadow-xs">
						<Info className="size-4 text-primary" />
					</div>
					<div className="min-w-0">
						<p className="text-sm font-semibold">Informasi pengajuan</p>
						<p className="mt-1 text-sm leading-relaxed text-muted-foreground">
							{isManager
								? "Pengajuan Anda akan langsung diteruskan ke HR untuk disetujui atau ditolak."
								: "Pengajuan akan ditinjau oleh manager department Anda, lalu diputuskan oleh HR."}
						</p>
					</div>
				</div>

				{/* Jenis cuti */}
				<div className="grid gap-2">
					<div className="flex items-center justify-between gap-3">
						<Label htmlFor="leave_type_id" className="text-sm font-semibold">
							Jenis cuti
						</Label>
						<span className="text-xs text-muted-foreground">Wajib diisi</span>
					</div>

					<form.Field name="leave_type_id">
						{(f) => (
							<div className="grid gap-2">
								<select
									id={f.name}
									className={selectClass}
									value={f.state.value}
									disabled={balances.isPending}
									onChange={(e) => f.handleChange(e.target.value)}
								>
									<option value="">
										{balances.isPending
											? "Memuat jenis cuti..."
											: "Pilih jenis cuti"}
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

					<p className="text-xs text-muted-foreground">
						Pilih jenis cuti berdasarkan kebutuhan pengajuan kamu.
					</p>
				</div>

				<div className="h-px bg-border" />

				{/* Periode cuti */}
				<div className="grid gap-4">
					<div className="flex items-start gap-3">
						<div className="flex size-9 shrink-0 items-center justify-center rounded-lg bg-primary/10 text-primary">
							<CalendarDays className="size-4" />
						</div>
						<div>
							<h3 className="text-sm font-semibold">Periode cuti</h3>
							<p className="mt-0.5 text-xs text-muted-foreground">
								Tentukan tanggal mulai dan tanggal selesai cuti.
							</p>
						</div>
					</div>

					<div className="grid gap-4 sm:grid-cols-2">
						<form.Field name="start_date">
							{(f) => (
								<div className="grid gap-2">
									<Label htmlFor={f.name} className="text-sm font-medium">
										Tanggal mulai
									</Label>
									<Input
										id={f.name}
										type="date"
										min={todayYmd}
										className="h-10 rounded-lg"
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
											<Label htmlFor={f.name} className="text-sm font-medium">
												Tanggal selesai
											</Label>
											<Input
												id={f.name}
												type="date"
												min={start || todayYmd}
												className="h-10 rounded-lg"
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
							<div
								className={`flex gap-3 rounded-xl border p-4 ${
									insufficient
										? "border-destructive/30 bg-destructive/5"
										: "border-primary/20 bg-primary/5"
								}`}
							>
								<div
									className={`flex size-9 shrink-0 items-center justify-center rounded-lg ${
										insufficient
											? "bg-destructive/10 text-destructive"
											: "bg-primary/10 text-primary"
									}`}
								>
									{insufficient ? (
										<Clock3 className="size-4" />
									) : (
										<CheckCircle2 className="size-4" />
									)}
								</div>

								<div className="min-w-0 flex-1">
									<p className="text-sm font-semibold">Pratinjau pengajuan</p>
									<div className="mt-2 flex flex-wrap items-center gap-x-2 gap-y-1">
										<span className="text-2xl font-semibold tabular-nums">
											{days}
										</span>
										<span className="text-sm text-muted-foreground">
											hari kerja
										</span>
										{selected && sameYear && (
											<>
												<span className="text-muted-foreground">·</span>
												<span className="text-sm text-muted-foreground">
													Tersedia {selected.available} hari
												</span>
											</>
										)}
									</div>

									<p
										className={`mt-1 text-xs leading-relaxed ${
											insufficient
												? "text-destructive"
												: "text-muted-foreground"
										}`}
									>
										{insufficient
											? "Jumlah hari pengajuan melebihi sisa jatah cuti yang tersedia."
											: "Perhitungan berdasarkan hari kerja Senin–Jumat."}
									</p>
								</div>
							</div>
						);
					}}
				</form.Subscribe>

				<div className="h-px bg-border" />

				{/* Alasan pengajuan */}
				<div className="grid gap-3">
					<div className="flex items-start gap-3">
						<div className="flex size-9 shrink-0 items-center justify-center rounded-lg bg-primary/10 text-primary">
							<ClipboardListIcon />
						</div>
						<div>
							<h3 className="text-sm font-semibold">Alasan pengajuan</h3>
							<p className="mt-0.5 text-xs text-muted-foreground">
								Jelaskan alasan kamu mengajukan cuti.
							</p>
						</div>
					</div>

					<form.Field name="reason">
						{(f) => (
							<div className="grid gap-2">
								<Label htmlFor={f.name} className="text-sm font-medium">
									Alasan
								</Label>
								<Textarea
									id={f.name}
									rows={4}
									placeholder="Tuliskan alasan pengajuan cuti..."
									className="min-h-28 resize-y rounded-lg"
									value={f.state.value}
									onBlur={f.handleBlur}
									onChange={(e) => f.handleChange(e.target.value)}
								/>
								<FieldError errors={f.state.meta.errors} />
							</div>
						)}
					</form.Field>
				</div>

				{/* Tombol aksi */}
				<div className="flex flex-col-reverse gap-2 border-t pt-5 sm:flex-row sm:justify-end">
					{onCancel && (
						<Button
							type="button"
							variant="outline"
							className="h-10 rounded-lg sm:min-w-28"
							onClick={onCancel}
						>
							Batal
						</Button>
					)}
					<Button
						type="submit"
						className="h-10 rounded-lg sm:min-w-36"
						disabled={isPending}
					>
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

function ClipboardListIcon() {
	return <Wallet className="size-4" />;
}
