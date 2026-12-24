export const metadata = { title: "Page not found" };

export default function NotFound() {
  return (
    <main className="theme-national grid min-h-dvh place-items-center px-6 text-fg">
      <div className="text-center">
        <p className="font-caps text-sm tracking-[0.4em] text-accent">ANGOSAM</p>
        <h1 className="gold-text mt-4 font-display text-[9rem] leading-none font-black">404</h1>
        <p className="mt-4 text-muted">This page doesn&rsquo;t exist.</p>
      </div>
    </main>
  );
}
