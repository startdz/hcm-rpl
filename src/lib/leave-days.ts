const DAY_MS = 86_400_000;

export const toUtcDate = (ymd: string) => new Date(`${ymd}T00:00:00.000Z`);
export const toYmd = (d: Date) => d.toISOString().slice(0, 10);

// Hanya Senin–Jumat. Hari libur nasional belum diperhitungkan.
export const countWorkingDays = (startYmd: string, endYmd: string) => {
	let count = 0;
	const end = toUtcDate(endYmd).getTime();
	for (let t = toUtcDate(startYmd).getTime(); t <= end; t += DAY_MS) {
		const dow = new Date(t).getUTCDay(); // 0 = Minggu, 6 = Sabtu
		if (dow !== 0 && dow !== 6) count++;
	}
	return count;
};
