import { beforeEach, describe, expect, it, vi } from "vitest";
import { prisma } from "#/db";
import type { AuthUser } from "#/lib/auth.server";
import { cancelMyLeaveRequestRepoFn } from "./repo.my-leave";

// Prisma diganti mock: tidak butuh database
vi.mock("#/db", () => ({
	prisma: { leaveRequest: { updateMany: vi.fn(), findFirst: vi.fn() } },
}));

const user = { employee_id: "emp-1" } as AuthUser;

describe("cancelMyLeaveRequestRepoFn", () => {
	beforeEach(() => vi.resetAllMocks());

	it("membatalkan hanya pengajuan milik sendiri yang masih menunggu", async () => {
		vi.mocked(prisma.leaveRequest.updateMany).mockResolvedValue({ count: 1 });

		await expect(cancelMyLeaveRequestRepoFn("req-1", user)).resolves.toEqual({
			id: "req-1",
		});
		expect(prisma.leaveRequest.updateMany).toHaveBeenCalledWith({
			where: {
				id: "req-1",
				employee_id: "emp-1",
				status: { in: ["PENDING_MANAGER", "PENDING_HR", "REVISION"] },
			},
			data: { status: "CANCELLED" },
		});
	});

	it.each([
		["404 bila bukan milik sendiri", null, 404],
		["409 bila sudah diproses", { id: "req-1" }, 409],
	])("%s", async (_, found, statusCode) => {
		vi.mocked(prisma.leaveRequest.updateMany).mockResolvedValue({ count: 0 });
		vi.mocked(prisma.leaveRequest.findFirst).mockResolvedValue(found as never);

		await expect(
			cancelMyLeaveRequestRepoFn("req-1", user),
		).rejects.toMatchObject({ statusCode });
	});
});
