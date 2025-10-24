import React from "react";
import { Mail, Lock } from "lucide-react";
import { Field, Input, Button } from "../../components/ui";
import { InputPassword } from "../../components/ui/InputPassword";

export type LoginValue = { email: string; password: string; remember?: boolean };

export function LoginForm({
	value,
	onChange,
	onSubmit,
	loading = false,
}: {
	value: LoginValue;
	onChange: (next: LoginValue) => void;
	onSubmit: (e: React.FormEvent) => void;
	loading?: boolean;
}) {
	return (
		<form onSubmit={onSubmit} className="p-8 space-y-5">
			<Field
				label={
					<>
						<Mail className="w-4 h-4 text-info" /> Email
					</>
				}
			>
				<Input
					type="email"
					value={value.email}
					onChange={(e) => onChange({ ...value, email: e.target.value })}
					placeholder="you@example.com"
					required
					autoComplete="email"
				/>
			</Field>

			<Field
				label={
					<>
						<Lock className="w-4 h-4 text-accent" /> Password
					</>
				}
			>
				<InputPassword
					value={value.password}
					onChange={(e) => onChange({ ...value, password: e.currentTarget.value })}
					placeholder="••••••••"
					required
					minLength={8}
					autoComplete="current-password"
				/>
			</Field>

			<div className="flex items-center justify-between text-sm">
				<label className="inline-flex items-center gap-2 cursor-pointer">
					<input
						type="checkbox"
						className="w-4 h-4 rounded border-border bg-surface"
						checked={!!value.remember}
						onChange={(e) => onChange({ ...value, remember: e.target.checked })}
					/>
					<span className="text-muted">Remember me</span>
				</label>
				<button type="button" className="text-brand hover:underline">
					Forgot password?
				</button>
			</div>

			<Button variant="gradientMagenta" fullWidth disabled={loading}>
				{loading ? "Logging in…" : "Login"}
			</Button>
		</form>
	);
}
