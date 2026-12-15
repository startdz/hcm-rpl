import { useForm } from "@tanstack/react-form";
import { useQuery } from "@tanstack/react-query";
import { createFileRoute, redirect, useNavigate } from "@tanstack/react-router";
import { useState } from "react";
import { ManagerApproval } from "#/components/containers/widgets/manager-approval";
import { Button } from "#/components/ui/button";
import {
	Dialog,
	DialogContent,
	DialogDescription,
	DialogHeader,
	DialogTitle,
} from "#/components/ui/dialog";
import {
	Table,
	TableBody,
	TableCell,
	TableHead,
	TableHeader,
	TableRow,
} from "#/components/ui/table";
import { Textarea } from "#/components/ui/textarea";
import type { Role } from "#/generated/prisma/client";
import { useDecideApproval } from "#/hooks/mutations/mutation.approval";
import {
	type ApprovalHistoryItem,
	approvalHistoryQueryOptions,
	type PendingApproval,
	pendingApprovalsQueryOptions,
} from "#/hooks/queries/query.approval";
import { departmentsQueryOptions } from "#/hooks/queries/query.department";
import { formatDate, formatDateTime } from "#/lib/date";
import {
	decisionClass,
	decisionLabel,
	levelLabel,
	statusClass,
	statusLabel,
} from "#/lib/leave-status";
import {
	type ApprovalFilter,
	ApprovalFilterSchema,
	type HrDecisionInput,
	HrDecisionSchema,
} from "#/schemas/schema.approval";

const VIEWER_ROLES: Role[] = ["ADMIN", "HR", "MANAGER"];

export const Route = createFileRoute("/_protected/approvals")({
	validateSearch: ApprovalFilterSchema,
	beforeLoad: ({ context }) => {
		if (!VIEWER_ROLES.includes(context.user.role))
			throw redirect({ to: "/dashboard" });
	},
	component: ApprovalsPage,
});

const selectClass =
	"h-10 w-full min-w-0 rounded-xl border border-input bg-background px-3 text-sm shadow-sm outline-none transition-colors hover:bg-muted/40 focus-visible:ring-[3px] focus-visible:ring-ring/50 sm:w-auto sm:min-w-48";

const errMsg = (e: unknown) =>
	typeof e === "string" ? e : ((e as { message?: string })?.message ?? "");

