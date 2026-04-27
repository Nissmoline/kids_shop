import { LogOut, ShoppingBag, UserRound } from "lucide-react";

type CustomerAccountPageProps = {
  email: string;
  onLogout: () => void;
};

export function CustomerAccountPage({ email, onLogout }: CustomerAccountPageProps) {
  return (
    <main className="login-screen">
      <section className="account-card">
        <div className="cms-card-title">
          <UserRound size={20} />
          <h1>Аккаунт покупателя</h1>
        </div>
        <p className="auth-hint">{email}</p>
        <div className="settings-grid account-settings">
          <div className="settings-row">
            <span>Статус</span>
            <strong>Покупатель</strong>
          </div>
          <div className="settings-row">
            <span>Заказы</span>
            <strong>Скоро</strong>
          </div>
        </div>
        <button className="secondary-action full" type="button">
          <ShoppingBag size={18} />
          Мои заказы
        </button>
        <button className="primary-action full" type="button" onClick={onLogout}>
          <LogOut size={18} />
          Выйти
        </button>
      </section>
    </main>
  );
}
