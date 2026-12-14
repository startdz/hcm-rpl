import { useQuery } from "@tanstack/react-query";
import { useState } from "react";
import { Badge } from "#/components/ui/badge";
import { Input } from "#/components/ui/input";
import {
	Table,
	TableBody,
	TableCell,
	TableHead,
	TableHeader,
	TableRow,
} from "#/components/ui/table";
import { teamQueryOptions } from "#/hooks/queries/query.employee";
import { ROLE_LABEL } from "#/schemas/schema.employee";

export function TeamDepartment() {
	const { data, isPending, isError, error } = useQuery(teamQueryOptions());
	const [q, setQ] = useState("");

	const keyword = q.trim().toLowerCase();
	const rows = (data ?? []).filter(
		(m) =>
			!keyword ||
			m.name.toLowerCase().includes(keyword) ||
			m.email?.toLowerCase().includes(keyword),
	);
	const activeCount = data?.filter((m) => m.is_active).length ?? 0;

	return (
		<div className="flex flex-col gap-4 p-4">
			<div>
				<h1 className="font-semibold text-xl">Karyawan Department</h1>
				<p className="text-muted-foreground text-sm">
					Daftar karyawan di department Anda. Hanya untuk dilihat; perubahan
					data dilakukan oleh Admin.
				</p>
			</div>

			<div className="flex flex-wrap items-center justify-between gap-2">
				<Input
					className="w-64"
					placeholder="Cari nama atau email..."
					value={q}
					onChange={(e) => setQ(e.target.value)}
				/>
				{data && (
					<span className="text-muted-foreground text-sm">
						{data.length} karyawan · {activeCount} aktif
					</span>
				)}
			</div>

			<div className="rounded-lg border">
				<Table>
					<TableHeader>
						<TableRow>
							<TableHead>Nama</TableHead>
							<TableHead>Email</TableHead>
							<TableHead>Telepon</TableHead>
							<TableHead>Role</TableHead>
							<TableHead>Status</TableHead>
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
						{data && rows.length === 0 && (
							<TableRow>
								<TableCell
									colSpan={5}
									className="text-center text-muted-foreground"
								>
									{keyword
										? "Tidak ada karyawan yang cocok."
										: "Belum ada karyawan."}
								</TableCell>
							</TableRow>
						)}
						{rows.map((m) => (
							<TableRow key={m.id}>
								<TableCell className="font-medium">
									{m.name}
									{m.is_me && (
										<span className="ml-2 text-muted-foreground text-xs">
											(Anda)
										</span>
									)}
								</TableCell>
								<TableCell>{m.email ?? "–"}</TableCell>
								<TableCell>{m.phone}</TableCell>
								<TableCell>
									{m.role && (
										<Badge variant="outline">{ROLE_LABEL[m.role]}</Badge>
									)}
								</TableCell>
								<TableCell>
									<Badge variant={m.is_active ? "default" : "secondary"}>
										{m.is_active ? "Aktif" : "Nonaktif"}
									</Badge>
								</TableCell>
							</TableRow>
						))}
					</TableBody>
				</Table>
			</div>
		</div>
	);
}
