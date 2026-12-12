export function FieldError({ errors }: { errors: unknown[] }) {
	const message = errors
		.map((e) =>
			typeof e === "string" ? e : (e as { message?: string })?.message,
		)
		.filter(Boolean)[0];

	return message ? <p className="text-destructive text-sm">{message}</p> : null;
}
