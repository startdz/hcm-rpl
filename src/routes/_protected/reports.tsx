import { useQuery } from "@tanstack/react-query";
import { createFileRoute, redirect, useNavigate } from "@tanstack/react-router";
import {
	Building2,
	CalendarDays,
	CheckCircle2,
	Clock3,
	Download,
	FileText,
	Users,
	XCircle,
} from "lucide-react";
import { Button } from "#/components/ui/button";
import {
	Table,
	TableBody,
	TableCell,
	TableHead,
	TableHeader,
	TableRow,
} from "#/components/ui/table";
import { departmentsQueryOptions } from "#/hooks/queries/query.department";
import { leaveReportQueryOptions } from "#/hooks/queries/query.report";
import { type Cell, downloadCsv } from "#/lib/csv";
import { type ReportFilter, ReportFilterSchema } from "#/schemas/schema.report";

export const Route = createFileRoute("/_protected/reports")({
	validateSearch: (search): ReportFilter =>
		ReportFilterSchema.catch({}).parse(search),
	beforeLoad: ({ context }) => {
		if (!["ADMIN", "MANAGER", "HR"].includes(context.user.role)) {
			throw redirect({ to: "/dashboard" });
		}
	},
	component: ReportsPage,
});

const selectClass =
	"h-10 w-full rounded-lg border border-input bg-background px-3 text-sm shadow-xs outline-none transition-colors focus-visible:border-ring focus-visible:ring-[3px] focus-visible:ring-ring/30 sm:w-auto";

const slug = (s: string) =>
	s
		.toLowerCase()
		.replace(/[^a-z0-9]+/g, "-")
		.replace(/^-|-$/g, "");