function ApprovalsPage() {
	const { user } = Route.useRouteContext();

	const search = Route.useSearch();
	const navigate = useNavigate({ from: Route.fullPath });
	const tab = search.tab ?? "pending";
	const filter: ApprovalFilter = { department_id: search.department_id };
	const isManager = user.role === "MANAGER";

	const pending = useQuery({
		...pendingApprovalsQueryOptions(filter),
		enabled: tab === "pending",
	});
	const history = useQuery({
		...approvalHistoryQueryOptions(filter),
		enabled: tab === "history",
	});
	const departments = useQuery(departmentsQueryOptions());
	const active = tab === "pending" ? pending : history;

	const [selectedId, setSelectedId] = useState<string | null>(null);
	const selected = pending.data?.find((r) => r.id === selectedId) ?? null;

	const setSearch = (patch: Partial<ApprovalFilter>) =>
		navigate({ search: (prev) => ({ ...prev, ...patch }), replace: true });

	if (isManager) return <ManagerApproval />;

	return (
		<div className="mx-auto flex w-full max-w-[1600px] flex-col gap-7 p-4 sm:p-6 lg:p-8">
			{/* Page header */}
			<header className="flex flex-col gap-5 lg:flex-row lg:items-center lg:justify-between">
				<div className="space-y-1.5">
					<div className="flex items-center gap-2">
						<span className="size-2 rounded-full bg-primary" />
						<p className="text-xs font-semibold uppercase tracking-[0.16em] text-muted-foreground">
							Human Resources
						</p>
					</div>

					<h1 className="font-heading text-2xl font-bold tracking-tight sm:text-3xl">
						Persetujuan Cuti
					</h1>

					<p className="max-w-2xl text-sm leading-relaxed text-muted-foreground">
						Kelola keputusan akhir pengajuan cuti yang telah disetujui oleh
						manager.
					</p>
				</div>

				<div className="flex items-center gap-3 rounded-xl border bg-card px-4 py-3 shadow-sm">
					<div className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-primary/10 text-primary">
						<svg
							viewBox="0 0 24 24"
							fill="none"
							stroke="currentColor"
							strokeWidth="1.8"
							strokeLinecap="round"
							strokeLinejoin="round"
							className="size-5"
							aria-hidden="true"
						>
							<rect x="3" y="5" width="18" height="16" rx="2" />
							<path d="M16 3v4M8 3v4M3 10h18" />
						</svg>
					</div>
					<div>
						<p className="text-[11px] font-medium uppercase tracking-wider text-muted-foreground">
							Modul
						</p>
						<p className="text-sm font-semibold">Approval Management</p>
					</div>
				</div>
			</header>

			{/* Filters and navigation */}
			<section className="rounded-2xl border bg-card p-4 shadow-sm sm:p-5">
				<div className="flex flex-col gap-4 xl:flex-row xl:items-center xl:justify-between">
					<div>
						<h2 className="font-heading text-sm font-semibold">
							Daftar persetujuan
						</h2>
						<p className="mt-1 text-xs text-muted-foreground">
							Pilih antrean atau lihat keputusan yang telah dibuat.
						</p>
					</div>

					<div className="flex flex-col gap-3 sm:flex-row sm:items-center">
						<div className="grid grid-cols-2 rounded-xl bg-muted/70 p-1">
							<Button
								size="sm"
								variant={tab === "pending" ? "default" : "ghost"}
								className="h-9 rounded-lg px-3 shadow-none"
								onClick={() => setSearch({ tab: "pending" })}
							>
								Menunggu
								{pending.data ? (
									<span className="ml-1 rounded-md bg-primary-foreground/15 px-1.5 py-0.5 text-[10px] tabular-nums">
										{pending.data.length}
									</span>
								) : null}
							</Button>

							<Button
								size="sm"
								variant={tab === "history" ? "default" : "ghost"}
								className="h-9 rounded-lg px-3 shadow-none"
								onClick={() => setSearch({ tab: "history" })}
							>
								Riwayat
							</Button>
						</div>

						<select
							aria-label="Department"
							className={selectClass}
							value={search.department_id ?? ""}
							onChange={(e) =>
								setSearch({ department_id: e.target.value || undefined })
							}
						>
							<option value="">Semua department</option>
							{departments.data?.map((d) => (
								<option key={d.id} value={d.id}>
									{d.name}
								</option>
							))}
						</select>
					</div>
				</div>
			</section>

			{/* Content */}
			<section className="min-w-0 space-y-4">
				<div className="flex flex-wrap items-center justify-between gap-3">
					<div>
						<h2 className="font-heading text-base font-semibold">
							{tab === "pending" ? "Antrean keputusan" : "Riwayat keputusan HR"}
						</h2>
						<p className="mt-1 text-xs text-muted-foreground">
							{tab === "pending"
								? "Pengajuan yang membutuhkan tindakan dari HR."
								: "Rekam jejak keputusan persetujuan pengajuan cuti."}
						</p>
					</div>

					{active.data && (
						<span className="rounded-full border bg-muted/40 px-3 py-1.5 text-xs font-medium tabular-nums text-muted-foreground">
							{active.data.length} data
						</span>
					)}
				</div>

				{active.isPending && (
					<div className="flex min-h-48 items-center justify-center rounded-2xl border bg-card">
						<div className="flex items-center gap-3 text-sm text-muted-foreground">
							<div className="size-5 animate-spin rounded-full border-2 border-primary border-t-transparent" />
							Memuat data...
						</div>
					</div>
				)}

				{active.isError && (
					<div className="rounded-2xl border border-destructive/20 bg-destructive/5 p-5">
						<p className="font-medium text-destructive">Gagal memuat data</p>
						<p className="mt-1 text-sm text-muted-foreground">
							{active.error.message}
						</p>
					</div>
				)}

				{tab === "pending" && pending.data && (
					<div
						className={`transition-opacity duration-200 ${
							pending.isPlaceholderData ? "opacity-60" : ""
						}`}
					>
						<PendingTable rows={pending.data} onReview={setSelectedId} />
					</div>
				)}

				{tab === "history" && history.data && (
					<div
						className={`transition-opacity duration-200 ${
							history.isPlaceholderData ? "opacity-60" : ""
						}`}
					>
						<HistoryTable rows={history.data} />
					</div>
				)}
			</section>

			{/* Review dialog */}
			<Dialog
				open={!!selected}
				onOpenChange={(open) => !open && setSelectedId(null)}
			>
				<DialogContent className="max-h-[90dvh] overflow-y-auto rounded-2xl p-5 sm:max-w-2xl sm:p-6">
					{selected && (
						<ReviewPanel
							key={selected.id}
							row={selected}
							onDone={() => setSelectedId(null)}
						/>
					)}
				</DialogContent>
			</Dialog>
		</div>
	);
}

