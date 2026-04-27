import { useState } from "react";
import type { FormEvent } from "react";
import { ArrowRight, LockKeyhole } from "lucide-react";
import type { AuthActionResult } from "../../hooks/useAuth";

type AdminAuthPageProps = {
  onSignIn: (email: string, password: string) => Promise<AuthActionResult>;
  onNotice: (message: string) => void;
};

export function AdminAuthPage({ onSignIn, onNotice }: AdminAuthPageProps) {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setIsSubmitting(true);
    const result = await onSignIn(email, password);
    setIsSubmitting(false);
    if (result.message) onNotice(result.message);
  }

  return (
    <main className="login-screen">
      <form className="login-box" onSubmit={handleSubmit}>
        <div className="cms-card-title">
          <LockKeyhole size={20} />
          <h1>Вход администратора</h1>
        </div>
        <p className="auth-hint">
          Этот вход только для CMS. Покупательский аккаунт не дает доступ к управлению магазином.
        </p>
        <label>
          Admin email
          <input
            type="email"
            value={email}
            onChange={(event) => setEmail(event.target.value)}
            autoComplete="email"
            required
          />
        </label>
        <label>
          Пароль
          <input
            type="password"
            value={password}
            onChange={(event) => setPassword(event.target.value)}
            autoComplete="current-password"
            required
          />
        </label>
        <button className="primary-action full" type="submit" disabled={isSubmitting}>
          {isSubmitting ? "Проверяем" : "Войти в CMS"}
          <ArrowRight size={18} />
        </button>
      </form>
    </main>
  );
}
