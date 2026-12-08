"use client";

import { useState } from "react";
import Link from "next/link";
import styles from "../plano-de-lancamento.module.css";

export default function LoginForm() {
  const [email, setEmail] = useState("");
  const [accessCode, setAccessCode] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (loading) return;
    setError(null);
    setLoading(true);

    const controller = new AbortController();
    const timeoutId = window.setTimeout(() => controller.abort(), 20000);

    try {
      const res = await fetch("/api/launch/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "same-origin",
        body: JSON.stringify({ email, accessCode }),
        signal: controller.signal,
      });

      const data = await res.json();
      if (!res.ok || !data.ok) {
        setError(data.error || "Não foi possível entrar. Verifique seus dados.");
        setLoading(false);
        return;
      }

      // Navegação completa evita conflito entre Router Cache (redirect pré-login) e router.refresh()
      window.location.assign("/plano-de-lancamento");
    } catch (err) {
      if (err instanceof DOMException && err.name === "AbortError") {
        setError("A validação demorou mais que o esperado. Tente novamente.");
      } else {
        setError("Erro de conexão ao validar seu acesso. Tente novamente.");
      }
      setLoading(false);
    } finally {
      window.clearTimeout(timeoutId);
    }
  }

  return (
    <section className={styles.loginSection} aria-labelledby="login-title">
      <div className={styles.loginCard}>
        <span className="section-label">Acesso Exclusivo • Clientes AUREN</span>
        <h1 id="login-title" className={styles.loginTitle}>
          Plano de Lançamento Estratégico
        </h1>
        <p className={styles.loginSub}>
          Área reservada para clientes que adquiriram uma tecnologia AUREN. Entre
          com o e-mail cadastrado e o código de acesso enviado pelo seu consultor.
        </p>

        {error && (
          <div className={styles.errorBox} role="alert">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit}>
          <div className={styles.formGroup}>
            <label htmlFor="client-email" className={styles.label}>
              E-mail cadastrado
            </label>
            <input
              id="client-email"
              type="email"
              required
              autoComplete="email"
              placeholder="dra.nome@clinica.com.br"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className={styles.input}
            />
          </div>

          <div className={styles.formGroup}>
            <label htmlFor="client-code" className={styles.label}>
              Código de Acesso AUREN
            </label>
            <input
              id="client-code"
              type="text"
              required
              placeholder="Ex.: AUREN-7K9M"
              value={accessCode}
              onChange={(e) => setAccessCode(e.target.value.toUpperCase())}
              className={styles.input}
            />
          </div>

          <button
            type="submit"
            disabled={loading}
            className={`${styles.primaryBtn} ${styles.fullWidth}`}
          >
            {loading ? "Validando acesso..." : "Acessar meu Plano de Lançamento"}
          </button>
        </form>

        <div className={styles.loginHelp}>
          <p>
            Acabou de comprar sua tecnologia e ainda não recebeu seu código?{" "}
            <a
              href="https://wa.me/556193322477?text=Ol%C3%A1!%20Comprei%20um%20equipamento%20com%20a%20AUREN%20e%20gostaria%20do%20meu%20c%C3%B3digo%20de%20acesso%20ao%20Plano%20de%20Lan%C3%A7amento."
              target="_blank"
              rel="noopener noreferrer"
              className={styles.inlineLink}
            >
              Solicitar pelo WhatsApp da AUREN
            </a>
          </p>
          <p>
            Equipe interna AUREN?{" "}
            <Link href="/admin/lancamento" className={styles.inlineLink}>
              Gerenciar acessos de clientes
            </Link>
          </p>
        </div>
      </div>
    </section>
  );
}
