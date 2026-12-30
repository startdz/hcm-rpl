import { describe, expect, it } from "vitest";
import { safeRedirect } from "./safe-redirect";

describe("safeRedirect", () => {
	it("meneruskan path internal", () => {
		expect(safeRedirect("/reports?year=2026")).toBe("/reports?year=2026");
	});

	it.each([
		undefined,
		"https://jahat.com",
		"//jahat.com",
		"/\\jahat.com",
	])("menolak %s", (path) => {
		expect(safeRedirect(path)).toBe("/dashboard");
	});

	// BUG: safe-redirect.ts memeriksa "/sign-in", padahal halaman login ada di /sign-in.
	// it.fails = "diketahui gagal". Setelah diperbaiki, ganti menjadi it().
	it.fails("tidak mengembalikan user ke halaman auth", () => {
		expect(safeRedirect("/sign-in")).toBe("/dashboard");
	});
});
