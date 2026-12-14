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
	"h-9 rounded-md border border-input bg-transparent px-3 text-sm shadow-xs outline-none focus-visible:ring-[3px] focus-visible:ring-ring/50 dark:bg-input/30";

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
		<div className="flex flex-col gap-6 p-4">
			<div className="flex flex-wrap items-end justify-between gap-3">
				<div>
					<h1 className="font-semibold text-xl">Persetujuan Cuti</h1>
					<p className="text-muted-foreground text-sm">
						Keputusan final pengajuan cuti yang sudah disetujui manager.
					</p>
				</div>

				<div className="flex flex-wrap items-center gap-2">
					<Button
						size="sm"
						variant={tab === "pending" ? "default" : "outline"}
						onClick={() => setSearch({ tab: "pending" })}
					>
						Menunggu keputusan
						{pending.data ? ` (${pending.data.length})` : ""}
					</Button>
					<Button
						size="sm"
						variant={tab === "history" ? "default" : "outline"}
						onClick={() => setSearch({ tab: "history" })}
					>
						Riwayat
					</Button>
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

			{active.isPending && (
				<p className="text-muted-foreground text-sm">Memuat...</p>
			)}
			{active.isError && (
				<p className="text-destructive text-sm">{active.error.message}</p>
			)}

			{tab === "pending" && pending.data && (
				<div className={pending.isPlaceholderData ? "opacity-60" : ""}>
					<PendingTable rows={pending.data} onReview={setSelectedId} />
				</div>
			)}
			{tab === "history" && history.data && (
				<div className={history.isPlaceholderData ? "opacity-60" : ""}>
					<HistoryTable rows={history.data} />
				</div>
			)}

			<Dialog
				open={!!selected}
				onOpenChange={(open) => !open && setSelectedId(null)}
			>
				<DialogContent className="max-h-[90vh] overflow-y-auto sm:max-w-2xl">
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
		<div className="overflow-x-auto rounded-lg border">
			<Table>
				<TableHeader>
					<TableRow>
						<TableHead>Karyawan</TableHead>
						<TableHead>Jenis cuti</TableHead>
						<TableHead>Tanggal</TableHead>
						<TableHead>Hari</TableHead>
						<TableHead>Sisa saldo</TableHead>
						<TableHead>Bentrok</TableHead>
						<TableHead>Menunggu</TableHead>
						<TableHead />
					</TableRow>
				</TableHeader>
				<TableBody>
					{rows.length === 0 && (
						<TableRow>
							<TableCell
								colSpan={8}
								className="text-center text-muted-foreground"
							>
								Tidak ada pengajuan yang menunggu keputusan.
							</TableCell>
						</TableRow>
					)}
					{rows.map((r) => (
						<TableRow key={r.id}>
							<TableCell>
								<p className="font-medium">{r.name}</p>
								<p className="text-muted-foreground text-xs">{r.department}</p>
							</TableCell>
							<TableCell>{r.leave_type}</TableCell>
							<TableCell className="whitespace-nowrap">
								{formatDate(r.start_date)} – {formatDate(r.end_date)}
							</TableCell>
							<TableCell>{r.total_days}</TableCell>
							<TableCell className="whitespace-nowrap">
								<BalanceText
									remaining={r.remaining}
									after={r.remaining_after}
								/>
							</TableCell>
							<TableCell className="whitespace-nowrap">
								{r.overlaps.length > 0 ? (
									<span className="text-amber-700 dark:text-amber-400">
										{r.overlaps.length} orang
									</span>
								) : (
									<span className="text-muted-foreground">–</span>
								)}
							</TableCell>
							<TableCell className="whitespace-nowrap">
								{r.waiting_days === 0 ? "Hari ini" : `${r.waiting_days} hari`}
							</TableCell>
							<TableCell className="text-right">
								<Button
									size="sm"
									variant="outline"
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
		<div className="overflow-x-auto rounded-lg border">
			<Table>
				<TableHeader>
					<TableRow>
						<TableHead>Diputuskan</TableHead>
						<TableHead>Karyawan</TableHead>
						<TableHead>Jenis cuti</TableHead>
						<TableHead>Tanggal</TableHead>
						<TableHead>Hari</TableHead>
						<TableHead>Keputusan</TableHead>
						<TableHead>Status saat ini</TableHead>
						<TableHead>Catatan</TableHead>
					</TableRow>
				</TableHeader>
				<TableBody>
					{rows.length === 0 && (
						<TableRow>
							<TableCell
								colSpan={8}
								className="text-center text-muted-foreground"
							>
								Belum ada keputusan HR.
							</TableCell>
						</TableRow>
					)}
					{rows.map((r) => (
						<TableRow key={r.id}>
							<TableCell className="whitespace-nowrap">
								{formatDateTime(r.decided_at)}
								<p className="text-muted-foreground text-xs">
									{r.approver_name}
								</p>
							</TableCell>
							<TableCell>
								<p className="font-medium">{r.name}</p>
								<p className="text-muted-foreground text-xs">{r.department}</p>
							</TableCell>
							<TableCell>{r.leave_type}</TableCell>
							<TableCell className="whitespace-nowrap">
								{formatDate(r.start_date)} – {formatDate(r.end_date)}
							</TableCell>
							<TableCell>{r.total_days}</TableCell>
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
							<TableCell className="max-w-56">
								{r.note ? (
									<p className="truncate" title={r.note}>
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
			className={`whitespace-nowrap rounded-full px-2 py-0.5 text-xs ${className}`}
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
			<DialogHeader>
				<DialogTitle>{row.name}</DialogTitle>
				<DialogDescription>
					{row.department} · {row.leave_type}
				</DialogDescription>
			</DialogHeader>

			<dl className="grid grid-cols-2 gap-x-4 gap-y-3 text-sm">
				<div>
					<dt className="text-muted-foreground">Tanggal</dt>
					<dd>
						{formatDate(row.start_date)} – {formatDate(row.end_date)}
					</dd>
				</div>
				<div>
					<dt className="text-muted-foreground">Lama</dt>
					<dd>{row.total_days} hari</dd>
				</div>
				<div>
					<dt className="text-muted-foreground">
						Sisa saldo (sebelum → sesudah)
					</dt>
					<dd>
						<BalanceText
							remaining={row.remaining}
							after={row.remaining_after}
						/>
					</dd>
				</div>
				<div>
					<dt className="text-muted-foreground">Menunggu</dt>
					<dd>
						{row.waiting_days === 0 ? "Hari ini" : `${row.waiting_days} hari`}
					</dd>
				</div>
				<div className="col-span-2">
					<dt className="text-muted-foreground">Alasan</dt>
					<dd className="whitespace-pre-wrap">{row.reason}</dd>
				</div>
			</dl>

			{(insufficient || noBalance) && (
				<p className="rounded-md bg-destructive/10 p-3 text-destructive text-sm">
					{noBalance
						? "Saldo cuti untuk jenis dan tahun ini belum tersedia. Persetujuan akan ditolak sistem sampai saldo dibuat."
						: "Saldo cuti tidak cukup. Persetujuan akan ditolak sistem."}
				</p>
			)}

			{row.overlaps.length > 0 && (
				<div className="flex flex-col gap-1.5">
					<h3 className="font-medium text-sm">
						Bentrok dengan cuti lain di department ini
					</h3>
					<ul className="flex flex-col gap-1 rounded-md border p-3 text-sm">
						{row.overlaps.map((o) => (
							<li
								key={`${o.name}-${o.start_date.toISOString()}`}
								className="flex justify-between gap-2"
							>
								<span>{o.name}</span>
								<span className="text-muted-foreground">
									{formatDate(o.start_date)} – {formatDate(o.end_date)}
								</span>
							</li>
						))}
					</ul>
				</div>
			)}

			{row.approvals.length > 0 && (
				<div className="flex flex-col gap-1.5">
					<h3 className="font-medium text-sm">Riwayat keputusan</h3>
					<ul className="flex flex-col gap-2 rounded-md border p-3 text-sm">
						{row.approvals.map((a) => (
							<li key={a.id} className="flex flex-col gap-0.5">
								<div className="flex flex-wrap items-center gap-2">
									<Pill className={decisionClass[a.decision]}>
										{levelLabel[a.level]}: {decisionLabel[a.decision]}
									</Pill>
									<span className="text-muted-foreground text-xs">
										{a.approver_name} · {formatDateTime(a.created_at)}
									</span>
								</div>
								{a.note && <p className="whitespace-pre-wrap">{a.note}</p>}
							</li>
						))}
					</ul>
				</div>
			)}

			<form
				className="flex flex-col gap-4"
				onSubmit={(e) => {
					e.preventDefault();
					e.stopPropagation();
					form.handleSubmit();
				}}
			>
				<form.Field name="decision">
					{(field) => (
						<fieldset className="grid gap-2 sm:grid-cols-3">
							<legend className="sr-only">Keputusan</legend>
							{options.map((o) => (
								<label
									key={o.value}
									className="flex cursor-pointer flex-col gap-0.5 rounded-md border p-3 text-sm has-checked:border-primary has-checked:bg-accent"
								>
									<span className="flex items-center gap-2 font-medium">
										<input
											type="radio"
											name={field.name}
											value={o.value}
											checked={field.state.value === o.value}
											onChange={() => field.handleChange(o.value)}
										/>
										{o.label}
									</span>
									<span className="text-muted-foreground text-xs">
										{o.hint}
									</span>
								</label>
							))}
						</fieldset>
					)}
				</form.Field>

				<form.Field name="note">
					{(field) => (
						<div className="flex flex-col gap-1.5">
							<label htmlFor={field.name} className="font-medium text-sm">
								Catatan{" "}
								<span className="font-normal text-muted-foreground">
									(wajib jika menolak atau meminta revisi)
								</span>
							</label>
							<Textarea
								id={field.name}
								rows={3}
								value={field.state.value ?? ""}
								onBlur={field.handleBlur}
								onChange={(e) => field.handleChange(e.target.value)}
							/>
							{field.state.meta.errors.length > 0 && (
								<p className="text-destructive text-xs">
									{field.state.meta.errors.map(errMsg).join(", ")}
								</p>
							)}
						</div>
					)}
				</form.Field>

				{decide.isError && (
					<p className="text-destructive text-sm">{decide.error.message}</p>
				)}

				<div className="flex justify-end gap-2">
					<Button type="button" variant="outline" onClick={onDone}>
						Batal
					</Button>
					<form.Subscribe selector={(s) => s.values.decision}>
						{(decision) => (
							<Button
								type="submit"
								variant={decision === "REJECTED" ? "destructive" : "default"}
								disabled={decide.isPending}
							>
								{decide.isPending ? "Menyimpan..." : submitLabel[decision]}
							</Button>
						)}
					</form.Subscribe>
				</div>
			</form>
		</>
	);
}
