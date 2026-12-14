import { createFileRoute, Link } from "@tanstack/react-router";
import "@fontsource-variable/instrument-sans";

export const Route = createFileRoute("/")({
	head: () => ({
		meta: [
			{ title: "HCM RPL | Sistem Manajemen Cuti Karyawan" },
			{
				name: "description",
				content:
					"Ajukan cuti, pantau sisa jatah, dan kelola persetujuan Staff, Manager, dan HR dalam satu aplikasi.",
			},
		],
	}),
	component: Home,
});

/* ──────────────────────────────────────────────────────────────
   Palet
   Kertas  #EDF1F7   latar halaman
   Tinta   #101B2E   teks & garis
   Kobalt  #2F4BFF   aksi utama
   Merah   #D3243B   tanggal merah, stempel, bentrok
   Daun    #0F7F5E   disetujui
   Kuning  #F2C230   menunggu
   ────────────────────────────────────────────────────────────── */

const FOCUS =
	"outline-none focus-visible:ring-2 focus-visible:ring-[#2F4BFF] focus-visible:ring-offset-2 focus-visible:ring-offset-[#EDF1F7]";

// Satu momen animasi: batang cuti tergambar berurutan, lalu stempel "Disetujui" jatuh.
const CSS = `
@keyframes hcm-draw {
	from { clip-path: inset(0 100% 0 0); }
	to { clip-path: inset(0 0 0 0); }
}
@keyframes hcm-stamp {
	0% { opacity: 0; transform: rotate(-18deg) scale(1.9); }
	60% { opacity: 1; transform: rotate(-7deg) scale(0.94); }
	100% { opacity: 1; transform: rotate(-8deg) scale(1); }
}
.hcm-draw { animation: hcm-draw 520ms cubic-bezier(.2,.7,.2,1) both; }
.hcm-stamp { transform: rotate(-8deg); animation: hcm-stamp 420ms cubic-bezier(.2,.8,.3,1.1) 2s both; }
@media (prefers-reduced-motion: reduce) {
	.hcm-draw, .hcm-stamp { animation: none; }
}
@media (prefers-reduced-motion: no-preference) {
	html { scroll-behavior: smooth; }
}
`;

function Home() {
	return (
		<div
			className="min-h-screen bg-[#EDF1F7] text-[#101B2E] antialiased"
			style={{
				fontFamily:
					'"Instrument Sans Variable", ui-sans-serif, system-ui, sans-serif',
			}}
		>
			<style>{CSS}</style>

			<a
				href="#utama"
				className="sr-only rounded-full bg-[#101B2E] px-4 py-2 text-white focus:not-sr-only focus:absolute focus:left-4 focus:top-4 focus:z-50"
			>
				Lewati ke konten
			</a>

			<Header />

			<main id="utama">
				<Hero />
				<Alur />
				<Aturan />
				<Peran />
				<Penutup />
			</main>

			<Footer />
		</div>
	);
}

/* ───────────── Header ───────────── */

function Header() {
	return (
		<header className="mx-auto flex max-w-6xl items-center justify-between px-5 py-5 sm:px-8">
			<Link
				to="/"
				className={`flex items-center gap-2.5 rounded-md font-bold tracking-[-0.01em] ${FOCUS}`}
			>
				<LogoMark />
				<span className="text-lg">HCM RPL</span>
			</Link>

			<nav
				aria-label="Navigasi utama"
				className="flex items-center gap-2 sm:gap-7"
			>
				{[
					["#alur", "Alur"],
					["#aturan", "Aturan"],
					["#peran", "Peran"],
				].map(([href, label]) => (
					<a
						key={href}
						href={href}
						className={`hidden rounded-md text-sm font-medium text-[#101B2E]/75 hover:text-[#101B2E] sm:inline ${FOCUS}`}
					>
						{label}
					</a>
				))}
				<Link
					to="/sign-in"
					className={`inline-flex h-10 items-center rounded-full bg-[#101B2E] px-5 text-sm font-semibold text-white transition-colors hover:bg-[#1f3050] ${FOCUS}`}
				>
					Masuk
				</Link>
			</nav>
		</header>
	);
}

