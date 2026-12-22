// The "about" prose under the header. Plain JSX so it can carry inline links.

import Link from "next/link";

export function About() {
  return (
    <>
      <p>
        I’ve spent more than twenty years building infrastructure and the teams
        behind it. These days, my focus is on AI agents and developer
        platforms. You can find the professional version of my story on{" "}
        <a href="https://www.linkedin.com/in/lukaszjagiello">LinkedIn</a>.
      </p>
      <p>
        Outside of work, I play{" "}
        <a href="https://ctftime.org/team/57347/">CTFs</a> and build{" "}
        <Link href="/projects/ctf-skills">ctf-skills</Link>, an
        open-source collection of skills that helps coding agents solve CTF
        challenges. I’ve always enjoyed taking things apart to understand how
        they work, whether it’s firmware, wire protocols, or whatever gadget
        happens to be on my desk. When I’m not tinkering with something, I’m
        probably grilling or snowboarding in Tahoe.
      </p>
      <p>
        At Burning Man, I’m part of{" "}
        <a href="https://www.titanicsend.com/">Titanic’s End</a>, the crew
        behind the Iceberg art car. My latest project is{" "}
        <Link href="/projects/icefinder">IceFinder</Link>, a light-up pendant
        that points you toward your friends, making it easier to find each
        other in the chaos of the playa.
      </p>
      <p>
        I’m also a vinyl collector, mostly breakbeat hardcore and jungle, with a
        particular soft spot for Kniteforce. My collection is on{" "}
        <a href="https://www.discogs.com/user/lcf/collection">Discogs</a> and{" "}
        <a href="https://bandcamp.com/ljagiello">Bandcamp</a>. When I’m not
        digging through record crates, you’ll find me at a show or somewhere in
        front of a massive sound system on the playa.
      </p>
    </>
  );
}
