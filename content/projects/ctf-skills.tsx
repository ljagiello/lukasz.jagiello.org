import type { Story } from "./index";

// The write-up on /projects/ctf-skills. See index.ts for the fields.
export const story: Story = {
  tagline: "Hacking know-how for AI coding agents",
  published: "2026-11-05T16:41:20-08:00",
  searchTitle: "ctf-skills: CTF agent skills for Claude Code and Codex",
  searchDescription:
    "Open-source agent skills that teach Claude Code, Codex and other agents to solve CTF challenges, with an evaluation suite that checks whether they help.",
  docs: "https://ljagiello.github.io/ctf-skills/",
  body: () => (
    <>
      <p>
        In a CTF (Capture The Flag) competition, you race to exploit
        deliberately vulnerable systems and recover the flags hidden in them.
        The challenges cover everything from web applications and compiled
        binaries to cryptography and digital forensics, and a big part of
        solving one is knowing where to start.
      </p>
      <p>
        ctf-skills teaches AI coding agents like Claude Code and Codex to
        approach these challenges the way an experienced CTF player would: what
        to look at first, which tools to use, and which techniques are likely
        to pay off.
      </p>
      <p>
        So how does that work? It’s a collection of skills, each focused on one
        type of challenge, written in the open Agent Skills format, so any agent
        that supports the format can use them. A coordinating skill looks at
        each new challenge, works out what kind it is, and hands it to the
        right specialist. When the agent gets stuck, other skills help it find
        and learn from existing writeups, and once it has the flag, they help
        it document its own solution.
      </p>
      <p>
        The part I care about most, though, is whether any of this actually
        makes a difference. It’s easy to write advice that sounds helpful; it’s
        harder to show that an agent does better with it. So the repository
        includes an evaluation suite that tests three things:
      </p>
      <ul>
        <li>whether the agent picks the right skill for a challenge,</li>
        <li>
          whether it follows a skill’s rules even when the prompt pushes it to
          cut corners, and
        </li>
        <li>
          whether it solves more small, offline challenges with the skills than
          without them.
        </li>
      </ul>
      <p>
        ctf-skills is open source under the MIT license, and I maintain it in my
        spare time. If it saves your team hours during a competition or a
        security assessment, consider{" "}
        <a href="https://github.com/sponsors/ljagiello">
          sponsoring it on GitHub
        </a>
        .
      </p>
    </>
  ),
};