function LogoMark() {
	return (
		<svg width="28" height="28" viewBox="0 0 28 28" aria-hidden="true">
			<rect width="28" height="28" rx="7" fill="#2F4BFF" />
			<rect
				x="6"
				y="9"
				width="16"
				height="13"
				rx="2"
				fill="none"
				stroke="#fff"
				strokeWidth="2"
			/>
			<path
				d="M10 6.5v4M18 6.5v4M6 14h16"
				stroke="#fff"
				strokeWidth="2"
				strokeLinecap="round"
			/>
		</svg>
	);
}

/* ───────────── Hero ───────────── */

function Hero() {
	return (
		<section className="relative overflow-hidden">
			{/* kertas berpetak, memudar ke bawah */}
			<div
				aria-hidden
				className="absolute inset-0"
				style={{
					backgroundImage:
						"linear-gradient(to right, #101B2E14 1px, transparent 1px), linear-gradient(to bottom, #101B2E14 1px, transparent 1px)",
					backgroundSize: "36px 36px",
					maskImage: "linear-gradient(to bottom, #000 55%, transparent)",
					WebkitMaskImage: "linear-gradient(to bottom, #000 55%, transparent)",
				}}
			/>

			<div className="relative mx-auto grid max-w-6xl items-center gap-14 px-5 pb-24 pt-10 sm:px-8 lg:grid-cols-[minmax(0,1fr)_minmax(0,34rem)] lg:gap-10 lg:pt-16">
				<div>
					<h1 className="text-balance text-[clamp(2.5rem,7vw,4.9rem)] font-bold leading-[1.02] tracking-[-0.035em]">
						Jatah cuti jelas, jadwal tim tidak bentrok.
					</h1>
					<p className="mt-6 max-w-[54ch] text-lg leading-relaxed text-[#101B2E]/80">
						Karyawan mengajukan cuti dan melihat sisa jatahnya. Manager meninjau
						pengajuan timnya. HR dan Admin memantau semuanya dan mengunduh
						laporan.
					</p>

					<div className="mt-9 flex flex-wrap items-center gap-3">
						<Link
							to="/sign-in"
							className={`inline-flex h-12 items-center rounded-full bg-[#2F4BFF] px-8 text-base font-semibold text-white transition-colors hover:bg-[#2339d6] ${FOCUS}`}
						>
							Masuk
						</Link>
						<a
							href="#alur"
							className={`inline-flex h-12 items-center rounded-full border border-[#101B2E]/30 px-6 text-base font-semibold transition-colors hover:bg-[#101B2E]/5 ${FOCUS}`}
						>
							Lihat cara kerjanya
						</a>
					</div>

					<p className="mt-5 text-sm text-[#101B2E]/65">
						Gunakan akun yang diberikan Admin perusahaan Anda.
					</p>
				</div>

				<DemoCalendar />
			</div>
		</section>
	);
}

/* ───────────── Kalender contoh ───────────── */

const MONTHS = [
	"Januari",
	"Februari",
	"Maret",
	"April",
	"Mei",
	"Juni",
	"Juli",
	"Agustus",
	"September",
	"Oktober",
	"November",
	"Desember",
];
const WEEKDAYS = ["Sen", "Sel", "Rab", "Kam", "Jum", "Sab", "Min"];

type Tone = "approved" | "pending" | "clash";
type Leave = {
	who: string;
	label: string;
	from: number;
	to: number;
	lane: 0 | 1;
	tone: Tone;
};

// Contoh jadwal untuk bulan berjalan. Bayu bentrok dengan Dimas: Cuti Tahunan
// tidak boleh bertepatan antar rekan satu department.
const DEMO: Leave[] = [
	{
		who: "Rina",
		label: "disetujui",
		from: 6,
		to: 8,
		lane: 0,
		tone: "approved",
	},
	{
		who: "Dimas",
		label: "menunggu",
		from: 13,
		to: 16,
		lane: 0,
		tone: "pending",
	},
	{ who: "Bayu", label: "bentrok", from: 14, to: 15, lane: 1, tone: "clash" },
	{
		who: "Sari",
		label: "disetujui",
		from: 21,
		to: 23,
		lane: 0,
		tone: "approved",
	},
];

