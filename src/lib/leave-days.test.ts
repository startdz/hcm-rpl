import { describe, expect, it } from "vitest";
import { countWorkingDays } from "./leave-days";

describe("countWorkingDays", () => {
	it.each([
		["Senin - Jumat", "2026-12-07", "2026-12-11", 5],
		["melewati akhir pekan", "2026-12-11", "2026-12-14", 2],
		["hanya akhir pekan", "2026-12-12", "2026-12-13", 0],
		["satu hari kerja", "2026-12-09", "2026-12-09", 1],
		["tanggal terbalik", "2026-12-11", "2026-12-07", 0],
	])("%s", (_, start, end, expected) => {
		expect(countWorkingDays(start, end)).toBe(expected);
	});
});
