export default function Header() {
  return (
    <header className="sticky top-0 z-40 border-b border-[#1f2f23] bg-bg/80 backdrop-blur">
      <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-3">
        <div className="flex items-center gap-2">
          <span className="text-xl font-black tracking-tight text-accent glow-text">VYRAL</span>
          <span className="text-xl font-black tracking-tight text-fg">RECORDS</span>
        </div>
        <nav className="flex items-center gap-4 text-sm">
          <a href="#submit" className="text-muted hover:text-accent transition">Отправить релиз</a>
          <a href="#status" className="text-muted hover:text-accent transition">Проверить статус</a>
          <a href="/admin" className="rounded-md border border-[#1f2f23] px-3 py-1 text-muted hover:text-accent hover:border-accent transition">Админка</a>
        </nav>
      </div>
    </header>
  );
}