import Header from "@/components/Header";
import ReleaseForm from "@/components/ReleaseForm";
import StatusChecker from "@/components/StatusChecker";

export default function Home() {
  return (
    <div className="min-h-screen">
      <Header />
      <main className="mx-auto max-w-6xl px-4 py-10">
        <section className="mb-10 text-center">
          <h1 className="text-4xl font-black tracking-tight md:text-6xl">
            <span className="text-accent">VYRAL</span> RECORDS
          </h1>
          <p className="mt-3 text-lg text-muted">
            Лейбл, принимающий релизы <span className="text-accent2 font-semibold">ТОЛЬКО</span> в стилях{" "}
            <span className="text-accent">Funk</span> и <span className="text-accent">Phonk</span>.
          </p>
          <p className="mt-1 text-sm text-muted">
            Brazilian Funk · Montagem · Drift Phonk · Aggressive Phonk · Chill Phonk · Funk Automotivo
          </p>
        </section>

        <div className="grid gap-6 lg:grid-cols-3">
          <div className="lg:col-span-2" id="submit">
            <ReleaseForm />
          </div>
          <div id="status">
            <StatusChecker />
          </div>
        </div>

        <footer className="mt-12 border-t border-[#1f2f23] pt-6 text-center text-xs text-muted">
          © VYRAL RECORDS — Phonk & Funk only. Все права защищены.
        </footer>
      </main>
    </div>
  );
}