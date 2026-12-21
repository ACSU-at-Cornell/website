import { ResumeBookHero } from "./resume-book-hero";
import { SponsorsCard } from "./sponsors-card";

export function Hero({ onSubmitResume }: { onSubmitResume: () => void }) {
  return (
    <section
      aria-labelledby="hero-title"
      className="grid gap-4 py-8 min-[1100px]:grid-cols-[minmax(0,7fr)_minmax(0,5fr)]"
    >
      <ResumeBookHero onSubmitResume={onSubmitResume} />
      <SponsorsCard />
    </section>
  );
}
