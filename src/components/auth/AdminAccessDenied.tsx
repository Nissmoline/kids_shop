import { LockKeyhole, LogOut } from "lucide-react";

type AdminAccessDeniedProps = {
  email: string;
  adminError: string | null;
  onLogout: () => void;
};

export function AdminAccessDenied({ email, adminError, onLogout }: AdminAccessDeniedProps) {
  return (
    <main className="login-screen">
      <section className="account-card">
        <div className="cms-card-title">
          <LockKeyhole size={20} />
          <h1>Нет доступа к CMS</h1>
        </div>
        <p className="auth-hint">
          Вы вошли как {email}, но этот пользователь не добавлен в список администраторов.
        </p>
        {adminError && <p className="auth-warning">{adminError}</p>}
        <button className="primary-action full" type="button" onClick={onLogout}>
          <LogOut size={18} />
          Выйти и сменить аккаунт
        </button>
      </section>
    </main>
  );
}
