import {
	type ErrorComponentProps,
	Link,
	useRouter,
} from "@tanstack/react-router";
import "@fontsource-variable/instrument-sans";

const FONT = '"Instrument Sans Variable", ui-sans-serif, system-ui, sans-serif';

const FOCUS =
	"outline-none focus-visible:ring-2 focus-visible:ring-[#2F4BFF] focus-visible:ring-offset-2 focus-visible:ring-offset-[#EDF1F7]";

const PRIMARY = `inline-flex h-12 items-center rounded-full bg-[#2F4BFF] px-8 text-base font-semibold text-white transition-colors hover:bg-[#2339d6] ${FOCUS}`;
const SECONDARY = `inline-flex h-12 items-center rounded-full border border-[#101B2E]/30 px-6 text-base font-semibold transition-colors hover:bg-[#101B2E]/5 ${FOCUS}`;

function Shell({
	stamp,
	title,
	children,
}: {
	stamp: string;
	title: string;
	children: React.ReactNode;
}) {
	return (
		<main
			className="flex min-h-screen items-center bg-[#EDF1F7] px-5 py-16 text-[#101B2E] antialiased sm:px-8"
			style={{ fontFamily: FONT }}
		>
			<div className="mx-auto w-full max-w-2xl">
				{/* stempel, sama dengan yang di homepage */}
				<div
					aria-hidden="true"
					className="mb-8 inline-block -rotate-6 rounded-md border-[3px] border-[#D3243B] p-0.5 text-lg font-extrabold text-[#D3243B] mix-blend-multiply"
				>
					<span className="block rounded-[3px] border border-[#D3243B] px-2.5 py-0.5">
						{stamp}
					</span>
				</div>

				<h1 className="text-balance text-[clamp(2.2rem,6vw,3.8rem)] font-bold leading-[1.05] tracking-[-0.03em]">
					{title}
				</h1>

				{children}
			</div>
		</main>
	);
}

/* ───────────── 404 ───────────── */

export function NotFoundPage() {
	const router = useRouter();

	return (
		<Shell stamp="Tidak ditemukan" title="Halaman ini tidak ada">
			<p className="mt-5 max-w-[52ch] text-lg leading-relaxed text-[#101B2E]/80">
				Alamat yang Anda buka tidak cocok dengan halaman mana pun. Periksa
				penulisannya, atau mulai dari beranda.
			</p>

			<div className="mt-9 flex flex-wrap gap-3">
				<Link to="/" className={PRIMARY}>
					Ke beranda
				</Link>
				<button
					type="button"
					onClick={() => router.history.back()}
					className={SECONDARY}
				>
					Kembali
				</button>
			</div>
		</Shell>
	);
}

/* ───────────── Error ───────────── */

export function ErrorPage({ error, info, reset }: ErrorComponentProps) {
	const router = useRouter();

	// Rincian teknis hanya tampil saat development; di production pesan error
	// tidak ditampilkan agar detail internal tidak bocor ke pengguna.
	const isDev = import.meta.env.DEV;
	// `error` bertipe unknown: persempit sebelum dipakai
	const message = error instanceof Error ? error.message : String(error);
	const stack = error instanceof Error ? error.stack : undefined;

	return (
		<Shell stamp="Terjadi kesalahan" title="Ada yang tidak berjalan semestinya">
			<p className="mt-5 max-w-[52ch] text-lg leading-relaxed text-[#101B2E]/80">
				Halaman ini gagal dimuat. Coba lagi. Jika tetap muncul, hubungi Admin
				dan sebutkan apa yang sedang Anda lakukan.
			</p>

			<div className="mt-9 flex flex-wrap gap-3">
				<button
					type="button"
					onClick={() => {
						reset();
						router.invalidate();
					}}
					className={PRIMARY}
				>
					Coba lagi
				</button>
				<Link to="/" className={SECONDARY}>
					Ke beranda
				</Link>
			</div>

			{isDev && (
				<details
					open
					className="mt-10 rounded-lg border border-[#101B2E]/20 bg-white p-4 text-sm"
				>
					<summary className="cursor-pointer font-semibold">
						Detail untuk developer
					</summary>
					<p className="mt-3 wrap-break-word font-mono text-[#D3243B]">
						{message}
					</p>
					<pre className="mt-3 max-h-72 overflow-auto whitespace-pre-wrap text-xs text-[#101B2E]/75">
						{info?.componentStack ?? stack}
					</pre>
				</details>
			)}
		</Shell>
	);
}

export function PendingPage() {
	return (
		<output
			aria-live="polite"
			className="flex min-h-[40vh] items-center justify-center gap-3 text-[#101B2E]/70"
			style={{ fontFamily: FONT }}
		>
			<span
				aria-hidden="true"
				className="size-5 rounded-full border-2 border-[#2F4BFF]/25 border-t-[#2F4BFF] motion-safe:animate-spin"
			/>
			<span className="text-sm font-medium">Memuat halaman...</span>
		</output>
	);
}
