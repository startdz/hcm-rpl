import bcrypt from "bcryptjs";
import { prisma } from "#/db";
import type { Prisma } from "#/generated/prisma/client";
import { AppError } from "#/lib/app-error";
import {
	generateRefreshToken,
	hashToken,
	REFRESH_TOKEN_MAX_AGE,
	signAccessToken,
} from "#/lib/token.server";
import type {
	AuthSessionFieldInput,
	LoginFieldInput,
} from "#/schemas/schema.auth";

type LoginMeta = { ip: string | null; userAgent: string | null };

// dipakai supaya waktu respon sama, baik email ada maupun tidak
const DUMMY_HASH = bcrypt.hashSync("dummy-password", 10);

type LogoutInput = {
	session_id?: string;
	user_id?: string;
	refresh_token?: string;
};

// Repository tidak pakai try-catch: cukup throw AppError,
// server function / mutation yang menangani.
export const loginRepoFn = async (values: LoginFieldInput, meta: LoginMeta) => {
	const user = await prisma.user.findUnique({
		where: { email: values.email.trim().toLowerCase() },
		include: {
			employee: {
				select: {
					id: true,
					first_name: true,
					last_name: true,
					is_active: true,
					department_id: true,
				},
			},
		},
	});

	const isValid = await bcrypt.compare(
		values.password,
		user?.password_hash ?? DUMMY_HASH,
	);

	if (!user || !isValid) {
		throw new AppError("INVALID_CREDENTIALS", "Email atau password salah", 401);
	}

	if (!user.is_active || !user.employee.is_active) {
		throw new AppError("ACCOUNT_INACTIVE", "Akun tidak aktif", 403);
	}

	const refreshToken = generateRefreshToken();

	// 1 user = 1 session: hapus session lama, buat baru (id berubah).
	// Device sebelumnya otomatis hangus karena sid di JWT-nya tidak ada lagi.
	const session = await prisma.$transaction(async (tx) => {
		await tx.session.deleteMany({ where: { user_id: user.id } });
		return tx.session.create({
			data: {
				user_id: user.id,
				refresh_token_hash: hashToken(refreshToken),
				ip: meta.ip,
				user_agent: meta.userAgent,
				expires_at: new Date(Date.now() + REFRESH_TOKEN_MAX_AGE * 1000),
			},
		});
	});

	const accessToken = await signAccessToken({ sid: session.id, uid: user.id });

	return {
		accessToken,
		refreshToken,
		user: {
			id: user.id,
			email: user.email,
			username: user.username,
			role: user.role,
			employee_id: user.employee.id,
			full_name: [user.employee.first_name, user.employee.last_name]
				.filter(Boolean)
				.join(" "),
			department_id: user.employee.department_id,
		},
	};
};

export const currentUserRepoFn = async (values: AuthSessionFieldInput) => {
	const session = await prisma.session.findUnique({
		where: {
			id: values.session_id,
			user_id: values.user_id,
		},
		include: {
			user: {
				select: {
					id: true,
					email: true,
					username: true,
					role: true,
					is_active: true,
					employee: {
						select: {
							id: true,
							first_name: true,
							last_name: true,
							department_id: true,
							is_active: true,
						},
					},
				},
			},
		},
	});

	// Session tidak ada: sudah di-revoke (login di device lain) atau logout
	if (!session) {
		throw new AppError("UNAUTHORIZED", "User login tidak ditemukan", 401);
	}

	// Bug sebelumnya: `if (session.expires_at)` selalu true selama kolomnya terisi
	if (session.expires_at < new Date()) {
		throw new AppError(
			"UNAUTHORIZED",
			"Sesi user telah habis. Silahkan login kembali",
			401,
		);
	}

	// Akun dinonaktifkan setelah login
	if (!session.user.is_active || !session.user.employee.is_active) {
		throw new AppError("UNAUTHORIZED", "Akun tidak aktif", 403);
	}

	const { user } = session;

	return {
		results: {
			id: user.id,
			email: user.email,
			username: user.username,
			role: user.role,
			employee_id: user.employee.id,
			department_id: user.employee.department_id,
			full_name: [user.employee.first_name, user.employee.last_name]
				.filter(Boolean)
				.join(" "),
		},
	};
};

export const logoutRepoFn = async (values: LogoutInput) => {
	const conditions: Prisma.SessionWhereInput[] = [];

	// dari access token yang valid
	if (values.session_id && values.user_id) {
		conditions.push({ id: values.session_id, user_id: values.user_id });
	}

	// fallback jika access token sudah kedaluwarsa
	if (values.refresh_token) {
		conditions.push({ refresh_token_hash: hashToken(values.refresh_token) });
	}

	if (conditions.length === 0) return { deleted: 0 };

	const { count } = await prisma.session.deleteMany({
		where: { OR: conditions },
	});

	return { deleted: count };
};