function ReportsPage() {
	const { user } = Route.useRouteContext();
	const isManager = user.role === "MANAGER";
	const search = Route.useSearch();
	const navigate = useNavigate({ from: Route.fullPath });

	const { data, isPending, isError, error, isPlaceholderData } = useQuery(
		leaveReportQueryOptions(search),
	);

	const departments = useQuery({
		...departmentsQueryOptions(),
		enabled: !isManager,
	});

	const currentYear = new Date().getFullYear();

	const setFilter = (patch: Partial<ReportFilter>) =>
		navigate({ search: (prev) => ({ ...prev, ...patch }), replace: true });

	const exportCsv = () => {
		if (!data) return;

		const header: Cell[] = [
			"Karyawan",
			"Department",
			...data.leave_types.flatMap((t) => [
				`${t.name} - Kuota`,
				`${t.name} - Terpakai`,
				`${t.name} - Sisa`,
			]),
		];

		const rows: Cell[][] = data.employees.map((e) => [
			e.name,
			e.department,
			...data.leave_types.flatMap((t): Cell[] => {
				const b = e.balances[t.id];
				return b ? [b.quota, b.used, b.quota - b.used] : ["", "", ""];
			}),
		]);

		const deptName =
			data.departments.length === 1 ? data.departments[0].name : undefined;

		downloadCsv(
			`rekap-cuti-${data.year}${deptName ? `-${slug(deptName)}` : ""}.csv`,
			[header, ...rows],
		);
	};

	return (
		<div className="mx-auto flex w-full max-w-[1600px] flex-col gap-6 p-4 sm:p-6 lg:p-8">
			{/* Page heading */}
			<header className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
				<div className="flex items-start gap-3">
					<div className="flex size-11 shrink-0 items-center justify-center rounded-xl bg-primary/10 text-primary">
						<FileText className="size-5" />
					</div>
					<div className="min-w-0">
						<h1 className="text-xl font-semibold tracking-tight sm:text-2xl">
							Laporan Cuti
						</h1>
						<p className="mt-1 text-sm text-muted-foreground">
							{isManager && data?.departments[0]
								? `Rekap pemakaian dan sisa cuti karyawan department ${data.departments[0].name}.`
								: "Pantau rekap pengajuan, pemakaian, dan saldo cuti karyawan."}
						</p>
					</div>
				</div>

				<div className="flex items-center gap-2 self-start rounded-lg border border-border bg-card px-3 py-2 text-sm text-muted-foreground sm:self-center">
					<CalendarDays className="size-4" />
					<span>Periode laporan</span>
				</div>
			</header>

			{/* Filters */}
			<section className="rounded-xl border border-border bg-card p-4 shadow-sm sm:p-5">
				<div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
					<div>
						<h2 className="text-sm font-semibold">Filter laporan</h2>
						<p className="mt-1 text-xs text-muted-foreground">
							Pilih periode dan department untuk melihat laporan.
						</p>
					</div>

					<div className="grid grid-cols-1 gap-3 sm:flex sm:items-end">
						<div className="flex flex-col gap-1.5">
							<label
								htmlFor="report-year"
								className="text-xs font-medium text-muted-foreground"
							>
								Tahun
							</label>
							<select
								id="report-year"
								aria-label="Tahun"
								className={selectClass}
								value={search.year ?? data?.year ?? currentYear}
								onChange={(e) => setFilter({ year: Number(e.target.value) })}
							>
								{(data?.available_years ?? [currentYear]).map((y) => (
									<option key={y} value={y}>
										{y}
									</option>
								))}
							</select>
						</div>

						{!isManager && (
							<div className="flex flex-col gap-1.5">
								<label
									htmlFor="report-department"
									className="text-xs font-medium text-muted-foreground"
								>
									Department
								</label>
								<select
									id="report-department"
									aria-label="Department"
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
							</div>
						)}
					</div>
				</div>
			</section>

			{/* Loading and error states */}
			{isPending && (
				<div className="flex items-center gap-3 rounded-xl border border-border bg-card p-4 text-sm text-muted-foreground">
					<div className="size-4 animate-spin rounded-full border-2 border-muted-foreground/30 border-t-primary" />
					Memuat laporan...
				</div>
			)}

			{isError && (
				<div className="flex items-start gap-3 rounded-xl border border-destructive/30 bg-destructive/5 p-4">
					<XCircle className="mt-0.5 size-5 shrink-0 text-destructive" />
					<div>
						<p className="text-sm font-medium text-destructive">
							Gagal memuat laporan
						</p>
						<p className="mt-1 text-sm text-muted-foreground">
							{error.message}
						</p>
					</div>
				</div>
			)}

			{data && (
				<div
					className={`flex flex-col gap-6 transition-opacity duration-200 ${isPlaceholderData ? "opacity-60" : ""}`}
				>
					{/* Summary */}
					<section className="flex flex-col gap-3">
						<div className="flex flex-wrap items-center justify-between gap-2">
							<div>
								<h2 className="text-base font-semibold tracking-tight">
									Ringkasan laporan
								</h2>
								<p className="mt-1 text-xs text-muted-foreground">
									Statistik pengajuan cuti tahun {data.year}
								</p>
							</div>
							<span className="rounded-full border border-border bg-muted px-3 py-1 text-xs font-medium text-muted-foreground">
								{data.year}
							</span>
						</div>

						<div className="grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-5">
							<Stat
								label="Total pengajuan"
								value={data.summary.total_requests}
								icon={<FileText className="size-4" />}
								variant="default"
							/>
							<Stat
								label="Disetujui"
								value={data.summary.approved}
								icon={<CheckCircle2 className="size-4" />}
								variant="success"
							/>
							<Stat
								label="Ditolak"
								value={data.summary.rejected}
								icon={<XCircle className="size-4" />}
								variant="danger"
							/>
							<Stat
								label="Sedang diproses"
								value={data.summary.in_progress}
								icon={<Clock3 className="size-4" />}
								variant="warning"
							/>
							<Stat
								label="Hari cuti terpakai"
								value={data.summary.approved_days}
								icon={<CalendarDays className="size-4" />}
								variant="primary"
							/>
						</div>

						<div className="flex flex-wrap items-center gap-x-5 gap-y-2 rounded-lg border border-border bg-muted/40 px-4 py-3 text-xs text-muted-foreground">
							<span>
								Perlu revisi:{" "}
								<strong className="font-semibold text-foreground">
									{data.summary.revision}
								</strong>
							</span>
							<span className="hidden h-3 w-px bg-border sm:block" />
							<span>
								Dibatalkan:{" "}
								<strong className="font-semibold text-foreground">
									{data.summary.cancelled}
								</strong>
							</span>
						</div>
					</section>

					{/* Employee leave balance */}
					<section className="flex flex-col gap-3">
						<div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
							<div>
								<h2 className="text-base font-semibold tracking-tight">
									Saldo cuti per karyawan
								</h2>
								<p className="mt-1 text-xs text-muted-foreground">
									Rincian kuota dan pemakaian cuti setiap karyawan.
								</p>
							</div>

							<Button
								size="sm"
								variant="outline"
								onClick={exportCsv}
								disabled={data.employees.length === 0}
								className="w-full gap-2 sm:w-auto"
							>
								<Download className="size-4" />
								Ekspor CSV
							</Button>
						</div>

						<div className="overflow-hidden rounded-xl border border-border bg-card shadow-sm">
							<div className="overflow-x-auto">
								<Table>
									<TableHeader>
										<TableRow className="bg-muted/50 hover:bg-muted/50">
											<TableHead className="min-w-45 font-semibold">
												Karyawan
											</TableHead>
											<TableHead className="min-w-40 font-semibold">
												Department
											</TableHead>
											{data.leave_types.map((t) => (
												<TableHead
													key={t.id}
													className="min-w-37.5 whitespace-nowrap text-center font-semibold"
												>
													{t.name}
													<p className="mt-0.5 text-[10px] font-normal text-muted-foreground">
														Terpakai / Kuota
													</p>
												</TableHead>
											))}
										</TableRow>
									</TableHeader>
									<TableBody>
										{data.employees.length === 0 && (
											<TableRow>
												<TableCell
													colSpan={2 + data.leave_types.length}
													className="h-32 text-center"
												>
													<div className="flex flex-col items-center justify-center gap-2">
														<Users className="size-6 text-muted-foreground/50" />
														<p className="text-sm text-muted-foreground">
															Tidak ada karyawan aktif.
														</p>
													</div>
												</TableCell>
											</TableRow>
										)}

										{data.employees.map((e) => (
											<TableRow key={e.id}>
												<TableCell className="font-medium">{e.name}</TableCell>
												<TableCell className="text-muted-foreground">
													{e.department}
												</TableCell>
												{data.leave_types.map((t) => {
													const b = e.balances[t.id];

													return (
														<TableCell
															key={t.id}
															className="text-center tabular-nums"
														>
															{b ? (
																<span
																	className={
																		b.used >= b.quota
																			? "font-semibold text-destructive"
																			: "font-medium text-foreground"
																	}
																>
																	{b.used} / {b.quota}
																</span>
															) : (
																<span className="text-muted-foreground">–</span>
															)}
														</TableCell>
													);
												})}
											</TableRow>
										))}
									</TableBody>
								</Table>
							</div>
							<div className="border-t border-border bg-muted/30 px-4 py-2.5">
								<p className="text-xs text-muted-foreground">
									Menampilkan {data.employees.length} karyawan aktif.
								</p>
							</div>
						</div>
					</section>

					{/* Department summary */}
					{!isManager && (
						<section className="flex flex-col gap-3">
							<div>
								<h2 className="text-base font-semibold tracking-tight">
									Rekap per department
								</h2>
								<p className="mt-1 text-xs text-muted-foreground">
									Perbandingan aktivitas cuti berdasarkan department.
								</p>
							</div>

							<div className="overflow-hidden rounded-xl border border-border bg-card shadow-sm">
								<div className="overflow-x-auto">
									<Table>
										<TableHeader>
											<TableRow className="bg-muted/50 hover:bg-muted/50">
												<TableHead className="min-w-50 font-semibold">
													Department
												</TableHead>
												<TableHead className="whitespace-nowrap text-right font-semibold">
													Karyawan aktif
												</TableHead>
												<TableHead className="whitespace-nowrap text-right font-semibold">
													Pengajuan
												</TableHead>
												<TableHead className="whitespace-nowrap text-right font-semibold">
													Hari terpakai
												</TableHead>
												<TableHead className="whitespace-nowrap text-right font-semibold">
													Ditolak
												</TableHead>
											</TableRow>
										</TableHeader>
										<TableBody>
											{data.departments.length === 0 && (
												<TableRow>
													<TableCell
														colSpan={5}
														className="h-28 text-center text-sm text-muted-foreground"
													>
														Tidak ada data department.
													</TableCell>
												</TableRow>
											)}

											{data.departments.map((d) => (
												<TableRow key={d.id}>
													<TableCell>
														<div className="flex items-center gap-2.5">
															<div className="flex size-8 shrink-0 items-center justify-center rounded-lg bg-muted text-muted-foreground">
																<Building2 className="size-4" />
															</div>
															<span className="font-medium">{d.name}</span>
														</div>
													</TableCell>
													<TableCell className="text-right tabular-nums">
														{d.employee_count}
													</TableCell>
													<TableCell className="text-right tabular-nums">
														{d.request_count}
													</TableCell>
													<TableCell className="text-right font-medium tabular-nums">
														{d.approved_days}
													</TableCell>
													<TableCell className="text-right tabular-nums">
														{d.rejected_count}
													</TableCell>
												</TableRow>
											))}
										</TableBody>
									</Table>
								</div>
							</div>
						</section>
					)}

					{/* Report note */}
					<div className="flex items-start gap-3 rounded-xl border border-border bg-muted/30 p-4">
						<div className="flex size-8 shrink-0 items-center justify-center rounded-lg bg-background text-muted-foreground">
							<FileText className="size-4" />
						</div>
						<div className="min-w-0">
							<p className="text-sm font-medium">Informasi laporan</p>
							<p className="mt-1 text-xs leading-relaxed text-muted-foreground">
								Hari terpakai hanya menghitung cuti berstatus Disetujui. Cuti
								yang melintasi pergantian tahun dihitung ke tahun tanggal
								mulainya. Karyawan nonaktif tidak ditampilkan di rekap saldo.
							</p>
						</div>
					</div>
				</div>
			)}
		</div>
	);
}

function Stat({
	label,
	value,
	icon,
	variant = "default",
}: {
	label: string;
	value: number;
	icon: React.ReactNode;
	variant?: "default" | "success" | "danger" | "warning" | "primary";
}) {
	const variants = {
		default: "bg-muted text-muted-foreground",
		success: "bg-emerald-500/10 text-emerald-600 dark:text-emerald-400",
		danger: "bg-destructive/10 text-destructive",
		warning: "bg-amber-500/10 text-amber-600 dark:text-amber-400",
		primary: "bg-primary/10 text-primary",
	};

	return (
		<div className="flex flex-col gap-4 rounded-xl border border-border bg-card p-4 shadow-sm transition-shadow hover:shadow-md">
			<div className="flex items-center justify-between gap-3">
				<p className="text-sm text-muted-foreground">{label}</p>
				<div
					className={`flex size-9 shrink-0 items-center justify-center rounded-lg ${variants[variant]}`}
				>
					{icon}
				</div>
			</div>
			<p className="text-2xl font-semibold tracking-tight tabular-nums">
				{value.toLocaleString("id-ID")}
			</p>
		</div>
	);
}
