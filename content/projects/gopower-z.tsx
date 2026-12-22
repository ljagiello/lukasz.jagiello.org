import Image from "next/image";
import label from "@/public/img/gopower-z-label.webp";
import photo from "@/public/img/gopower-z.webp";
import type { Story } from "./index";

// The write-up on /projects/gopower-z. See index.ts for the fields.
export const story: Story = {
  tagline: "Measure USB-C power from the command line",
  published: "2026-11-16T22:46:10-08:00",
  searchTitle: "gopower-z: CLI for the POWER-Z KM003C USB-C power meter",
  searchDescription:
    "A read-only Go CLI for the ChargerLAB POWER-Z KM003C: voltage, current and USB Power Delivery messages as JSON for scripts and AI agents.",
  image: {
    file: photo,
    path: "/img/gopower-z.webp",
    alt: "A POWER-Z KM003C measuring the power to a breadboard prototype, its screen showing 5.066 V, 0.183 A and 0.930 W, next to a strip of lit blue LEDs",
  },
  body: () => (
    <>
      <p>
        A USB-C charger and the device it’s charging don’t just connect; they
        negotiate. They exchange USB Power Delivery messages to agree on a
        voltage, and you never see any of it. The POWER-Z KM003C from
        ChargerLAB is a small power meter that sits between the two and listens
        in. It shows voltage, current, and power on its screen, and it captures
        the messages themselves.
      </p>
      <p>
        gopower-z is a Go library and a command-line tool,{" "}
        <code>powerz</code>, that reads all of that from the meter on macOS or
        Linux. I designed it for AI agents as much as for people. In a
        terminal, it opens a live dashboard. Piped into another program, it
        prints JSON, with the units in the field names. Errors come with stable
        exit codes and hints about what to try next. And{" "}
        <code>powerz schema</code> describes every command, flag, and field, so
        an agent can work out how to use the tool without reading the
        documentation.
      </p>
      <figure className="project-figure">
        {/* Plays only when motion is allowed: with reduced motion no source
            matches, so the poster stays and the clip isn't downloaded. WebM
            first, as recorded; the MP4 is for browsers without VP9. */}
        <video
          poster="/img/gopower-z-dashboard.webp"
          width={1180}
          height={520}
          autoPlay
          loop
          muted
          playsInline
          controls
          aria-label="The powerz dashboard updating live: voltage, current and power with their ranges, energy and charge, the CC and D+/D− lines, and a power graph with a burst every four seconds"
        >
          <source
            src="/img/gopower-z-dashboard.webm"
            type="video/webm"
            media="(prefers-reduced-motion: no-preference)"
          />
          <source
            src="/img/gopower-z-dashboard.mp4"
            type="video/mp4"
            media="(prefers-reduced-motion: no-preference)"
          />
        </video>
        <figcaption>
          The live dashboard, recorded from my meter. The power graph shows a
          test board drawing a burst of current every four seconds.
        </figcaption>
      </figure>
      <p>
        The main command for agents is <code>powerz measure</code>. It samples
        for as long as you ask and reports the minimum, average, and maximum
        voltage, current, and power, along with the energy used and the power
        contract the charger and the device agreed on.
      </p>
      <p>
        But an average can hide what the current actually did. So{" "}
        <code>measure</code> also cuts the window into short time slices and
        points out where the typical current changed and stayed changed, such
        as when a charger switches on partway through. On my meter, the slices
        caught the test board’s four-second bursts, which the average had
        smoothed over.
      </p>

      <h2>Read-only on purpose</h2>
      <p>
        The meter can do more than measure, and some of it isn’t something
        you’d want a script to trigger by accident. Its commands include
        writing settings, a factory reset, a firmware update, and a mode that
        makes the attached charger raise the voltage on the cable. So powerz
        sends only a short whitelist of read-only requests. Every message is
        checked against that list right before it goes to the meter, and a
        fuzz test makes sure nothing else can get through.
      </p>
      <figure className="project-figure">
        <Image
          src={label}
          alt="The back of a POWER-Z KM003C, labeled MODEL: KM003C, DC 0-50V 0-6A, with its USB-C plug at the top and a port marked HID on the side"
          sizes="(min-width: 960px) 700px, 100vw"
        />
        <figcaption>
          The back of the meter. The computer connects to the USB-C port on
          the side marked HID.
        </figcaption>
      </figure>

      <h2>Learning the protocol</h2>
      <p>
        I didn’t start from zero. ChargerLAB publishes its own documentation
        and sample code, the Linux kernel has a driver for the meter, and
        several open-source clients and research notes cover parts of the
        protocol. I cross-checked these sources against each other and filled
        in the gaps myself.
      </p>
      <p>
        To see exactly what the official software sends to the meter, I
        decompiled two versions of the Windows application. I also verified a
        previously published method for decrypting the meter’s firmware, then
        decrypted all 21 releases on ChargerLAB’s Google Drive and analyzed
        them to see how the meter responds. That’s how I found out, for
        example, that the last few bytes of each reading mean something
        different from firmware version 2.0.1 on.
      </p>
      <p>
        Then my own meter had a surprise in store. If the computer sends a new
        request while the meter still has a reply waiting, the meter stops
        responding, and its watchdog eventually reboots it. So powerz now
        reads every reply to the end, including the empty packet that
        terminates some responses, before it sends another request.
      </p>
      <p>
        The test suite replays messages captured from my meter, and I’ve run
        every command against the real hardware. The Linux builds pass CI, but
        I haven’t had a chance to try them with a meter yet.
      </p>
      <p>
        The details are at{" "}
        <a href="https://powerz.jagiello.dev/">powerz.jagiello.dev</a>: the
        CLI reference, a byte-by-byte breakdown of the USB protocol, hardware
        notes, and the analyses of the official software and firmware. Every
        claim is labeled with its source, so you can tell what I’ve verified on
        the hardware from what I’ve learned from source code and documentation.
      </p>
      <p>
        The firmware and software analysis was all static, and powerz has only
        been tested against my own meter.
      </p>
    </>
  ),
};
