import screenshot from "@/public/img/poo-math.webp";
import type { Story } from "./index";

// The write-up on /projects/poo-math. See index.ts for the fields.
export const story: Story = {
  tagline: "A Burning Man RV pump-out planner",
  published: "2026-11-05T16:41:20-08:00",
  searchTitle: "Poo Math: Burning Man RV pump-out and water planner",
  searchDescription:
    "Plan Burning Man RV pump-outs and water refills. Poo Math simulates a thousand possible weeks to predict when your tanks fill, then drafts your RV survey reply.",
  image: {
    file: screenshot,
    path: "/img/poo-math.webp",
    alt: "Poo Math’s pump-out risk panel: likely and service-by dates for three pump-outs, the pump-out count across 1,000 simulated weeks, and an 18% chance that a rain closure overflows the gray tank",
  },
  body: () => (
    <>
      <p>
        Here’s the least glamorous part of Burning Man. If you’re camping in an
        RV, you can’t dump wastewater on the playa, so every gallon of water you
        use ends up in your gray or black tank until a pump-out truck comes
        along. Run out of room halfway through the week, and you have a very
        real problem.
      </p>
      <p>
        Poo Math plans for it. You enter your RV, who’s staying in it, when
        everyone arrives and leaves, and how you use water. It models showers,
        sinks, and toilet use day by day, then works out how many pump-outs and
        fresh-water refills you’ll need, and roughly when.
      </p>
      <p>
        Of course, no two weeks on the playa go exactly to plan. So Poo Math
        also simulates 1,000 randomized versions of your week, to show how far
        those dates might shift. And since rain can turn the playa into mud
        that pump-out trucks can’t get through, it estimates the risk of your
        tanks overflowing while you wait.
      </p>
      <p>
        Once the math is done, Poo Math writes a reply you can paste straight
        into your camp’s RV survey. It’s free at{" "}
        <a href="https://poomath.com/">poomath.com</a>, with presets for common
        rental RVs and trailers, plus a few practical guides, such as how much
        your RV’s tanks really hold and how much water one person typically
        uses on the playa.
      </p>
    </>
  ),
};