// ───────────── Tabel antrean ─────────────

function PendingTable({
	rows,
	onReview,
}: {
	rows: PendingApproval[];
	onReview: (id: string) => void;
}) {
	return (
		<div className="overflow-hidden rounded-2xl border bg-card shadow-sm">
			<div className="overflow-x-auto">
				<Table>
					<TableHeader>
						<TableRow className="bg-muted/40 hover:bg-muted/40">
							<TableHead className="h-12 pl-5">Karyawan</TableHead>
							<TableHead>Jenis cuti</TableHead>
							<TableHead>Tanggal</TableHead>
							<TableHead>Hari</TableHead>
							<TableHead>Sisa saldo</TableHead>
							<TableHead>Bentrok</TableHead>
							<TableHead>Menunggu</TableHead>
							<TableHead className="pr-5 text-right">Aksi</TableHead>
						</TableRow>
					</TableHeader>

					<TableBody>
						{rows.length === 0 && (
							<TableRow>
								<TableCell colSpan={8} className="h-48 text-center">
									<div className="flex flex-col items-center gap-2">
										<div className="flex size-12 items-center justify-center rounded-2xl bg-emerald-500/10 text-emerald-600 dark:text-emerald-400">
											<svg
												viewBox="0 0 24 24"
												fill="none"
												stroke="currentColor"
												strokeWidth="1.8"
												strokeLinecap="round"
												strokeLinejoin="round"
												className="size-6"
												aria-hidden="true"
											>
												<path d="m5 12 4 4L19 6" />
												<circle cx="12" cy="12" r="10" />
											</svg>
										</div>
										<p className="font-semibold">Antrean sudah kosong</p>
										<p className="text-xs text-muted-foreground">
											Tidak ada pengajuan yang menunggu keputusan.
										</p>
									</div>
								</TableCell>
							</TableRow>
						)}

						{rows.map((r) => (
							<TableRow key={r.id} className="transition-colors">
								<TableCell className="py-4 pl-5">
									<p className="whitespace-nowrap font-semibold text-foreground">
										{r.name}
									</p>
									<p className="mt-0.5 text-xs text-muted-foreground">
										{r.department}
									</p>
								</TableCell>

								<TableCell className="whitespace-nowrap text-sm">
									{r.leave_type}
								</TableCell>

								<TableCell className="whitespace-nowrap text-xs tabular-nums">
									{formatDate(r.start_date)} – {formatDate(r.end_date)}
								</TableCell>

								<TableCell>
									<span className="inline-flex size-8 items-center justify-center rounded-lg bg-muted text-sm font-semibold tabular-nums">
										{r.total_days}
									</span>
								</TableCell>

								<TableCell className="whitespace-nowrap text-xs">
									<BalanceText
										remaining={r.remaining}
										after={r.remaining_after}
									/>
								</TableCell>

								<TableCell className="whitespace-nowrap">
									{r.overlaps.length > 0 ? (
										<span className="inline-flex items-center gap-1.5 rounded-full bg-amber-500/10 px-2.5 py-1 text-xs font-medium text-amber-700 dark:text-amber-400">
											<span className="size-1.5 rounded-full bg-amber-500" />
											{r.overlaps.length} orang
										</span>
									) : (
										<span className="text-muted-foreground">–</span>
									)}
								</TableCell>

								<TableCell className="whitespace-nowrap text-xs">
									<span className="font-medium">
										{r.waiting_days === 0
											? "Hari ini"
											: `${r.waiting_days} hari`}
									</span>
								</TableCell>

								<TableCell className="pr-5 text-right">
									<Button
										size="sm"
										variant="outline"
										className="h-8 rounded-lg px-3"
										disabled={r.is_own}
										title={
											r.is_own
												? "Anda tidak dapat memutuskan pengajuan sendiri"
												: undefined
										}
										onClick={() => onReview(r.id)}
									>
										Tinjau
									</Button>
								</TableCell>
							</TableRow>
						))}
					</TableBody>
				</Table>
			</div>

			<div className="border-t bg-muted/20 px-5 py-3">
				<p className="text-[11px] text-muted-foreground">
					Gunakan tombol Tinjau untuk melihat detail pengajuan dan menentukan
					keputusan akhir.
				</p>
			</div>
		</div>
	);
}

