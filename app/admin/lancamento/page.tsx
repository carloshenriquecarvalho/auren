import type { Metadata } from "next";
import Navbar from "@/app/components/Navbar/Navbar";
import Footer from "@/app/components/Footer/Footer";
import { createSupabaseServerClient } from "@/app/lib/supabase/server";
import AdminClients from "./AdminClients";
import styles from "@/app/plano-de-lancamento/plano-de-lancamento.module.css";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Gestão de Acessos — Plano de Lançamento | AUREN Admin",
  robots: { index: false, follow: false },
};

export default async function AdminLancamentoPage() {
  const supabase = await createSupabaseServerClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  return (
    <>
      <Navbar />
      <main id="main-content" className={styles.page}>
        <AdminClients initialUserEmail={user?.email ?? null} />
      </main>
      <Footer />
    </>
  );
}