const BAR: Record<Tone, string> = {
	approved: "bg-[#0F7F5E] text-white",
	pending: "bg-[#F2C230] text-[#101B2E]",
	clash: "border border-dashed border-[#D3243B] bg-white text-[#D3243B]",
};

// Tanggal menurut WIB, sama di server dan di browser (tidak memicu mismatch hydration)
function jakartaToday() {
	const [y, m, d] = new Intl.DateTimeFormat("en-CA", {
		timeZone: "Asia/Jakarta",
	})
		.format(new Date())
		.split("-")
		.map(Number);
	return { y, m: m - 1, d };
}

function buildMonth(y: number, m: number) {
	const daysInMonth = new Date(Date.UTC(y, m + 1, 0)).getUTCDate();
	const offset = (new Date(Date.UTC(y, m, 1)).getUTCDay() + 6) % 7; // Senin = 0

	const cells: (number | null)[] = [
		...Array<null>(offset).fill(null),
		...Array.from({ length: daysInMonth }, (_, i) => i + 1),
	];
	while (cells.length % 7 !== 0) cells.push(null);

	const weeks: (number | null)[][] = [];
	for (let i = 0; i < cells.length; i += 7) weeks.push(cells.slice(i, i + 7));

	return { weeks, offset };
}

function DemoCalendar() {
	const { y, m, d: today } = jakartaToday();
	const { weeks, offset } = buildMonth(y, m);

	return (
		<figure className="relative mx-auto w-full max-w-[34rem]">
			<figcaption className="sr-only">
				Contoh kalender bulan ini: cuti Rina dan Sari disetujui, cuti Dimas
				menunggu keputusan, dan pengajuan Bayu bentrok dengan tanggal Dimas
				sehingga ditolak.
			</figcaption>

			<div aria-hidden="true" className="relative">
				{/* lembar-lembar di bawahnya */}
				<div className="absolute inset-x-4 -bottom-2 top-6 rounded-xl border border-[#101B2E]/25 bg-white" />
				<div className="absolute inset-x-8 -bottom-4 top-10 rounded-xl border border-[#101B2E]/15 bg-white" />

				<div className="relative rounded-xl border border-[#101B2E] bg-white px-3 pb-4 pt-8 sm:px-5">
					{/* cincin penjilid */}
					<div className="absolute inset-x-0 -top-3 flex justify-center gap-8 sm:gap-12">
						{[0, 1, 2, 3].map((n) => (
							<span
								key={n}
								className="h-6 w-2.5 rounded-full bg-[#101B2E] ring-2 ring-[#EDF1F7]"
							/>
						))}
					</div>

					<div className="mb-4 flex items-end justify-between">
						<div>
							<p className="text-3xl font-bold leading-none tracking-[-0.02em]">
								{MONTHS[m]}
							</p>
							<p className="mt-1 text-sm text-[#101B2E]/60">
								{y}, jadwal cuti tim
							</p>
						</div>
					</div>

					<div className="grid grid-cols-7 pb-1.5 text-xs font-semibold">
						{WEEKDAYS.map((w, i) => (
							<span
								key={w}
								className={`px-1.5 ${i === 6 ? "text-[#D3243B]" : "text-[#101B2E]/60"}`}
							>
								{w}
							</span>
						))}
					</div>

					{weeks.map((week, w) => {
						const weekStart = w * 7 - offset + 1; // nomor hari di kolom pertama

						return (
							<div
								key={weekStart}
								className="relative border-t border-[#101B2E]/12"
							>
								<div className="grid grid-cols-7">
									{week.map((day, c) => (
										<div
											key={`${weekStart}-${c.toString()}`}
											className="h-[4.25rem] p-1 sm:h-[4.75rem] sm:p-1.5"
										>
											{day && (
												<span
													className={`inline-flex size-6 items-center justify-center rounded-full text-xs font-semibold tabular-nums ${
														day === today
															? "bg-[#2F4BFF] text-white"
															: c === 6
																? "text-[#D3243B]"
																: "text-[#101B2E]/80"
													}`}
												>
													{day}
												</span>
											)}
										</div>
									))}
								</div>

								{/* batang cuti */}
								<div className="absolute inset-x-0 top-8 grid auto-rows-[1.25rem] grid-cols-7 gap-y-1 px-px">
									{DEMO.flatMap((leave, i) => {
										const segStart = Math.max(leave.from, weekStart);
										const segEnd = Math.min(leave.to, weekStart + 6);
										if (segStart > segEnd) return [];

										const startsHere = segStart === leave.from;
										const endsHere = segEnd === leave.to;

										return (
											<div
												key={`${leave.who}-${weekStart}`}
												className={`hcm-draw flex items-center overflow-hidden whitespace-nowrap px-1.5 text-[11px] font-semibold leading-none ${BAR[leave.tone]} ${startsHere ? "rounded-l-md" : ""} ${endsHere ? "rounded-r-md" : ""}`}
												style={{
													gridColumn: `${segStart - weekStart + 1} / span ${segEnd - segStart + 1}`,
													gridRow: leave.lane + 1,
													animationDelay: `${300 + i * 380}ms`,
												}}
											>
												{startsHere && (
													<>
														<span>{leave.who}</span>
														<span className="ml-1 font-normal opacity-90">
															{leave.label}
														</span>
													</>
												)}
											</div>
										);
									})}
								</div>
							</div>
						);
					})}

					{/* legenda */}
					<ul className="mt-4 flex flex-wrap gap-x-5 gap-y-2 border-t border-[#101B2E]/12 pt-3 text-xs text-[#101B2E]/75">
						<li className="flex items-center gap-1.5">
							<span className="size-3 rounded-sm bg-[#0F7F5E]" />
							Disetujui
						</li>
						<li className="flex items-center gap-1.5">
							<span className="size-3 rounded-sm bg-[#F2C230]" />
							Menunggu keputusan
						</li>
						<li className="flex items-center gap-1.5">
							<span className="size-3 rounded-sm border border-dashed border-[#D3243B]" />
							Bentrok, ditolak saat diajukan
						</li>
					</ul>
				</div>

				{/* stempel */}
				<div className="hcm-stamp pointer-events-none absolute -bottom-7 right-2 rounded-md border-[3px] border-[#D3243B] p-0.5 text-xl font-extrabold text-[#D3243B] mix-blend-multiply sm:-right-4">
					<span className="block rounded-[3px] border border-[#D3243B] px-2.5 py-0.5">
						Disetujui
					</span>
				</div>
			</div>
		</figure>
	);
}

