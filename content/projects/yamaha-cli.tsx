import type { Story } from "./index";

// The write-up on /projects/yamaha-cli. See index.ts for the fields.
export const story: Story = {
  tagline: "Control a Yamaha receiver from the terminal",
  published: "2026-11-05T16:41:20-08:00",
  searchTitle: "yamaha-cli: Control MusicCast receivers from the terminal",
  searchDescription:
    "Control a Yamaha MusicCast receiver from the command line: volume, inputs, radio and multi-room audio, with JSON output for scripts.",
  docs: "https://ljagiello.github.io/yamaha-cli/",
  body: () => (
    <>
      <p>
        Yamaha’s network-connected receivers come with a phone app, MusicCast,
        and behind it is an HTTP API. Wouldn’t it be nicer to turn the receiver
        on or switch inputs from a terminal, or from a script, instead of
        reaching for your phone?
      </p>
      <p>
        That’s yamaha-cli. It turns the same API the MusicCast app uses into
        simple commands for power, volume, inputs, sound modes, radio, and
        streaming. I built and tested it with an RX-V583, and it should work
        with any MusicCast-compatible receiver.
      </p>
      <p>
        I wanted it to be easy to script, and that meant not having to know the
        receiver’s IP address. The first time you run it, it scans your local
        network, finds the receiver, and saves it under a name you choose. If
        the address changes later, yamaha-cli finds the receiver again and
        updates its configuration. In a terminal, it prints a readable table;
        piped into another program, it switches to JSON.
      </p>
      <p>
        Beyond the basics, it can sync playback across receivers in different
        rooms, stream state changes as they happen, and talk to older Yamaha
        receivers over their legacy text-based protocol. It also comes with an
        agent skill, so you can ask an AI assistant to turn on the receiver and
        switch to HDMI 2, and it knows which commands to run.
      </p>
      <p>
        One important security note: Yamaha’s protocol has neither
        authentication nor encryption, so anyone on your local network can
        control the receiver. That’s a limitation of the protocol, not
        something a client can fix. Don’t expose your receiver directly to the
        internet.
      </p>
    </>
  ),
};
