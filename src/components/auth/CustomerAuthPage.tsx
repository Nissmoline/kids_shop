import { useState } from "react";
import type { FormEvent } from "react";
import { ArrowRight, LogIn, UserPlus } from "lucide-react";
import type { AuthActionResult } from "../../hooks/useAuth";

type CustomerAuthPageProps = {
  onSignIn: (email: string, password: string) => Promise<AuthActionResult>;
  onSignUp: (email: string, password: string) => Promise<AuthActionResult>;
  onSuccess: () => void;
  onNotice: (message: string) => void;
};

export function CustomerAuthPage({ onSignIn, onSignUp, onSuccess, onNotice }: CustomerAuthPageProps) {
  const [mode, setMode] = useState<"login" | "register">("login");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setIsSubmitting(true);

    const result =
      mode === "login" ? await onSignIn(email, password) : await onSignUp(email, password);

    setIsSubmitting(false);
    if (result.message) onNotice(result.message);
    if (result.ok) onSuccess();
  }

  return (
    <main className="login-screen">
      <form className="login-box" onSubmit={handleSubmit}>
        <div className="cms-card-title">
          {mode === "login" ? <LogIn size={20} /> : <UserPlus size={20} />}
          <h1>{mode === "login" ? "Вход покупателя" : "Регистрация покупателя"}</h1>
        </div>

        <div className="auth-mode-toggle" aria-label="Auth mode">
          <button
            className={mode === "login" ? "active" : ""}
            type="button"
            onClick={() => setMode("login")}
          >
            Войти
          </button>
          <button
            className={mode === "register" ? "active" : ""}
            type="button"
            onClick={() => setMode("register")}
          >
            Создать аккаунт
          </button>
        </div>

        <label>
          Email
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
            autoComplete={mode === "login" ? "current-password" : "new-password"}
            minLength={6}
            required
          />
        </label>

        <button className="primary-action full" type="submit" disabled={isSubmitting}>
          {isSubmitting ? "Подождите" : mode === "login" ? "Войти" : "Зарегистрироваться"}
          <ArrowRight size={18} />
        </button>
      </form>
    </main>
  );
}
