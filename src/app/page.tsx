import Header from "@/components/Header";
import ReleaseForm from "@/components/ReleaseForm";
import StatusChecker from "@/components/StatusChecker";

const FEATURES = [
  { n: "01", t: "Свой лейбл", d: "Релиз хранится в системе VYRAL RECORDS с твоим UPC и статусом." },
  { n: "02", t: "Любые жанры", d: "Phonk, funk, техно, хип-хоп, поп — жанр не ограничен." },
  { n: "03", t: "Прозрачная комиссия", d: "По умолчанию 0%. Артисту уходит весь доход." },
];

export default function Home() {
  return (
    <div className="min-h-screen">
      <Header />
      <main className="mx-auto max-w-6xl px-4 pb-16 pt-10">
        <section className="mb-12 grid items-center gap-8 lg:grid-cols-[1.2fr_.8fr]">
          <div>
            <div className="eyebrow">Независимая дистрибуция</div>
            <h1 className="hero-title mt-4 text-5xl font-black tracking-tight md:text-7xl">
              <span className="text-accent">VYRAL</span> RECORDS
            </h1>
            <p className="mt-5 max-w-2xl text-lg leading-relaxed text-muted">
              Независимый лейбл, выпускающий треки <span className="font-semibold text-accent2">в любых жанрах</span>.
            </p>
            <p className="mt-2 max-w-2xl text-sm text-muted">
              Открыт для новых артистов. Отправь релиз — мы рассмотрим и выдадим UPC.
            </p>
            <div className="mt-7 flex flex-wrap gap-3">
              <a href="#submit" className="btn-primary px-5 py-3 text-sm">Отправить релиз</a>
              <a href="#status" className="btn-ghost px-5 py-3 text-sm">Проверить статус</a>
            </div>
          </div>

          <div className="panel p-6">
            <div className="eyebrow">Как это работает</div>
            <div className="mt-5 space-y-4">
              {FEATURES.map((f) => (
                <div key={f.n} className="flex gap-4">
                  <div className="grid h-9 w-9 shrink-0 place-items-center rounded-lg border border-accent/30 bg-accent/10 font-mono text-xs font-bold text-accent">{f.n}</div>
                  <div>
                    <div className="font-semibold text-fg">{f.t}</div>
                    <div className="mt-0.5 text-sm text-muted">{f.d}</div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>

        <div className="grid gap-6 lg:grid-cols-[minmax(0,2fr)_minmax(280px,1fr)]">
          <section id="submit" className="panel p-5 md:p-7">
            <div className="mb-6 flex items-end justify-between gap-4">
              <div>
                <div className="eyebrow">Новая заявка</div>
                <h2 className="mt-2 text-2xl font-bold">Отправить релиз</h2>
              </div>
              <span className="hidden rounded-full border border-accent/30 bg-accent/10 px-3 py-1 text-xs text-accent2 sm:inline">Приём открыт</span>
            </div>
            <ReleaseForm />
          </section>

          <aside id="status" className="space-y-6">
            <StatusChecker />
            <div className="panel p-6">
              <div className="eyebrow">Для артиста</div>
              <h3 className="mt-2 text-lg font-bold">Что нужно подготовить</h3>
              <ul className="mt-4 space-y-3 text-sm text-muted">
                <li className="flex gap-2"><span className="text-accent">›</span>Аудио WAV или MP3, без переименованного расширения.</li>
                <li className="flex gap-2"><span className="text-accent">›</span>Обложку JPG квадратную, от 1400×1400.</li>
                <li className="flex gap-2"><span className="text-accent">›</span>Подтверждение прав на трек и сэмплы.</li>
              </ul>
            </div>
          </aside>
        </div>

        <footer className="mt-14 border-t border-[#1f2f23] pt-6 text-center text-xs text-muted">
          © VYRAL RECORDS — независимый лейбл. Все права защищены.
        </footer>
      </main>
    </div>
  );
}
