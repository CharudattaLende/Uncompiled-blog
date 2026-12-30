import { SiteHeader, Footer } from "./site-header";
export function PageFrame({
  eyebrow,
  title,
  children,
}: {
  eyebrow: string;
  title: string;
  children: React.ReactNode;
}) {
  return (
    <main className="reader">
      <SiteHeader />
      <section className="inside">
        <p className="section-label">{eyebrow}</p>
        <h1>{title}</h1>
        {children}
      </section>
      <Footer />
    </main>
  );
}
