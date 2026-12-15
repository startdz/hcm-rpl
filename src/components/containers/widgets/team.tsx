import { useQuery } from "@tanstack/react-query";
import { Mail, Phone, Search, UserCheck, UserRound, Users } from "lucide-react";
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
		<div className="mx-auto flex w-full max-w-7xl flex-col gap-6 p-4 sm:p-6">
			{/* Header */}
			<div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
				<div className="flex items-start gap-3">
					<div className="flex size-11 shrink-0 items-center justify-center rounded-xl bg-primary/10 text-primary">
						<Users className="size-5" />
					</div>
					<div className="space-y-1">
						<h1 className="font-heading font-bold text-2xl tracking-tight sm:text-3xl">
							Karyawan Department
						</h1>
						<p className="max-w-2xl text-muted-foreground text-sm leading-relaxed">
							Daftar anggota department Anda. Data ini bersifat read-only;
							perubahan informasi karyawan dilakukan oleh Admin.
						</p>
					</div>
				</div>
				<Badge
					variant="outline"
					className="w-fit gap-1.5 rounded-full px-3 py-1.5"
				>
					<UserRound className="size-3.5" />
					Directory Karyawan
				</Badge>
			</div>

			{/* Summary */}
			<div className="grid gap-3 sm:grid-cols-2">
				<div className="flex items-center gap-4 rounded-xl border bg-card p-4">
					<div className="flex size-11 shrink-0 items-center justify-center rounded-xl bg-primary/10 text-primary">
						<Users className="size-5" />
					</div>
					<div>
						<p className="text-muted-foreground text-sm">Total Karyawan</p>
						<p className="font-heading font-bold text-2xl tabular-nums">
							{data ? data.length : "–"}
						</p>
					</div>
				</div>
				<div className="flex items-center gap-4 rounded-xl border bg-card p-4">
					<div className="flex size-11 shrink-0 items-center justify-center rounded-xl bg-emerald-500/10 text-emerald-600">
						<UserCheck className="size-5" />
					</div>
					<div>
						<p className="text-muted-foreground text-sm">Karyawan Aktif</p>
						<p className="font-heading font-bold text-2xl tabular-nums">
							{data ? activeCount : "–"}
						</p>
					</div>
				</div>
			</div>

			{/* Directory */}
			<section className="overflow-hidden rounded-xl border bg-card">
				<div className="flex flex-col gap-4 border-b p-4 sm:p-5">
					<div>
						<h2 className="font-heading font-semibold text-base">
							Daftar Anggota
						</h2>
						<p className="mt-1 text-muted-foreground text-xs">
							Informasi karyawan dalam department Anda.
						</p>
					</div>

					<div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
						<div className="relative w-full sm:max-w-sm">
							<Search className="absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground" />
							<Input
								className="h-10 pl-9"
								placeholder="Cari nama atau email..."
								value={q}
								onChange={(e) => setQ(e.target.value)}
							/>
						</div>
						{data && (
							<p className="text-muted-foreground text-xs">
								Menampilkan{" "}
								<span className="font-semibold text-foreground tabular-nums">
									{rows.length}
								</span>{" "}
								dari{" "}
								<span className="font-semibold text-foreground tabular-nums">
									{data.length}
								</span>{" "}
								karyawan
							</p>
						)}
					</div>
				</div>

				<div className="overflow-x-auto">
					<Table>
						<TableHeader>
							<TableRow className="bg-muted/50 hover:bg-muted/50">
								<TableHead className="pl-5">Nama Karyawan</TableHead>
								<TableHead>Email</TableHead>
								<TableHead>Telepon</TableHead>
								<TableHead>Role</TableHead>
								<TableHead className="pr-5">Status</TableHead>
							</TableRow>
						</TableHeader>
						<TableBody>
							{isPending && (
								<TableRow>
									<TableCell colSpan={5} className="h-32 text-center">
										<div className="flex flex-col items-center gap-2 text-muted-foreground">
											<div className="size-5 animate-spin rounded-full border-2 border-primary border-t-transparent" />
											<span className="text-sm">Memuat data karyawan...</span>
										</div>
									</TableCell>
								</TableRow>
							)}
							{isError && (
								<TableRow>
									<TableCell colSpan={5} className="h-32 text-center">
										<p className="text-destructive text-sm">{error.message}</p>
									</TableCell>
								</TableRow>
							)}
							{data && rows.length === 0 && (
								<TableRow>
									<TableCell colSpan={5} className="h-40 text-center">
										<div className="flex flex-col items-center gap-2">
											<div className="flex size-11 items-center justify-center rounded-full bg-muted text-muted-foreground">
												<Search className="size-5" />
											</div>
											<p className="font-medium text-sm">
												{keyword
													? "Karyawan tidak ditemukan"
													: "Belum ada karyawan"}
											</p>
											<p className="text-muted-foreground text-xs">
												{keyword
													? "Coba gunakan nama atau email yang berbeda."
													: "Belum ada anggota yang terdaftar di department ini."}
											</p>
										</div>
									</TableCell>
								</TableRow>
							)}
							{rows.map((m) => (
								<TableRow key={m.id} className="group">
									<TableCell className="py-3.5 pl-5">
										<div className="flex items-center gap-3">
											<div className="flex size-9 shrink-0 items-center justify-center rounded-full bg-primary/10 font-semibold text-primary text-xs">
												{m.name
													.split(" ")
													.filter(Boolean)
													.slice(0, 2)
													.map((part) => part.charAt(0))
													.join("")
													.toUpperCase()}
											</div>
											<div className="min-w-0">
												<p className="font-medium text-foreground text-sm">
													{m.name}
												</p>
												{m.is_me && (
													<span className="text-muted-foreground text-xs">
														Akun Anda
													</span>
												)}
											</div>
										</div>
									</TableCell>
									<TableCell>
										<div className="flex items-center gap-2 text-muted-foreground text-sm">
											<Mail className="size-3.5 shrink-0" />
											<span>{m.email ?? "–"}</span>
										</div>
									</TableCell>
									<TableCell>
										<div className="flex items-center gap-2 text-muted-foreground text-sm">
											<Phone className="size-3.5 shrink-0" />
											<span>{m.phone}</span>
										</div>
									</TableCell>
									<TableCell>
										{m.role && (
											<Badge variant="outline" className="font-normal">
												{ROLE_LABEL[m.role]}
											</Badge>
										)}
									</TableCell>
									<TableCell className="pr-5">
										<Badge
											variant={m.is_active ? "default" : "secondary"}
											className="gap-1.5 font-normal"
										>
											<span
												className={`size-1.5 rounded-full ${m.is_active ? "bg-primary-foreground" : "bg-muted-foreground"}`}
											/>
											{m.is_active ? "Aktif" : "Nonaktif"}
										</Badge>
									</TableCell>
								</TableRow>
							))}
						</TableBody>
					</Table>
				</div>

				<div className="border-t bg-muted/20 px-4 py-3 sm:px-5">
					<p className="text-muted-foreground text-xs">
						Data karyawan hanya dapat dilihat oleh Manager department. Hubungi
						Admin untuk perubahan data.
					</p>
				</div>
			</section>
		</div>
	);
}
