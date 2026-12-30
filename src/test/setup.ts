import "@testing-library/jest-dom/vitest";
import { cleanup } from "@testing-library/react";
import { afterEach } from "vitest";

// tanpa `globals: true`, cleanup harus dipanggil sendiri
afterEach(() => cleanup());