/* ───────────── Alur persetujuan ───────────── */

const STEPS = [
	{
		role: "Staff",
		title: "Mengajukan",
		body: "Pilih jenis cuti dan tanggal. Jumlah hari kerja dan sisa jatah langsung dihitung.",
		soon: false,
	},
	{
		role: "Manager",
		title: "Meninjau",
		body: "Melihat jadwal rekan yang bertabrakan, lalu menyetujui, menolak, atau meminta revisi dengan catatan.",
		soon: false,
	},
	{
		role: "HR",
		title: "Memutuskan",
		body: "Memberi keputusan final. Cuti yang disetujui mengurangi jatah.",
		soon: true,
	},
];

function Alur() {
	return (
		<section id="alur" className="scroll-mt-6 border-t border-[#101B2E]/12">
			<div className="mx-auto max-w-6xl px-5 py-20 sm:px-8">
				<h2 className="max-w-[22ch] text-balance text-[clamp(1.75rem,3.6vw,2.6rem)] font-bold leading-[1.1] tracking-[-0.025em]">
					Dari pengajuan sampai keputusan
				</h2>

				<ol className="relative mt-12 grid md:grid-cols-3 md:gap-10">
					<span
						aria-hidden
						className="absolute bottom-3 left-[11px] top-3 w-px bg-[#101B2E]/25 md:hidden"
					/>
					<span
						aria-hidden
						className="absolute left-3 right-3 top-[11px] hidden h-px bg-[#101B2E]/25 md:block"
					/>

					{STEPS.map((s) => (
						<li
							key={s.role}
							className="relative pb-10 pl-10 last:pb-0 md:pb-0 md:pl-0 md:pt-12"
						>
							<span
								aria-hidden
								className={`absolute left-0 top-0 size-6 rounded-full ${
									s.soon
										? "border-2 border-[#2F4BFF] bg-[#EDF1F7]"
										: "bg-[#2F4BFF]"
								}`}
							/>
							<p className="flex items-center gap-2 text-sm font-semibold text-[#101B2E]/65">
								{s.role}
								{s.soon && (
									<span className="rounded-full border border-[#101B2E]/30 px-2 py-0.5 text-xs font-medium">
										Segera hadir
									</span>
								)}
							</p>
							<h3 className="mt-1 text-2xl font-bold tracking-[-0.02em]">
								{s.title}
							</h3>
							<p className="mt-2 max-w-[38ch] leading-relaxed text-[#101B2E]/80">
								{s.body}
							</p>
						</li>
					))}
				</ol>

				<p className="mt-12 max-w-[64ch] leading-relaxed text-[#101B2E]/75">
					Pengajuan manager langsung diputuskan HR. Jika diminta revisi, staff
					memperbaiki lalu mengajukan ulang, dan catatan sebelumnya tetap
					terlihat di riwayat.
				</p>
			</div>
		</section>
	);
}

