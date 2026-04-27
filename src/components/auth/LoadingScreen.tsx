export function LoadingScreen() {
  return (
    <main className="login-screen">
      <section className="account-card">
        <span className="section-kicker">Loading</span>
        <h1>Проверяем доступ</h1>
        <p className="auth-hint">Секунду, сверяем с Supabase.</p>
      </section>
    </main>
  );
}
