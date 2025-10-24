import React from "react";
import { Mail, Lock, User } from "lucide-react";
import { Field, Input, Button } from "../../components/ui";
import { InputPassword } from "../../components/ui/InputPassword";

export type SignupValue = { name: string; email: string; password: string; agree?: boolean };

export function SignupForm({
	value,
	onChange,
	onSubmit,
	loading = false,
}: {
	value: SignupValue;
	onChange: (next: SignupValue) => void;
	onSubmit: (e: React.FormEvent) => void;
	loading?: boolean;
}) {
	return (
		<form onSubmit={onSubmit} className="p-8 space-y-5">
			<Field
				label={
					<>
						<User className="w-4 h-4 text-success" /> Full Name
					</>
				}
			>
				<Input
					value={value.name}
					onChange={(e) => onChange({ ...value, name: e.target.value })}
					placeholder="John Doe"
					required
					autoComplete="name"
				/>
			</Field>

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
					autoComplete="new-password"
				/>
			</Field>

			<label className="flex items-start gap-2 text-sm cursor-pointer">
				<input
					type="checkbox"
					required
					className="w-4 h-4 mt-1 rounded border-border bg-surface"
					checked={!!value.agree}
					onChange={(e) => onChange({ ...value, agree: e.target.checked })}
				/>
				<span className="text-muted">
					I agree to the <span className="text-brand hover:underline">Terms</span> &{" "}
					<span className="text-brand hover:underline">Privacy</span>
				</span>
			</label>

			<Button type="submit" variant="gradientMagenta" fullWidth disabled={loading}>
				{loading ? "Creating…" : "Create Account"}
			</Button>
		</form>
	);
}