/* ───────────── Aturan ───────────── */

const RULES = [
	{
		term: "Jatah dihitung otomatis",
		desc: "Sisa jatah adalah kuota dikurangi cuti yang terpakai dan yang masih menunggu keputusan, jadi tidak ada pengajuan ganda.",
	},
	{
		term: "Hanya hari kerja",
		desc: "Yang dipotong dari jatah hanya Senin sampai Jumat. Sabtu dan Minggu tidak dihitung.",
	},
	{
		term: "Cuti Tahunan tidak bertabrakan",
		desc: "Jika rekan satu department sudah mengajukan tanggal yang sama, pengajuan kedua langsung ditolak. Tanggal itu terbuka lagi bila pengajuan pertama ditolak atau dibatalkan.",
	},
	{
		term: "Setiap department punya manager",
		desc: "Department yang memiliki karyawan aktif wajib punya minimal satu manager aktif. Cuti antar-manager juga tidak boleh bentrok.",
	},
	{
		term: "Data sesuai kewenangan",
		desc: "Manager hanya melihat karyawan di department sendiri. Masuk dari perangkat baru otomatis mengeluarkan perangkat lama.",
	},
];

function Aturan() {
	return (
		<section
			id="aturan"
			className="scroll-mt-6 border-t border-[#101B2E]/12 bg-white"
		>
			<div className="mx-auto grid max-w-6xl gap-10 px-5 py-20 sm:px-8 lg:grid-cols-[minmax(0,22rem)_minmax(0,1fr)] lg:gap-16">
				<h2 className="text-balance text-[clamp(1.75rem,3.6vw,2.6rem)] font-bold leading-[1.1] tracking-[-0.025em]">
					Aturan yang menjaga jadwal tetap aman
				</h2>

				<dl>
					{RULES.map((r) => (
						<div
							key={r.term}
							className="grid gap-1 border-t border-[#101B2E]/15 py-5 first:border-t-0 first:pt-0 sm:grid-cols-[13rem_minmax(0,1fr)] sm:gap-6"
						>
							<dt className="font-bold">{r.term}</dt>
							<dd className="max-w-[60ch] leading-relaxed text-[#101B2E]/80">
								{r.desc}
							</dd>
						</div>
					))}
				</dl>
			</div>
		</section>
	);
}

/* ───────────── Peran ───────────── */

const ROLES = ["Staff", "Manager", "HR", "Admin"];
type Access = "ya" | "tim" | "semua" | "segera" | null;

const MATRIX: { feature: string; cells: Access[] }[] = [
	{
		feature: "Mengajukan cuti dan melihat sisa jatah",
		cells: ["ya", "ya", null, null],
	},
	{
		feature: "Meninjau pengajuan tahap pertama",
		cells: [null, "tim", null, null],
	},
	{
		feature: "Memutuskan pengajuan secara final",
		cells: [null, null, "segera", null],
	},
	{
		feature: "Memantau seluruh pengajuan cuti",
		cells: [null, "tim", "segera", "semua"],
	},
	{
		feature: "Laporan dan ekspor CSV",
		cells: [null, "tim", "segera", "semua"],
	},
	{
		feature: "Mengelola karyawan, department, dan jenis cuti",
		cells: [null, null, null, "semua"],
	},
];

