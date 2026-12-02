import type { Metadata } from "next";
import Navbar from "@/app/components/Navbar/Navbar";
import Footer from "@/app/components/Footer/Footer";
import WhatsAppFloat from "@/app/components/WhatsAppFloat/WhatsAppFloat";
import RoiCalculator from "./RoiCalculator";
import styles from "./calculadora-de-roi.module.css";

export const metadata: Metadata = {
  title: "Calculadora de ROI — Retorno do seu Equipamento | AUREN",
  description:
    "Simule o ROI sobre a parcela do equipamento, o valor por sessão e descubra quando a tecnologia termina de se pagar. Gere um PDF elegante da simulação.",
};

export default function CalculadoraRoiPage() {
  return (
    <>
      <Navbar />
      <main id="main-content" className={styles.page}>
        <section className={styles.hero} aria-labelledby="roi-title">
          <div className={styles.heroInner}>
            <div className={styles.heroBadge}>
              <span className={styles.heroDivider} aria-hidden="true" />
              <span className="section-label">Calculadora de ROI</span>
            </div>
            <h1 id="roi-title" className={styles.heroTitle}>
              Quanto sua tecnologia
              <br />
              <em>devolve para a clínica.</em>
            </h1>
            <p className={styles.heroSub}>
              Simule o retorno sobre a parcela, o valor por sessão e o momento em
              que o equipamento termina de se pagar — e gere uma proposta em PDF
              com a identidade AUREN.
            </p>
          </div>
        </section>
        <RoiCalculator />
      </main>
      <Footer />
      <WhatsAppFloat />
    </>
  );
}
