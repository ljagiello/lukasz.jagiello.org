import type { Story } from "./index";

// The write-up on /projects/lastwar-client. See index.ts for the fields.
export const story: Story = {
  tagline: "A from-scratch client for Last War",
  published: "2026-11-05T16:41:20-08:00",
  searchTitle: "lastwar-client: Reverse-engineering the Last War protocol",
  searchDescription:
    "A from-scratch Go client for Last War: Survival Game, built by reverse-engineering how the app talks to its servers. The protocol write-up is at lastwar.tech.",
  body: () => (
    <>
      <p>
        Last War is a mobile strategy game, and this project started with a
        simple question: what does the app actually say to its servers? To find
        out, I reverse-engineered the Android app, then used what I learned to
        build a new client in Go from scratch. It shares no code with the
        original game, yet it can log in and maintain a real session with the
        live servers.
      </p>
      <p>
        That took more digging than you might expect, because almost none of
        the game’s logic is compiled into the app itself. The gameplay and
        nearly all network commands live in Lua scripts, which the game
        downloads and updates over the air. The scripts hide behind three
        custom file formats, and one of them uses a deliberately modified
        bytecode header, changed just enough that standard decompilers can’t
        open it. Once I’d worked out all three formats, I could recover
        readable source code for every command the game can send.
      </p>
      <p>
        That still left the rest of the app. I put a team of AI agents to work
        analyzing all of it, with an automated script checking that every file
        had been accounted for.
      </p>
      <p>
        The findings are written up at{" "}
        <a href="https://lastwar.tech">lastwar.tech</a>: the encryption, the
        wire format, the complete command catalog, and an ongoing research log
        that keeps what’s been confirmed against the live servers apart from
        what’s based only on static analysis.
      </p>
      <p>
        Along the way, the client grew beyond reverse engineering. It can now
        handle routine in-game tasks, such as collecting resources from
        buildings, and run unattended on a schedule.
      </p>
      <p>
        To be clear about what this is: interoperability research, not a cheat
        tool. Using a third-party client is likely to violate the game’s terms
        of service and could get your account banned. Don’t use it with an
        account you can’t afford to lose.
      </p>
    </>
  ),
};
