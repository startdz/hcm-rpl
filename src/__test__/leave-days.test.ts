import { describe, expect, it } from "vitest";
import { countWorkingDays, toUtcDate, toYmd } from "#/lib/leave-days";

// 2026-12-14 adalah hari Senin
describe("countWorkingDays", () => {
	it("menghitung Senin-Jumat dalam satu minggu", () => {
		expect(countWorkingDays("2026-12-14", "2026-12-18")).toBe(5);
	});

	it("tidak menghitung Sabtu dan Minggu", () => {
		expect(countWorkingDays("2026-12-14", "2026-12-20")).toBe(5);
	});

	it("rentang yang hanya berisi akhir pekan = 0", () => {
		expect(countWorkingDays("2026-12-19", "2026-12-20")).toBe(0);
	});

	it("Jumat sampai Senin = 2 hari kerja", () => {
		expect(countWorkingDays("2026-12-18", "2026-12-21")).toBe(2);
	});

	it("satu hari kerja = 1", () => {
		expect(countWorkingDays("2026-12-16", "2026-12-16")).toBe(1);
	});

	it("dua minggu penuh = 10", () => {
		expect(countWorkingDays("2026-12-14", "2026-12-25")).toBe(10);
	});

	it("tanggal selesai sebelum mulai = 0", () => {
		expect(countWorkingDays("2026-12-18", "2026-12-14")).toBe(0);
	});
});

describe("toUtcDate / toYmd", () => {
	it("bolak-balik tanpa bergeser tanggal", () => {
		expect(toYmd(toUtcDate("2026-01-01"))).toBe("2026-01-01");
		expect(toYmd(toUtcDate("2026-12-31"))).toBe("2026-12-31");
	});
});
