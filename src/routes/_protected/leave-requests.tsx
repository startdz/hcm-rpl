import { useQuery } from "@tanstack/react-query";
import { createFileRoute, redirect, useNavigate } from "@tanstack/react-router";
import {
	ArrowRight,
	CalendarDays,
	ChevronLeft,
	ChevronRight,
	ClipboardList,
	Eye,
	FilterX,
	Search,
	SlidersHorizontal,
} from "lucide-react";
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
	validateSearch: (search): LeaveRequestFilter =>
		LeaveRequestFilterSchema.catch({}).parse(search),
	beforeLoad: ({ context }) => {
		if (!VIEWER_ROLES.includes(context.user.role))
			throw redirect({ to: "/dashboard" });
	},
	component: LeaveRequestsPage,
});

const selectClass =
	"h-9 w-full rounded-lg border border-input bg-background px-3 text-sm shadow-xs outline-none transition-colors focus-visible:border-ring focus-visible:ring-[3px] focus-visible:ring-ring/50 sm:w-auto dark:bg-input/30";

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
		enabled: !isManager,
	});

	const leaveTypes = useQuery(leaveTypeOptionsQueryOptions());

	const [detailId, setDetailId] = useState<string | null>(null);
	const [q, setQ] = useState(search.q ?? "");

	// Mengubah filter selalu mengembalikan ke halaman 1.
	const setFilter = (patch: Partial<LeaveRequestFilter>) =>
		navigate({
			search: (prev) => ({ ...prev, ...patch, page: patch.page }),
			replace: true,
		});

	// Pencarian nama: tunggu user berhenti mengetik.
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
		<div className="flex flex-col gap-6 p-4 sm:p-6">
			{/* Page header */}
			<div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
				<div className="space-y-1.5">
					<div className="flex items-center gap-2 text-muted-foreground text-xs font-medium">
						<ClipboardList className="size-3.5" />
						<span>Manajemen Karyawan</span>
						<span className="text-border">/</span>
						<span>Data Cuti</span>
					</div>

					<h1 className="font-semibold text-2xl tracking-tight">Data Cuti</h1>

					<p className="max-w-2xl text-muted-foreground text-sm leading-relaxed">
						{isManager
							? "Pengajuan cuti karyawan di department Anda beserta statusnya. Hanya untuk dilihat; peninjauan dilakukan di menu Review Pengajuan."
							: isHr
								? "Pantau seluruh pengajuan cuti dan riwayat keputusannya. Keputusan final untuk pengajuan yang sudah disetujui manager dilakukan di halaman Persetujuan."
								: "Pantau seluruh pengajuan cuti dan riwayat keputusannya. Persetujuan dilakukan oleh manager dan HR."}
					</p>
				</div>

				<div className="flex shrink-0 items-center gap-2 rounded-lg border bg-card px-3 py-2 text-muted-foreground text-xs">
					<CalendarDays className="size-4" />
					<span>Daftar pengajuan cuti</span>
				</div>
			</div>

			{/* HR pending notification */}
			{isHr && pendingHr > 0 && (
				<div className="flex flex-col gap-3 rounded-xl border border-amber-300/70 bg-amber-50/70 p-4 sm:flex-row sm:items-center sm:justify-between dark:border-amber-900/70 dark:bg-amber-950/20">
					<div className="flex items-start gap-3">
						<div className="flex size-9 shrink-0 items-center justify-center rounded-lg bg-amber-100 text-amber-700 dark:bg-amber-900/40 dark:text-amber-400">
							<ClipboardList className="size-4" />
						</div>

						<div className="space-y-0.5">
							<p className="font-medium text-sm">Menunggu keputusan HR</p>
							<p className="text-muted-foreground text-xs leading-relaxed">
								Ada{" "}
								<span className="font-semibold text-foreground">
									{pendingHr} pengajuan
								</span>{" "}
								yang membutuhkan keputusan Anda.
							</p>
						</div>
					</div>

					<Button size="sm" onClick={goApprovals} className="w-full sm:w-auto">
						Buka Persetujuan
						<ArrowRight className="ml-1 size-3.5" />
					</Button>
				</div>
			)}

			{/* Status summary */}
			<section className="space-y-3">
				<div className="flex items-center justify-between gap-2">
					<div>
						<h2 className="font-medium text-sm">Ringkasan Status</h2>
						<p className="text-muted-foreground text-xs">
							Filter pengajuan berdasarkan status
						</p>
					</div>

					{counts && (
						<span className="text-muted-foreground text-xs tabular-nums">
							{totalAll} pengajuan
						</span>
					)}
				</div>

				<div className="flex flex-wrap gap-2">
					<Button
						size="sm"
						variant={search.status ? "outline" : "default"}
						className="rounded-lg"
						onClick={() => setFilter({ status: undefined })}
					>
						Semua
						{counts && (
							<span className="ml-1 tabular-nums opacity-80">{totalAll}</span>
						)}
					</Button>

					{LEAVE_STATUSES.map((s) => (
						<Button
							key={s}
							size="sm"
							variant={search.status === s ? "default" : "outline"}
							className="rounded-lg"
							onClick={() => setFilter({ status: s })}
						>
							{LEAVE_STATUS_LABEL[s]}
							{counts && (
								<span className="ml-1 tabular-nums opacity-80">
									{counts[s]}
								</span>
							)}
						</Button>
					))}
				</div>
			</section>

			{/* Filters */}
			<section className="overflow-hidden rounded-xl border bg-card">
				<div className="flex items-center gap-2 border-b bg-muted/30 px-4 py-3">
					<SlidersHorizontal className="size-4 text-muted-foreground" />
					<h2 className="font-medium text-sm">Filter Pengajuan</h2>

					{hasFilter && (
						<span className="ml-auto rounded-full bg-primary/10 px-2 py-0.5 font-medium text-primary text-[10px]">
							Filter aktif
						</span>
					)}
				</div>

				<div className="flex flex-col gap-3 p-4">
					<div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
						{/* Employee search */}
						<div className="relative sm:col-span-2 lg:col-span-1">
							<Search className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground" />
							<Input
								className="h-9 rounded-lg pl-9"
								placeholder="Cari nama karyawan..."
								value={q}
								onChange={(e) => setQ(e.target.value)}
							/>
						</div>

						{/* Department */}
						{!isManager && (
							<select
								className={selectClass}
								value={search.department_id ?? ""}
								onChange={(e) =>
									setFilter({ department_id: e.target.value || undefined })
								}
								aria-label="Filter department"
							>
								<option value="">Semua department</option>
								{departments.data?.map((d) => (
									<option key={d.id} value={d.id}>
										{d.name}
									</option>
								))}
							</select>
						)}

						{/* Leave type */}
						<select
							className={selectClass}
							value={search.leave_type_id ?? ""}
							onChange={(e) =>
								setFilter({ leave_type_id: e.target.value || undefined })
							}
							aria-label="Filter jenis cuti"
						>
							<option value="">Semua jenis cuti</option>
							{leaveTypes.data?.map((t) => (
								<option key={t.id} value={t.id}>
									{t.name}
								</option>
							))}
						</select>

						{/* Date range */}
						<div className="flex items-center gap-2 sm:col-span-2 lg:col-span-1">
							<Input
								type="date"
								className="h-9 min-w-0 rounded-lg"
								aria-label="Periode dari"
								value={search.date_from ?? ""}
								onChange={(e) =>
									setFilter({ date_from: e.target.value || undefined })
								}
							/>
							<span className="shrink-0 text-muted-foreground text-xs">
								s/d
							</span>
							<Input
								type="date"
								className="h-9 min-w-0 rounded-lg"
								aria-label="Periode sampai"
								value={search.date_to ?? ""}
								onChange={(e) =>
									setFilter({ date_to: e.target.value || undefined })
								}
							/>
						</div>
					</div>

					{hasFilter && (
						<div className="flex justify-end border-t pt-3">
							<Button
								variant="ghost"
								size="sm"
								className="h-8 text-muted-foreground"
								onClick={reset}
							>
								<FilterX className="mr-1.5 size-3.5" />
								Reset semua filter
							</Button>
						</div>
					)}
				</div>
			</section>

			{/* Table */}
			<section className="min-w-0 overflow-hidden rounded-xl border bg-card">
				<div className="flex flex-col gap-1 border-b px-4 py-3 sm:flex-row sm:items-center sm:justify-between">
					<div>
						<h2 className="font-medium text-sm">Daftar Pengajuan</h2>
						<p className="text-muted-foreground text-xs">
							Informasi pengajuan cuti karyawan
						</p>
					</div>

					{data && (
						<span className="text-muted-foreground text-xs tabular-nums">
							{data.total} data ditemukan
						</span>
					)}
				</div>

				<div
					className={`overflow-x-auto transition-opacity ${isPlaceholderData ? "opacity-60" : ""}`}
				>
					<Table>
						<TableHeader>
							<TableRow className="bg-muted/30 hover:bg-muted/30">
								<TableHead className="min-w-48 pl-4">Pemohon</TableHead>
								<TableHead className="min-w-36">Department</TableHead>
								<TableHead className="min-w-32">Jenis Cuti</TableHead>
								<TableHead className="min-w-48">Periode</TableHead>
								<TableHead className="min-w-16 text-center">Hari</TableHead>
								<TableHead className="min-w-32">Status</TableHead>
								<TableHead className="min-w-40">Diajukan</TableHead>
								<TableHead className="min-w-28 pr-4 text-right">Aksi</TableHead>
							</TableRow>
						</TableHeader>

						<TableBody>
							{isPending && (
								<TableRow>
									<TableCell colSpan={8} className="h-40 text-center">
										<div className="flex flex-col items-center gap-2 text-muted-foreground">
											<div className="size-5 animate-spin rounded-full border-2 border-muted-foreground/30 border-t-primary" />
											<span className="text-sm">Memuat data pengajuan...</span>
										</div>
									</TableCell>
								</TableRow>
							)}

							{isError && (
								<TableRow>
									<TableCell colSpan={8} className="h-40 text-center">
										<div className="flex flex-col items-center gap-2">
											<p className="font-medium text-destructive text-sm">
												Gagal memuat data
											</p>
											<p className="max-w-md text-muted-foreground text-xs">
												{error.message}
											</p>
										</div>
									</TableCell>
								</TableRow>
							)}

							{data?.rows.length === 0 && (
								<TableRow>
									<TableCell colSpan={8} className="h-48 text-center">
										<div className="flex flex-col items-center gap-2">
											<div className="flex size-11 items-center justify-center rounded-xl bg-muted text-muted-foreground">
												<ClipboardList className="size-5" />
											</div>
											<p className="font-medium text-sm">
												Tidak ada pengajuan cuti
											</p>
											<p className="text-muted-foreground text-xs">
												{hasFilter
													? "Tidak ditemukan pengajuan yang sesuai dengan filter."
													: "Belum ada data pengajuan cuti."}
											</p>
										</div>
									</TableCell>
								</TableRow>
							)}

							{data?.rows.map((r) => (
								<TableRow key={r.id} className="group">
									<TableCell className="pl-4">
										<div className="flex flex-col gap-0.5">
											<span className="font-medium text-sm">
												{r.employee_name}
											</span>
											{r.is_mine && (
												<span className="w-fit rounded-md bg-muted px-1.5 py-0.5 text-muted-foreground text-[10px]">
													Anda
												</span>
											)}
										</div>
									</TableCell>

									<TableCell className="text-muted-foreground text-sm">
										{r.department}
									</TableCell>

									<TableCell className="text-sm">{r.leave_type}</TableCell>

									<TableCell className="whitespace-nowrap text-sm tabular-nums">
										{formatDate(r.start_date)} – {formatDate(r.end_date)}
									</TableCell>

									<TableCell className="text-center">
										<span className="inline-flex min-w-8 items-center justify-center rounded-md bg-muted px-2 py-1 font-medium text-xs tabular-nums">
											{r.total_days}
										</span>
									</TableCell>

									<TableCell>
										<LeaveStatusBadge status={r.status} />
									</TableCell>

									<TableCell className="whitespace-nowrap text-muted-foreground text-xs tabular-nums">
										{formatDateTime(r.created_at)}
									</TableCell>

									<TableCell className="pr-4">
										<div className="flex items-center justify-end gap-1">
											{isHr && r.status === "PENDING_HR" && (
												<Button
													size="sm"
													variant="outline"
													className="h-8 rounded-lg"
													onClick={goApprovals}
												>
													Putuskan
												</Button>
											)}

											<Button
												size="icon"
												variant="ghost"
												className="size-8 rounded-lg text-muted-foreground hover:text-foreground"
												aria-label={`Lihat detail pengajuan ${r.employee_name}`}
												onClick={() => setDetailId(r.id)}
											>
												<Eye className="size-4" />
											</Button>
										</div>
									</TableCell>
								</TableRow>
							))}
						</TableBody>
					</Table>
				</div>

				{/* Pagination */}
				{data && data.total > 0 && (
					<div className="flex flex-col gap-3 border-t bg-muted/20 px-4 py-3 sm:flex-row sm:items-center sm:justify-between">
						<p className="text-muted-foreground text-xs tabular-nums">
							Menampilkan{" "}
							<span className="font-medium text-foreground">
								{from}–{to}
							</span>{" "}
							dari{" "}
							<span className="font-medium text-foreground">{data.total}</span>{" "}
							pengajuan
						</p>

						<div className="flex items-center justify-between gap-3 sm:justify-end">
							<span className="text-muted-foreground text-xs tabular-nums">
								Halaman{" "}
								<span className="font-medium text-foreground">{data.page}</span>
								{" / "}
								{pageCount}
							</span>

							<div className="flex items-center gap-1.5">
								<Button
									size="sm"
									variant="outline"
									className="h-8 rounded-lg"
									disabled={data.page <= 1}
									onClick={() => setFilter({ ...search, page: data.page - 1 })}
								>
									<ChevronLeft className="size-3.5 sm:mr-1" />
									<span className="hidden sm:inline">Sebelumnya</span>
								</Button>

								<Button
									size="sm"
									variant="outline"
									className="h-8 rounded-lg"
									disabled={data.page >= pageCount}
									onClick={() => setFilter({ ...search, page: data.page + 1 })}
								>
									<span className="hidden sm:inline">Berikutnya</span>
									<ChevronRight className="size-3.5 sm:ml-1" />
								</Button>
							</div>
						</div>
					</div>
				)}
			</section>

			<LeaveRequestDetailDialog
				id={detailId}
				onClose={() => setDetailId(null)}
			/>
		</div>
	);
}
