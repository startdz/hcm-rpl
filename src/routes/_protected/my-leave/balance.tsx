import { useQuery } from "@tanstack/react-query";
import { createFileRoute, Link, redirect } from "@tanstack/react-router";
import { useState } from "react";
import { Button } from "#/components/ui/button";
import {
	Table,
	TableBody,
	TableCell,
	TableHead,
	TableHeader,
	TableRow,
} from "#/components/ui/table";
import { myBalancesQueryOptions } from "#/hooks/queries/query.my-leave";

export const Route = createFileRoute("/_protected/my-leave/balance")({
	beforeLoad: ({ context }) => {
		if (!["STAFF", "MANAGER"].includes(context.user.role)) {
			throw redirect({ to: "/dashboard" });
		}
	},
	component: BalancePage,
});

function BalancePage() {
	const [year, setYear] = useState<number | undefined>();
	const { data, isPending, isError, error } = useQuery(
		myBalancesQueryOptions(year),
	);

	return (
		<div className="flex flex-col gap-4 p-4">
			<div className="flex flex-wrap items-end justify-between gap-3">
				<div>
					<h1 className="font-semibold text-xl">Sisa Cuti</h1>
					<p className="text-muted-foreground text-sm">
						Jatah cuti Anda per jenis. Tersedia = kuota − terpakai − menunggu
						keputusan.
					</p>
				</div>
				<div className="flex items-center gap-2">
					{data && data.available_years.length > 1 && (
						<select
							aria-label="Tahun"
							className="h-9 rounded-md border border-input bg-transparent px-3 text-sm"
							value={data.year}
							onChange={(e) => setYear(Number(e.target.value))}
						>
							{data.available_years.map((y) => (
								<option key={y} value={y}>
									{y}
								</option>
							))}
						</select>
					)}
					<Button render={<Link to="/my-leave/new" />}>Ajukan Cuti</Button>
				</div>
			</div>

			<div className="rounded-lg border">
				<Table>
					<TableHeader>
						<TableRow>
							<TableHead>Jenis Cuti</TableHead>
							<TableHead>Kuota</TableHead>
							<TableHead>Terpakai</TableHead>
							<TableHead>Menunggu</TableHead>
							<TableHead>Tersedia</TableHead>
						</TableRow>
					</TableHeader>
					<TableBody>
						{isPending && (
							<TableRow>
								<TableCell
									colSpan={5}
									className="text-center text-muted-foreground"
								>
									Memuat data...
								</TableCell>
							</TableRow>
						)}
						{isError && (
							<TableRow>
								<TableCell colSpan={5} className="text-center text-destructive">
									{error.message}
								</TableCell>
							</TableRow>
						)}
						{data?.balances.length === 0 && (
							<TableRow>
								<TableCell
									colSpan={5}
									className="text-center text-muted-foreground"
								>
									Belum ada data jatah untuk tahun {data.year}.
								</TableCell>
							</TableRow>
						)}
						{data?.balances.map((b) => (
							<TableRow key={b.leave_type_id}>
								<TableCell className="font-medium">{b.leave_type}</TableCell>
								<TableCell>{b.quota}</TableCell>
								<TableCell>{b.used}</TableCell>
								<TableCell>{b.pending}</TableCell>
								<TableCell
									className={
										b.available <= 0
											? "font-medium text-destructive"
											: "font-medium"
									}
								>
									{b.available}
								</TableCell>
							</TableRow>
						))}
					</TableBody>
				</Table>
			</div>

			<p className="text-muted-foreground text-xs">
				Satuan hari kerja (Senin–Jumat). "Menunggu" adalah cuti yang sudah
				diajukan tetapi belum diputuskan; jatahnya ditahan agar tidak terpakai
				dua kali.
			</p>
		</div>
	);
}