function BalanceText({
	remaining,
	after,
}: {
	remaining: number | null;
	after: number | null;
}) {
	if (remaining === null || after === null) {
		return <span className="text-muted-foreground">Belum ada saldo</span>;
	}

	return (
		<span className={after < 0 ? "font-medium text-destructive" : ""}>
			{remaining} → {after}
		</span>
	);
}

// ───────────── Tabel riwayat ─────────────

function HistoryTable({ rows }: { rows: ApprovalHistoryItem[] }) {
	return (
		<div className="overflow-hidden rounded-2xl border bg-card shadow-sm">
			<div className="overflow-x-auto">
				<Table>
					<TableHeader>
						<TableRow className="bg-muted/40 hover:bg-muted/40">
							<TableHead className="h-12 pl-5">Diputuskan</TableHead>
							<TableHead>Karyawan</TableHead>
							<TableHead>Jenis cuti</TableHead>
							<TableHead>Tanggal</TableHead>
							<TableHead>Hari</TableHead>
							<TableHead>Keputusan</TableHead>
							<TableHead>Status saat ini</TableHead>
							<TableHead className="pr-5">Catatan</TableHead>
						</TableRow>
					</TableHeader>

					<TableBody>
						{rows.length === 0 && (
							<TableRow>
								<TableCell colSpan={8} className="h-40 text-center">
									<div className="flex flex-col items-center gap-2">
										<div className="flex size-11 items-center justify-center rounded-xl bg-muted text-muted-foreground">
											<svg
												viewBox="0 0 24 24"
												fill="none"
												stroke="currentColor"
												strokeWidth="1.8"
												strokeLinecap="round"
												strokeLinejoin="round"
												className="size-5"
												aria-hidden="true"
											>
												<path d="M8 6h13M8 12h13M8 18h13M3 6h.01M3 12h.01M3 18h.01" />
											</svg>
										</div>
										<p className="font-medium">Belum ada riwayat</p>
										<p className="text-xs text-muted-foreground">
											Belum ada keputusan HR untuk ditampilkan.
										</p>
									</div>
								</TableCell>
							</TableRow>
						)}

						{rows.map((r) => (
							<TableRow key={r.id} className="transition-colors">
								<TableCell className="whitespace-nowrap py-4 pl-5">
									<p className="text-xs font-medium tabular-nums">
										{formatDateTime(r.decided_at)}
									</p>
									<p className="mt-1 text-[11px] text-muted-foreground">
										{r.approver_name}
									</p>
								</TableCell>

								<TableCell>
									<p className="whitespace-nowrap font-semibold">{r.name}</p>
									<p className="mt-0.5 text-xs text-muted-foreground">
										{r.department}
									</p>
								</TableCell>

								<TableCell className="whitespace-nowrap text-sm">
									{r.leave_type}
								</TableCell>

								<TableCell className="whitespace-nowrap text-xs tabular-nums">
									{formatDate(r.start_date)} – {formatDate(r.end_date)}
								</TableCell>

								<TableCell>
									<span className="inline-flex size-8 items-center justify-center rounded-lg bg-muted text-sm font-semibold tabular-nums">
										{r.total_days}
									</span>
								</TableCell>

								<TableCell>
									<Pill className={decisionClass[r.decision]}>
										{decisionLabel[r.decision]}
									</Pill>
								</TableCell>

								<TableCell>
									<Pill className={statusClass[r.request_status]}>
										{statusLabel[r.request_status]}
									</Pill>
								</TableCell>

								<TableCell className="max-w-56 pr-5">
									{r.note ? (
										<p className="truncate text-xs" title={r.note}>
											{r.note}
										</p>
									) : (
										<span className="text-muted-foreground">–</span>
									)}
								</TableCell>
							</TableRow>
						))}
					</TableBody>
				</Table>
			</div>
		</div>
	);
}

function Pill({
	className,
	children,
}: {
	className: string;
	children: React.ReactNode;
}) {
	return (
		<span
			className={`inline-flex whitespace-nowrap rounded-full px-2.5 py-1 text-xs font-medium ${className}`}
		>
			{children}
		</span>
	);
}

// ───────────── Dialog tinjau + form keputusan ─────────────

const options = [
	{ value: "APPROVED", label: "Setujui", hint: "Saldo cuti dikurangi" },
	{ value: "REVISION", label: "Minta revisi", hint: "Dikembalikan ke staff" },
	{ value: "REJECTED", label: "Tolak", hint: "Keputusan final" },
] as const;

