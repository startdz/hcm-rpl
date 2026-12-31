import "@testing-library/jest-dom/vitest";
import { cleanup } from "@testing-library/react";
import { afterEach, vi } from "vitest";

// jsdom belum mengimplementasikan scrollTo; router memanggilnya saat navigasi
window.scrollTo = vi.fn() as unknown as typeof window.scrollTo;

// Tanpa `globals: true`, Testing Library tidak membersihkan DOM otomatis
afterEach(() => {
	cleanup();
});
