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
            Независимый лейбл, выпускающий треки <span className="text-accent2 font-semibold">в любых жанрах</span>.
          </p>
          <p className="mt-1 text-sm text-muted">
            Открыт для новых артистов. Отправь релиз — мы рассмотрим.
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
          © VYRAL RECORDS — независимый лейбл. Все права защищены.
        </footer>
      </main>
    </div>
  );
}