const ACCESS_LABEL = { ya: "Ya", tim: "Tim", semua: "Semua", segera: "Segera" };

function AccessCell({ value }: { value: Access }) {
	if (!value) {
		return (
			<span className="text-[#101B2E]/30">
				<span aria-hidden="true">–</span>
				<span className="sr-only">Tidak tersedia</span>
			</span>
		);
	}

	const soon = value === "segera";
	return (
		<span
			className={`inline-flex items-center gap-1.5 font-medium ${soon ? "text-[#101B2E]/60" : ""}`}
		>
			<span
				aria-hidden="true"
				className={`size-2 rounded-full ${soon ? "border border-[#101B2E]/50" : "bg-[#2F4BFF]"}`}
			/>
			{ACCESS_LABEL[value]}
		</span>
	);
}

function Peran() {
	return (
		<section id="peran" className="scroll-mt-6 border-t border-[#101B2E]/12">
			<div className="mx-auto max-w-6xl px-5 py-20 sm:px-8">
				<h2 className="max-w-[24ch] text-balance text-[clamp(1.75rem,3.6vw,2.6rem)] font-bold leading-[1.1] tracking-[-0.025em]">
					Setiap peran punya ruang kerjanya sendiri
				</h2>

				<div className="mt-10 overflow-x-auto">
					<table className="w-full min-w-[40rem] border-collapse text-left text-sm">
						<caption className="sr-only">
							Akses fitur untuk setiap peran. Tim berarti hanya department
							sendiri.
						</caption>
						<thead>
							<tr className="border-b-2 border-[#101B2E]">
								<th scope="col" className="py-3 pr-4 font-semibold">
									Fitur
								</th>
								{ROLES.map((r) => (
									<th key={r} scope="col" className="px-3 py-3 font-semibold">
										{r}
									</th>
								))}
							</tr>
						</thead>
						<tbody>
							{MATRIX.map((row) => (
								<tr key={row.feature} className="border-b border-[#101B2E]/15">
									<th scope="row" className="py-4 pr-4 font-medium">
										{row.feature}
									</th>
									{row.cells.map((cell, i) => (
										<td key={ROLES[i]} className="px-3 py-4">
											<AccessCell value={cell} />
										</td>
									))}
								</tr>
							))}
						</tbody>
					</table>
				</div>

				<p className="mt-5 max-w-[64ch] text-sm leading-relaxed text-[#101B2E]/70">
					Tim berarti hanya karyawan di department manager tersebut. Fitur
					bertanda Segera masih dalam pengerjaan.
				</p>
			</div>
		</section>
	);
}

/* ───────────── Penutup ───────────── */

function Penutup() {
	return (
		<section className="bg-[#101B2E] text-white">
			<div className="mx-auto flex max-w-6xl flex-col items-start gap-8 px-5 py-20 sm:px-8 md:flex-row md:items-center md:justify-between">
				<div>
					<h2 className="max-w-[20ch] text-balance text-[clamp(1.75rem,3.6vw,2.6rem)] font-bold leading-[1.1] tracking-[-0.025em]">
						Masuk dan cek sisa cuti Anda
					</h2>
					<p className="mt-3 max-w-[48ch] leading-relaxed text-white/75">
						Akun dibuat oleh Admin perusahaan Anda. Belum punya akun? Hubungi
						Admin atau HR.
					</p>
				</div>

				<Link
					to="/sign-in"
					className="inline-flex h-12 shrink-0 items-center rounded-full bg-white px-8 text-base font-semibold text-[#101B2E] outline-none transition-colors hover:bg-[#EDF1F7] focus-visible:ring-2 focus-visible:ring-white focus-visible:ring-offset-2 focus-visible:ring-offset-[#101B2E]"
				>
					Masuk
				</Link>
			</div>
		</section>
	);
}

function Footer() {
	return (
		<footer className="bg-[#101B2E] text-sm text-white/60">
			<div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-3 border-t border-white/10 px-5 py-6 sm:px-8">
				<span className="font-semibold text-white">HCM RPL</span>
				<span>Dibangun dengan TanStack Start, Prisma, dan PostgreSQL.</span>
			</div>
		</footer>
	);
}
