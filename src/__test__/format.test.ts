import { describe, expect, it } from "vitest";
import { formatDate, formatDateTime } from "#/lib/format";

describe("formatDate (kolom @db.Date, zona UTC)", () => {
	it("tanggal tidak bergeser", () => {
		expect(formatDate(new Date("2026-01-12T00:00:00.000Z"))).toBe(
			"12 Jan 2026",
		);
		expect(formatDate("2026-12-31T00:00:00.000Z")).toBe("31 Des 2026");
	});
});

describe("formatDateTime (zona WIB)", () => {
	it("17:30 UTC sudah menjadi hari berikutnya di WIB", () => {
		expect(formatDateTime(new Date("2026-01-12T17:30:00.000Z"))).toContain(
			"13 Jan 2026",
		);
	});

	it("masih hari yang sama sebelum 17:00 UTC", () => {
		expect(formatDateTime(new Date("2026-01-12T16:59:00.000Z"))).toContain(
			"12 Jan 2026",
		);
	});
});