const submitLabel = {
	APPROVED: "Setujui pengajuan",
	REVISION: "Kirim permintaan revisi",
	REJECTED: "Tolak pengajuan",
} as const;

function ReviewPanel({
	row,
	onDone,
}: {
	row: PendingApproval;
	onDone: () => void;
}) {
	const decide = useDecideApproval();

	const form = useForm({
		defaultValues: {
			leave_request_id: row.id,
			decision: "APPROVED",
			note: "",
		} as HrDecisionInput,
		validators: { onSubmit: HrDecisionSchema },
		onSubmit: ({ value }) => {
			decide.mutate(value, { onSuccess: onDone });
		},
	});

	const insufficient = row.remaining_after !== null && row.remaining_after < 0;
	const noBalance = row.remaining === null;

	return (
		<>
			<DialogHeader className="border-b pb-4">
				<div className="mb-2 flex items-center gap-2">
					<span className="rounded-full bg-primary/10 px-2.5 py-1 text-[10px] font-semibold uppercase tracking-wider text-primary">
						Review pengajuan
					</span>
				</div>
				<DialogTitle className="font-heading text-xl font-bold">
					{row.name}
				</DialogTitle>
				<DialogDescription>
					{row.department} · {row.leave_type}
				</DialogDescription>
			</DialogHeader>

			<div className="flex flex-col gap-5">
				{/* Request information */}
				<section className="space-y-3">
					<h3 className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
						Informasi pengajuan
					</h3>

					<dl className="grid grid-cols-2 gap-3">
						<div className="rounded-xl border bg-muted/20 p-3">
							<dt className="text-xs text-muted-foreground">Tanggal cuti</dt>
							<dd className="mt-1 text-sm font-semibold">
								{formatDate(row.start_date)} – {formatDate(row.end_date)}
							</dd>
						</div>

						<div className="rounded-xl border bg-muted/20 p-3">
							<dt className="text-xs text-muted-foreground">Durasi</dt>
							<dd className="mt-1 text-sm font-semibold">
								{row.total_days} hari
							</dd>
						</div>

						<div className="rounded-xl border bg-muted/20 p-3">
							<dt className="text-xs text-muted-foreground">
								Sisa saldo (sebelum → sesudah)
							</dt>
							<dd className="mt-1 text-sm font-semibold">
								<BalanceText
									remaining={row.remaining}
									after={row.remaining_after}
								/>
							</dd>
						</div>

						<div className="rounded-xl border bg-muted/20 p-3">
							<dt className="text-xs text-muted-foreground">Menunggu</dt>
							<dd className="mt-1 text-sm font-semibold">
								{row.waiting_days === 0
									? "Hari ini"
									: `${row.waiting_days} hari`}
							</dd>
						</div>

						<div className="col-span-2 rounded-xl border bg-muted/20 p-3">
							<dt className="text-xs text-muted-foreground">
								Alasan pengajuan
							</dt>
							<dd className="mt-1 whitespace-pre-wrap text-sm leading-relaxed">
								{row.reason}
							</dd>
						</div>
					</dl>
				</section>

				{/* Balance warning */}
				{(insufficient || noBalance) && (
					<div className="flex gap-3 rounded-xl border border-destructive/20 bg-destructive/5 p-4">
						<div className="mt-0.5 size-2 shrink-0 rounded-full bg-destructive" />
						<div>
							<p className="text-sm font-semibold text-destructive">
								Perhatian: Saldo cuti
							</p>
							<p className="mt-1 text-xs leading-relaxed text-destructive/90">
								{noBalance
									? "Saldo cuti untuk jenis dan tahun ini belum tersedia. Persetujuan akan ditolak sistem sampai saldo dibuat."
									: "Saldo cuti tidak cukup. Persetujuan akan ditolak sistem."}
							</p>
						</div>
					</div>
				)}

				{/* Overlaps */}
				{row.overlaps.length > 0 && (
					<section className="flex flex-col gap-2">
						<div>
							<h3 className="text-sm font-semibold">Bentrok jadwal cuti</h3>
							<p className="mt-0.5 text-xs text-muted-foreground">
								Karyawan lain di department yang sama.
							</p>
						</div>

						<ul className="flex flex-col divide-y rounded-xl border">
							{row.overlaps.map((o) => (
								<li
									key={`${o.name}-${o.start_date.toISOString()}`}
									className="flex flex-col justify-between gap-1 p-3 text-sm sm:flex-row sm:items-center"
								>
									<span className="font-medium">{o.name}</span>
									<span className="text-xs text-muted-foreground">
										{formatDate(o.start_date)} – {formatDate(o.end_date)}
									</span>
								</li>
							))}
						</ul>
					</section>
				)}

				{/* Approval history */}
				{row.approvals.length > 0 && (
					<section className="flex flex-col gap-2">
						<div>
							<h3 className="text-sm font-semibold">Riwayat persetujuan</h3>
							<p className="mt-0.5 text-xs text-muted-foreground">
								Keputusan dari tahapan approval sebelumnya.
							</p>
						</div>

						<ul className="flex flex-col gap-3 rounded-xl border p-3 sm:p-4">
							{row.approvals.map((a) => (
								<li key={a.id} className="flex flex-col gap-1.5">
									<div className="flex flex-wrap items-center gap-2">
										<Pill className={decisionClass[a.decision]}>
											{levelLabel[a.level]}: {decisionLabel[a.decision]}
										</Pill>
										<span className="text-[11px] text-muted-foreground">
											{a.approver_name} · {formatDateTime(a.created_at)}
										</span>
									</div>
									{a.note && (
										<p className="whitespace-pre-wrap text-xs leading-relaxed text-muted-foreground">
											{a.note}
										</p>
									)}
								</li>
							))}
						</ul>
					</section>
				)}

				{/* Decision form */}
				<form
					className="flex flex-col gap-4 border-t pt-5"
					onSubmit={(e) => {
						e.preventDefault();
						e.stopPropagation();
						form.handleSubmit();
					}}
				>
					<div className="space-y-3">
						<div>
							<h3 className="text-sm font-semibold">Keputusan HR</h3>
							<p className="mt-0.5 text-xs text-muted-foreground">
								Tentukan tindakan untuk pengajuan ini.
							</p>
						</div>

						<form.Field name="decision">
							{(field) => (
								<fieldset className="grid gap-2 sm:grid-cols-3">
									<legend className="sr-only">Keputusan</legend>

									{options.map((o) => (
										<label
											key={o.value}
											className="flex cursor-pointer flex-col gap-2 rounded-xl border p-3 transition-colors hover:bg-muted/40 has-checked:border-primary has-checked:bg-primary/5 has-checked:ring-1 has-checked:ring-primary/30"
										>
											<span className="flex items-center gap-2 text-sm font-semibold">
												<input
													type="radio"
													name={field.name}
													value={o.value}
													checked={field.state.value === o.value}
													onChange={() => field.handleChange(o.value)}
													className="size-4 accent-primary"
												/>
												{o.label}
											</span>

											<span className="pl-6 text-[11px] leading-relaxed text-muted-foreground">
												{o.hint}
											</span>
										</label>
									))}
								</fieldset>
							)}
						</form.Field>
					</div>

					<form.Field name="note">
						{(field) => (
							<div className="flex flex-col gap-2">
								<label htmlFor={field.name} className="text-sm font-semibold">
									Catatan{" "}
									<span className="font-normal text-muted-foreground">
										(wajib jika menolak atau meminta revisi)
									</span>
								</label>

								<Textarea
									id={field.name}
									rows={3}
									className="min-h-24 resize-y rounded-xl"
									placeholder="Tuliskan catatan atau alasan keputusan..."
									value={field.state.value ?? ""}
									onBlur={field.handleBlur}
									onChange={(e) => field.handleChange(e.target.value)}
								/>

								{field.state.meta.errors.length > 0 && (
									<p className="text-xs text-destructive">
										{field.state.meta.errors.map(errMsg).join(", ")}
									</p>
								)}
							</div>
						)}
					</form.Field>

					{decide.isError && (
						<div className="rounded-lg bg-destructive/5 p-3 text-sm text-destructive">
							{decide.error.message}
						</div>
					)}

					<div className="flex flex-col-reverse gap-2 border-t pt-4 sm:flex-row sm:justify-end">
						<Button
							type="button"
							variant="outline"
							className="rounded-xl"
							onClick={onDone}
						>
							Batal
						</Button>

						<form.Subscribe selector={(s) => s.values.decision}>
							{(decision) => (
								<Button
									type="submit"
									className="rounded-xl"
									variant={decision === "REJECTED" ? "destructive" : "default"}
									disabled={decide.isPending}
								>
									{decide.isPending ? "Menyimpan..." : submitLabel[decision]}
								</Button>
							)}
						</form.Subscribe>
					</div>
				</form>
			</div>
		</>
	);
}
