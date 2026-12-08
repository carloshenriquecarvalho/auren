import type { Metadata } from "next";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import Navbar from "@/app/components/Navbar/Navbar";
import Footer from "@/app/components/Footer/Footer";
import { createSupabaseServerClient } from "@/app/lib/supabase/server";
import { CLIENT_SESSION_COOKIE } from "@/app/lib/launchConstants";
import LoginForm from "./LoginForm";
import styles from "../plano-de-lancamento.module.css";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Acesso Exclusivo — Plano de Lançamento Estratégico | AUREN",
  description:
    "Área exclusiva para clientes AUREN acessarem seu plano de lançamento estratégico personalizado.",
  robots: { index: false, follow: false },
};

export default async function PlanoLancamentoLoginPage() {
  const cookieStore = await cookies();
  const token = cookieStore.get(CLIENT_SESSION_COOKIE)?.value;

  if (token) {
    const supabase = await createSupabaseServerClient();
    const { data, error } = await supabase.rpc("auren_launch_get_portal", {
      p_token: token,
    });
    const payload = data as { ok?: boolean } | null;
    if (!error && payload?.ok) {
      redirect("/plano-de-lancamento");
    }
  }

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
