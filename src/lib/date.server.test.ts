import { afterEach, describe, expect, it, vi } from "vitest";
import { todayJakarta } from "./date.server";

describe("todayJakarta", () => {
	afterEach(() => vi.useRealTimers());

	it("sudah ganti hari di WIB walau UTC belum", () => {
		vi.useFakeTimers();
		vi.setSystemTime(new Date("2026-12-31T17:30:00Z")); // 1 Jan 2027 00:30 WIB

		expect(todayJakarta().toISOString()).toBe("2027-01-01T00:00:00.000Z");
	});
});
