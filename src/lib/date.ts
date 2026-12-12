const TZ = "Asia/Jakarta";

// Tanggal hari ini (WIB) sebagai tengah malam UTC, cocok dengan kolom @db.Date
export const todayInJakarta = () => {
	const ymd = new Intl.DateTimeFormat("en-CA", { timeZone: TZ }).format(
		new Date(),
	);
	return new Date(`${ymd}T00:00:00.000Z`);
};

// untuk kolom @db.Date (disimpan sebagai tengah malam UTC)
export const formatDate = (d: Date) =>
	d.toLocaleDateString("id-ID", {
		day: "numeric",
		month: "short",
		year: "numeric",
		timeZone: "UTC",
	});

// untuk kolom timestamptz (created_at, dll)
export const formatTimestamp = (d: Date) =>
	d.toLocaleDateString("id-ID", {
		day: "numeric",
		month: "short",
		year: "numeric",
		timeZone: TZ,
	});

export const monthLabel = (month: number) =>
	new Date(Date.UTC(2000, month - 1, 1)).toLocaleDateString("id-ID", {
		month: "short",
		timeZone: "UTC",
	});

// awal bulan (WIB) sebagai instan UTC, untuk filter kolom timestamptz
export const startOfMonthJakarta = (today: Date) =>
	new Date(
		Date.UTC(today.getUTCFullYear(), today.getUTCMonth(), 1) -
			7 * 60 * 60 * 1000,
	);

export const formatDateTime = (d: Date) =>
	d.toLocaleString("id-ID", {
		day: "numeric",
		month: "short",
		year: "numeric",
		hour: "2-digit",
		minute: "2-digit",
		timeZone: TZ,
	});
