import z from "zod";

export const AuthBaseSchema = z.object({
	email: z.email().min(1, { error: "Email Wajib diisi" }),
	password: z.string().min(1, { error: "Password Wajib diisi" }),
	username: z.string().min(1, { error: "Username wajib diisi" }),
});

export const LoginSchema = AuthBaseSchema.omit({
	username: true,
});

export type LoginFieldInput = z.infer<typeof LoginSchema>;

export const AuthSessionSchema = z.object({
	user_id: z.uuid(),
	session_id: z.uuid(),
});

export type AuthSessionFieldInput = z.infer<typeof AuthSessionSchema>;
