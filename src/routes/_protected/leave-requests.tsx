import { useQuery } from "@tanstack/react-query";
import { createFileRoute, redirect, useNavigate } from "@tanstack/react-router";
import { Eye } from "lucide-react";
import { useEffect, useState } from "react";
import { LeaveRequestDetailDialog } from "#/components/common/leave-request-detail-dialog";
import { LeaveStatusBadge } from "#/components/common/leave-status-badge";
import { Button } from "#/components/ui/button";
import { Input } from "#/components/ui/input";
import {
	Table,
	TableBody,
	TableCell,
	TableHead,
	TableHeader,
	TableRow,
} from "#/components/ui/table";
import type { Role } from "#/generated/prisma/client";
import { departmentsQueryOptions } from "#/hooks/queries/query.department";
import { leaveRequestsQueryOptions } from "#/hooks/queries/query.leave-request";
import { leaveTypeOptionsQueryOptions } from "#/hooks/queries/query.leave-type";
import { formatDate, formatDateTime } from "#/lib/format";
import {
	LEAVE_REQUEST_PAGE_SIZE,
	LEAVE_STATUS_LABEL,
	LEAVE_STATUSES,
	type LeaveRequestFilter,
	LeaveRequestFilterSchema,
} from "#/schemas/schema.leave-request";

const VIEWER_ROLES: Role[] = ["ADMIN", "HR", "MANAGER"];

export const Route = createFileRoute("/_protected/leave-requests")({
	// param URL tidak valid = filter di-reset, bukan error
	validateSearch: (search): LeaveRequestFilter =>
		LeaveRequestFilterSchema.catch({}).parse(search),
	beforeLoad: ({ context }) => {
		if (!VIEWER_ROLES.includes(context.user.role))
			throw redirect({ to: "/dashboard" });
	},
	component: LeaveRequestsPage,
});

const selectClass =
	"h-9 rounded-md border border-input bg-transparent px-3 text-sm shadow-xs outline-none focus-visible:ring-[3px] focus-visible:ring-ring/50 dark:bg-input/30";

