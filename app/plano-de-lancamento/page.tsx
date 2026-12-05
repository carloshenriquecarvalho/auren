import type { Metadata } from "next";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import Navbar from "@/app/components/Navbar/Navbar";
import Footer from "@/app/components/Footer/Footer";
import WhatsAppFloat from "@/app/components/WhatsAppFloat/WhatsAppFloat";
import { createSupabaseServerClient } from "@/app/lib/supabase/server";
import { CLIENT_SESSION_COOKIE } from "@/app/lib/launchConstants";
import { LaunchClientRecord, SavedLaunchPlanRecord } from "@/app/lib/launchPlanTypes";
import LaunchPortal from "./LaunchPortal";
import styles from "./plano-de-lancamento.module.css";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Plano de Lançamento Estratégico — Portal do Cliente | AUREN",
  description:
    "Personalize e baixe em PDF o cronograma estratégico de lançamento da tecnologia adquirida com a AUREN.",
  robots: { index: false, follow: false },
};

export default async function PlanoLancamentoPage() {
  const cookieStore = await cookies();
  const token = cookieStore.get(CLIENT_SESSION_COOKIE)?.value;

  if (!token) {
    redirect("/plano-de-lancamento/login");
  }

  const supabase = await createSupabaseServerClient();
  const { data, error } = await supabase.rpc("auren_launch_get_portal", {
    p_token: token,
  });

  const payload = data as {
    ok?: boolean;
    client?: LaunchClientRecord;
    plans?: SavedLaunchPlanRecord[];
  } | null;

  if (error || !payload?.ok || !payload.client) {
    redirect("/plano-de-lancamento/login");
  }

  return (
    <>
      <Navbar />
      <main id="main-content" className={styles.page}>
        <LaunchPortal
          client={payload.client}
          initialPlans={payload.plans ?? []}
        />
      </main>
      <Footer />
      <WhatsAppFloat />
    </>
  );
}
