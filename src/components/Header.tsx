export default function Header() {
  return (
    <header className="sticky top-0 z-40 border-b border-[#1f2f23] bg-[#070b08]/85 backdrop-blur-xl">
      <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-3">
        <a href="/" className="flex items-center gap-2.5">
          <span className="grid h-9 w-9 place-items-center rounded-lg border border-accent/40 bg-accent/10 text-sm font-black text-accent glow-text">VR</span>
          <span className="flex items-baseline gap-1.5">
            <span className="text-lg font-black tracking-tight text-accent glow-text">VYRAL</span>
            <span className="text-lg font-black tracking-tight text-fg">RECORDS</span>
          </span>
        </a>
        <nav className="flex items-center gap-1.5 text-sm">
          <a href="#submit" className="rounded-lg px-3 py-1.5 text-muted transition hover:bg-accent/10 hover:text-accent">Отправить релиз</a>
          <a href="#status" className="rounded-lg px-3 py-1.5 text-muted transition hover:bg-accent/10 hover:text-accent">Проверить статус</a>
          <a href="/admin" className="rounded-lg border border-[#1f2f23] px-3 py-1.5 text-muted transition hover:border-accent/50 hover:text-accent">Админка</a>
        </nav>
      </div>
    </header>
  );
}
