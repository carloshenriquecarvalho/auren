import type { Metadata } from "next";
import Navbar from "@/app/components/Navbar/Navbar";
import Footer from "@/app/components/Footer/Footer";
import LoginForm from "./LoginForm";
import styles from "../plano-de-lancamento.module.css";

export const metadata: Metadata = {
  title: "Acesso Exclusivo — Plano de Lançamento Estratégico | AUREN",
  description:
    "Área exclusiva para clientes AUREN acessarem seu plano de lançamento estratégico personalizado.",
  robots: { index: false, follow: false },
};

export default function PlanoLancamentoLoginPage() {
  return (
    <>
      <Navbar />
      <main id="main-content" className={styles.page}>
        <LoginForm />
      </main>
      <Footer />
    </>
  );
}