function LeaveRequestsPage() {
	const { user } = Route.useRouteContext();

	const search = Route.useSearch();
	const navigate = useNavigate({ from: Route.fullPath });
	const isHr = user.role === "HR";
	const isManager = user.role === "MANAGER";
	const goApprovals = () =>
		navigate({ to: "/approvals", search: { tab: "pending" } });

	const { data, isPending, isError, error, isPlaceholderData } = useQuery(
		leaveRequestsQueryOptions(search),
	);

	const departments = useQuery({
		...departmentsQueryOptions(),
		enabled: !isManager, // fungsi ini ADMIN-only; manager tidak butuh
	});
	const leaveTypes = useQuery(leaveTypeOptionsQueryOptions());

	const [detailId, setDetailId] = useState<string | null>(null);
	const [q, setQ] = useState(search.q ?? "");

	// mengubah filter selalu mengembalikan ke halaman 1
	const setFilter = (patch: Partial<LeaveRequestFilter>) =>
		navigate({
			search: (prev) => ({ ...prev, ...patch, page: patch.page }),
			replace: true,
		});

	// pencarian nama: tunggu user berhenti mengetik
	// biome-ignore lint/correctness/useExhaustiveDependencies: hanya bereaksi pada input q
	useEffect(() => {
		const t = setTimeout(() => {
			if ((search.q ?? "") !== q.trim())
				setFilter({ q: q.trim() || undefined });
		}, 400);
		return () => clearTimeout(t);
	}, [q]);

	const reset = () => {
		setQ("");
		navigate({ search: {}, replace: true });
	};

	const counts = data?.status_counts;
	const pendingHr = counts?.PENDING_HR ?? 0;
	const totalAll = counts
		? Object.values(counts).reduce((a, b) => a + b, 0)
		: 0;
	const hasFilter = Object.keys(search).length > 0;

	const from =
		data && data.total > 0 ? (data.page - 1) * LEAVE_REQUEST_PAGE_SIZE + 1 : 0;
	const to = data
		? Math.min(data.page * LEAVE_REQUEST_PAGE_SIZE, data.total)
		: 0;
	const pageCount = data
		? Math.max(1, Math.ceil(data.total / LEAVE_REQUEST_PAGE_SIZE))
		: 1;

	return (
		<div className="flex flex-col gap-4 p-4">
			<div>
				<h1 className="font-semibold text-xl">Data Cuti</h1>
				<p className="text-muted-foreground text-sm">
					{isManager
						? "Pengajuan cuti karyawan di department Anda beserta statusnya. Hanya untuk dilihat; peninjauan dilakukan di menu Review Pengajuan."
						: isHr
							? "Pantau seluruh pengajuan cuti dan riwayat keputusannya. Keputusan final untuk pengajuan yang sudah disetujui manager dilakukan di halaman Persetujuan."
							: "Pantau seluruh pengajuan cuti dan riwayat keputusannya. Persetujuan dilakukan oleh manager dan HR."}
				</p>
			</div>

			{isHr && pendingHr > 0 && (
				<div className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-amber-300 bg-amber-50 p-3 text-sm dark:border-amber-900 dark:bg-amber-950/40">
					<span>{pendingHr} pengajuan menunggu keputusan HR.</span>
					<Button size="sm" onClick={goApprovals}>
						Buka Persetujuan
					</Button>
				</div>
			)}

			{/* Ringkasan status */}
			<div className="flex flex-wrap gap-2">
				<Button
					size="sm"
					variant={search.status ? "outline" : "default"}
					onClick={() => setFilter({ status: undefined })}
				>
					Semua{counts && ` (${totalAll})`}
				</Button>
				{LEAVE_STATUSES.map((s) => (
					<Button
						key={s}
						size="sm"
						variant={search.status === s ? "default" : "outline"}
						onClick={() => setFilter({ status: s })}
					>
						{LEAVE_STATUS_LABEL[s]}
						{counts && ` (${counts[s]})`}
					</Button>
				))}
			</div>

			{/* Filter */}
			<div className="flex flex-wrap items-center gap-2">
				<Input
					className="w-56"
					placeholder="Cari nama karyawan..."
					value={q}
					onChange={(e) => setQ(e.target.value)}
				/>
				{!isManager && (
					<select
						className={selectClass}
						value={search.department_id ?? ""}
						onChange={(e) =>
							setFilter({ department_id: e.target.value || undefined })
						}
					>
						<option value="">Semua department</option>
						{departments.data?.map((d) => (
							<option key={d.id} value={d.id}>
								{d.name}
							</option>
						))}
					</select>
				)}
				<select
					className={selectClass}
					value={search.leave_type_id ?? ""}
					onChange={(e) =>
						setFilter({ leave_type_id: e.target.value || undefined })
					}
				>
					<option value="">Semua jenis cuti</option>
					{leaveTypes.data?.map((t) => (
						<option key={t.id} value={t.id}>
							{t.name}
						</option>
					))}
				</select>
				<Input
					type="date"
					className="w-40"
					aria-label="Periode dari"
					value={search.date_from ?? ""}
					onChange={(e) =>
						setFilter({ date_from: e.target.value || undefined })
					}
				/>
				<span className="text-muted-foreground text-sm">s/d</span>
				<Input
					type="date"
					className="w-40"
					aria-label="Periode sampai"
					value={search.date_to ?? ""}
					onChange={(e) => setFilter({ date_to: e.target.value || undefined })}
				/>
				{hasFilter && (
					<Button variant="ghost" size="sm" onClick={reset}>
						Reset
					</Button>
				)}
			</div>

			{/* Tabel */}
			<div
				className={`rounded-lg border ${isPlaceholderData ? "opacity-60" : ""}`}
			>
				<Table>
					<TableHeader>
						<TableRow>
							<TableHead>Pemohon</TableHead>
							<TableHead>Department</TableHead>
							<TableHead>Jenis Cuti</TableHead>
							<TableHead>Periode</TableHead>
							<TableHead>Hari</TableHead>
							<TableHead>Status</TableHead>
							<TableHead>Diajukan</TableHead>
							<TableHead className="text-right">Detail</TableHead>
						</TableRow>
					</TableHeader>
					<TableBody>
						{isPending && (
							<TableRow>
								<TableCell
									colSpan={8}
									className="text-center text-muted-foreground"
								>
									Memuat data...
								</TableCell>
							</TableRow>
						)}
						{isError && (
							<TableRow>
								<TableCell colSpan={8} className="text-center text-destructive">
									{error.message}
								</TableCell>
							</TableRow>
						)}
						{data?.rows.length === 0 && (
							<TableRow>
								<TableCell
									colSpan={8}
									className="text-center text-muted-foreground"
								>
									Tidak ada pengajuan cuti{hasFilter ? " untuk filter ini" : ""}
									.
								</TableCell>
							</TableRow>
						)}
						{data?.rows.map((r) => (
							<TableRow key={r.id}>
								<TableCell className="font-medium">
									{r.employee_name}
									{r.is_mine && (
										<span className="ml-2 text-muted-foreground text-xs">
											(Anda)
										</span>
									)}
								</TableCell>
								<TableCell>{r.department}</TableCell>
								<TableCell>{r.leave_type}</TableCell>
								<TableCell className="whitespace-nowrap">
									{formatDate(r.start_date)} – {formatDate(r.end_date)}
								</TableCell>
								<TableCell>{r.total_days}</TableCell>
								<TableCell>
									<LeaveStatusBadge status={r.status} />
								</TableCell>
								<TableCell className="whitespace-nowrap text-muted-foreground">
									{formatDateTime(r.created_at)}
								</TableCell>
								<TableCell className="text-right">
									{isHr && r.status === "PENDING_HR" && (
										<Button
											size="sm"
											variant="outline"
											className="mr-1"
											onClick={goApprovals}
										>
											Putuskan
										</Button>
									)}
									<Button
										size="icon"
										variant="ghost"
										aria-label={`Lihat detail pengajuan ${r.employee_name}`}
										onClick={() => setDetailId(r.id)}
									>
										<Eye />
									</Button>
								</TableCell>
							</TableRow>
						))}
					</TableBody>
				</Table>
			</div>

			{/* Pagination */}
			{data && data.total > 0 && (
				<div className="flex items-center justify-between text-sm">
					<span className="text-muted-foreground">
						Menampilkan {from}–{to} dari {data.total}
					</span>
					<div className="flex items-center gap-2">
						<Button
							size="sm"
							variant="outline"
							disabled={data.page <= 1}
							onClick={() => setFilter({ ...search, page: data.page - 1 })}
						>
							Sebelumnya
						</Button>
						<span>
							Hal. {data.page} / {pageCount}
						</span>
						<Button
							size="sm"
							variant="outline"
							disabled={data.page >= pageCount}
							onClick={() => setFilter({ ...search, page: data.page + 1 })}
						>
							Berikutnya
						</Button>
					</div>
				</div>
			)}

			<LeaveRequestDetailDialog
				id={detailId}
				onClose={() => setDetailId(null)}
			/>
		</div>
	);
}
