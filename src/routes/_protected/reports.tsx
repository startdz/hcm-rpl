import { useQuery } from "@tanstack/react-query";
import { createFileRoute, redirect, useNavigate } from "@tanstack/react-router";
import { Download } from "lucide-react";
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
	// param URL tidak valid = filter di-reset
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
	"h-9 rounded-md border border-input bg-transparent px-3 text-sm shadow-xs outline-none focus-visible:ring-[3px] focus-visible:ring-ring/50 dark:bg-input/30";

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

		// satu department di hasil = laporan untuk department itu
		const deptName =
			data.departments.length === 1 ? data.departments[0].name : undefined;

		downloadCsv(
			`rekap-cuti-${data.year}${deptName ? `-${slug(deptName)}` : ""}.csv`,
			[header, ...rows],
		);
	};

	return (
		<div className="flex flex-col gap-6 p-4">
			<div className="flex flex-wrap items-end justify-between gap-3">
				<div>
					<h1 className="font-semibold text-xl">Laporan Cuti</h1>
					<p className="text-muted-foreground text-sm">
						{isManager && data?.departments[0]
							? `Rekap pemakaian dan sisa cuti karyawan department ${data.departments[0].name}.`
							: "Rekap pemakaian dan sisa cuti karyawan."}
					</p>
				</div>

				<div className="flex flex-wrap items-center gap-2">
					<select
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
					{!isManager && (
						<select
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
					)}
				</div>
			</div>

			{isPending && (
				<p className="text-muted-foreground text-sm">Memuat laporan...</p>
			)}
			{isError && <p className="text-destructive text-sm">{error.message}</p>}

			{data && (
				<div
					className={`flex flex-col gap-6 ${isPlaceholderData ? "opacity-60" : ""}`}
				>
					{/* Ringkasan */}
					<section className="grid gap-3 sm:grid-cols-2 lg:grid-cols-5">
						<Stat label="Total pengajuan" value={data.summary.total_requests} />
						<Stat label="Disetujui" value={data.summary.approved} />
						<Stat label="Ditolak" value={data.summary.rejected} />
						<Stat label="Sedang diproses" value={data.summary.in_progress} />
						<Stat
							label="Hari cuti terpakai"
							value={data.summary.approved_days}
						/>
						<p className="text-muted-foreground text-xs sm:col-span-2 lg:col-span-5">
							Perlu revisi: {data.summary.revision} · Dibatalkan:{" "}
							{data.summary.cancelled}
						</p>
					</section>

					{/* Rekap saldo per karyawan */}
					<section className="flex flex-col gap-2">
						<div className="flex items-center justify-between">
							<h2 className="font-medium">Saldo cuti per karyawan</h2>
							<Button
								size="sm"
								variant="outline"
								onClick={exportCsv}
								disabled={data.employees.length === 0}
							>
								<Download /> Ekspor CSV
							</Button>
						</div>

						<div className="overflow-x-auto rounded-lg border">
							<Table>
								<TableHeader>
									<TableRow>
										<TableHead>Karyawan</TableHead>
										<TableHead>Department</TableHead>
										{data.leave_types.map((t) => (
											<TableHead key={t.id} className="whitespace-nowrap">
												{t.name}{" "}
												<span className="font-normal text-muted-foreground">
													(terpakai / kuota)
												</span>
											</TableHead>
										))}
									</TableRow>
								</TableHeader>
								<TableBody>
									{data.employees.length === 0 && (
										<TableRow>
											<TableCell
												colSpan={2 + data.leave_types.length}
												className="text-center text-muted-foreground"
											>
												Tidak ada karyawan aktif.
											</TableCell>
										</TableRow>
									)}
									{data.employees.map((e) => (
										<TableRow key={e.id}>
											<TableCell className="font-medium">{e.name}</TableCell>
											<TableCell>{e.department}</TableCell>
											{data.leave_types.map((t) => {
												const b = e.balances[t.id];
												return (
													<TableCell key={t.id}>
														{b ? (
															<span
																className={
																	b.used >= b.quota
																		? "font-medium text-destructive"
																		: ""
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
					</section>

					{/* Rekap per department */}
					{!isManager && (
						<section className="flex flex-col gap-2">
							<h2 className="font-medium">Rekap per department</h2>
							<div className="overflow-x-auto rounded-lg border">
								<Table>
									<TableHeader>
										<TableRow>
											<TableHead>Department</TableHead>
											<TableHead>Karyawan aktif</TableHead>
											<TableHead>Pengajuan</TableHead>
											<TableHead>Hari terpakai</TableHead>
											<TableHead>Ditolak</TableHead>
										</TableRow>
									</TableHeader>
									<TableBody>
										{data.departments.map((d) => (
											<TableRow key={d.id}>
												<TableCell className="font-medium">{d.name}</TableCell>
												<TableCell>{d.employee_count}</TableCell>
												<TableCell>{d.request_count}</TableCell>
												<TableCell>{d.approved_days}</TableCell>
												<TableCell>{d.rejected_count}</TableCell>
											</TableRow>
										))}
									</TableBody>
								</Table>
							</div>
						</section>
					)}

					<p className="text-muted-foreground text-xs">
						Hari terpakai hanya menghitung cuti berstatus Disetujui. Cuti yang
						melintasi pergantian tahun dihitung ke tahun tanggal mulainya.
						Karyawan nonaktif tidak ditampilkan di rekap saldo.
					</p>
				</div>
			)}
		</div>
	);
}

function Stat({ label, value }: { label: string; value: number }) {
	return (
		<div className="rounded-lg border p-4">
			<p className="text-muted-foreground text-sm">{label}</p>
			<p className="font-semibold text-2xl">{value}</p>
		</div>
	);
}
