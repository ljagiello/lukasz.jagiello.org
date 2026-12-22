import screenshot from "@/public/img/airdash.png";
import type { Story } from "./index";

// The write-up on /projects/airdash. See index.ts for the fields.
export const story: Story = {
  tagline: "Air quality in your macOS menu bar",
  published: "2026-11-05T16:41:20-08:00",
  searchTitle: "airdash: AirGradient readings in your macOS menu bar",
  image: {
    file: screenshot,
    path: "/img/airdash.png",
    alt: "airdash in the macOS menu bar, showing temperature, PM2.5, humidity and CO2 readings from an AirGradient monitor",
  },
  body: () => (
    <>
      <p>
        AirGradient makes air quality monitors that measure CO2, fine particles
        (PM2.5), temperature, and humidity, and you can look at the readings on
        a dashboard. But to answer the question you actually have (how’s the
        air in this room right now?), opening a dashboard is one step too many.
      </p>
      <p>
        So airdash puts the latest readings in the macOS menu bar, where one
        glance is enough.
      </p>
      <p>
        There isn’t much to it, and that’s the point. It’s a small, native macOS
        app written in Go, with bindings to Apple’s AppKit. Every minute, it
        fetches the latest readings from the AirGradient API. It can run as a
        background service that starts when you log in, so it’s simply there.
        It runs on Apple Silicon Macs.
      </p>
      <p>
        By default, it shows the first monitor on your AirGradient account. If
        you have more than one, set <code>locationId</code> in its config file
        to choose which. And if no readings show up, check that API access is
        switched on in the AirGradient dashboard; airdash can’t read anything
        without it.
      </p>
      <p>
        It’s also the oldest of the side projects on this site: I started it in
        2023, and it still gets updates.
      </p>
    </>
  ),
};
