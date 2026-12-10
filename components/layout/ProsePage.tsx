import { Container } from "@/components/ui/Container";
import { Eyebrow } from "@/components/ui/SectionHeader";

export function ProsePage({
  eyebrow,
  title,
  intro,
  updated,
  children,
}: {
  eyebrow: string;
  title: string;
  intro?: string;
  updated?: string;
  children: React.ReactNode;
}) {
  return (
    <Container className="pt-12 sm:pt-16">
      <article className="glass mx-auto max-w-3xl rounded-[2rem] px-6 py-10 sm:px-12 sm:py-14">
        <header className="mb-10 border-b border-line pb-10">
          <Eyebrow>{eyebrow}</Eyebrow>
          <h1 className="text-4xl font-semibold tracking-[-0.04em] text-ink sm:text-5xl">{title}</h1>
          {intro && <p className="mt-5 text-lg leading-relaxed text-muted">{intro}</p>}
          {updated && <p className="mt-4 text-xs text-muted">Last updated {updated}</p>}
        </header>
        <div className="space-y-5 text-[15px] leading-[1.75] text-ink-soft [&_a]:text-brand-strong [&_a]:underline [&_a]:underline-offset-2 [&_h2]:pt-6 [&_h2]:text-xl [&_h2]:font-semibold [&_h2]:tracking-tight [&_h2]:text-ink [&_li]:pl-1 [&_ul]:list-disc [&_ul]:space-y-2 [&_ul]:pl-5">
          {children}
        </div>
      </article>
    </Container>
  );
}
