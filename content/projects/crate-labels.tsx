import Image from "next/image";
import bpmKey from "@/public/img/crate-labels-bpm-key.webp";
import tracks from "@/public/img/crate-labels-tracks.webp";
import screenshot from "@/public/img/crate-labels.webp";
import type { Story } from "./index";

// The pictures inside the write-up are at most the column's width, as on the
// project page.
const figureSizes = "(min-width: 960px) 700px, 100vw";

// Key profiles for the chart, from crate-labels' key estimator, each scaled
// to sum to 1. "Listeners" is Krumhansl and Kessler's probe-tone
// ratings (1982), as printed in Temperley (1999); "dance music" is the mean
// pitch-class profile that crate-labels' classical estimator measures on
// GiantSteps-MTG Key, with every track turned to C.
const pitchClasses = ["C", "C♯", "D", "E♭", "E", "F", "F♯", "G", "A♭", "A", "B♭", "B"];
const profiles = [
  {
    mode: "C major",
    listeners: [0.152, 0.0534, 0.0833, 0.0558, 0.1048, 0.0979, 0.0603, 0.1242, 0.0572, 0.0876, 0.0548, 0.0689],
    dance: [0.1533, 0.0501, 0.0954, 0.0477, 0.1084, 0.0861, 0.0513, 0.136, 0.0481, 0.0872, 0.06, 0.0765],
  },
  {
    mode: "C minor",
    listeners: [0.1422, 0.0602, 0.0791, 0.1209, 0.0584, 0.0793, 0.0571, 0.1067, 0.0894, 0.0604, 0.075, 0.0712],
    dance: [0.1513, 0.0583, 0.0822, 0.0816, 0.0732, 0.0912, 0.0552, 0.1309, 0.0634, 0.0619, 0.0901, 0.0607],
  },
];

const percent = (share: number) => `${(share * 100).toFixed(1)}%`;

// One mode's two profiles as grouped columns: thin columns with a rounded
// top, a 2px gap between the pair, hairline gridlines, and text in the text
// colors, never the series color. The marks are hidden from screen readers:
// the aria-label and the table below carry the values.
function ProfileChart({ mode, listeners, dance }: (typeof profiles)[number]) {
  const width = 320;
  const height = 170;
  const left = 30;
  const right = 4;
  const top = 8;
  const base = 148;
  const max = 0.16;
  const band = (width - left - right) / pitchClasses.length;
  const bar = 8;
  const gap = 2;
  const y = (share: number) => base - (share / max) * (base - top);
  // A column with a 4px rounded top, square at the baseline.
  const column = (x: number, share: number) => {
    const peak = y(share);
    const r = Math.min(4, bar / 2, base - peak);
    return `M${x},${base}V${peak + r}Q${x},${peak} ${x + r},${peak}H${x + bar - r}Q${x + bar},${peak} ${x + bar},${peak + r}V${base}Z`;
  };
  return (
    <div>
      <p className="chart-title mono">{mode}</p>
      <svg
        className="chart"
        viewBox={`0 0 ${width} ${height}`}
        role="img"
        aria-label={`${mode}: the share of each pitch class in the two profiles. The table below lists every value.`}
      >
        {[0, 0.05, 0.1, 0.15].map((tick) => (
          <g key={tick} aria-hidden="true">
            <line className="chart-grid" x1={left} x2={width - right} y1={y(tick)} y2={y(tick)} />
            <text x={left - 6} y={y(tick)} dy="0.32em" textAnchor="end">
              {tick === 0 ? "0" : `${Math.round(tick * 100)}%`}
            </text>
          </g>
        ))}
        <g aria-hidden="true">
          {pitchClasses.map((name, i) => {
            const x = left + i * band + (band - 2 * bar - gap) / 2;
            return (
              <g key={name}>
                <path className="chart-listeners" d={column(x, listeners[i])}>
                  <title>{`${name}, listeners: ${percent(listeners[i])}`}</title>
                </path>
                <path className="chart-dance" d={column(x + bar + gap, dance[i])}>
                  <title>{`${name}, dance music: ${percent(dance[i])}`}</title>
                </path>
                <text x={left + (i + 0.5) * band} y={base + 15} textAnchor="middle">
                  {name}
                </text>
              </g>
            );
          })}
        </g>
      </svg>
    </div>
  );
}

// Where an ideal pulse train at 174 BPM shows up in each view of its
// periodicity, on a log BPM axis: the autocorrelation at every multiple of the
// beat period (174/k), the Fourier transform at every multiple of the beat
// frequency (174·k). Only the true tempo is in both. Schematic: real music
// blurs both views, so the stems are drawn the same height.
const truth = 174;
const tempoViews = [
  {
    name: "Autocorrelation",
    note: "repeats every 1, 2, 3, 4 beats",
    peaks: [1, 2, 3, 4].map((k) => truth / k),
  },
  {
    name: "Fourier",
    note: "energy at 1, 2, 3 × the beat frequency",
    peaks: [1, 2, 3].map((k) => truth * k),
  },
];
const list = new Intl.ListFormat("en-US", { type: "conjunction" });
const tempoViewsLabel = `An ideal pulse at ${truth} BPM. ${tempoViews
  .map((view) => `${view.name} peaks at ${list.format(view.peaks.map(String))} BPM.`)
  .join(" ")} Only ${truth} is in both.`;

function TempoViews() {
  const width = 340;
  const left = 8;
  const right = 8;
  const lo = Math.log(36);
  const hi = Math.log(620);
  const x = (bpm: number) => left + ((Math.log(bpm) - lo) / (hi - lo)) * (width - left - right);
  const rowHeight = 76;
  const top = 6;
  const axis = top + tempoViews.length * rowHeight + 6;
  const height = axis + 24;
  return (
    <svg
      className="chart chart-tempo"
      viewBox={`0 0 ${width} ${height}`}
      role="img"
      aria-label={tempoViewsLabel}
    >
      <g aria-hidden="true">
        {tempoViews.map((view, row) => {
          const base = top + (row + 1) * rowHeight - 8;
          return (
            <g key={view.name}>
              <text className="chart-label" x={left} y={top + row * rowHeight + 12}>
                {view.name}
                <tspan className="chart-note">{` · ${view.note}`}</tspan>
              </text>
              <line className="chart-grid" x1={left} x2={width - right} y1={base} y2={base} />
              {view.peaks.map((bpm) => (
                <g key={bpm}>
                  <line
                    className={bpm === truth ? "chart-stem chart-stem-true" : "chart-stem"}
                    x1={x(bpm)}
                    x2={x(bpm)}
                    y1={base}
                    y2={base - 26}
                  />
                  <circle
                    className={bpm === truth ? "chart-dot chart-stem-true" : "chart-dot"}
                    cx={x(bpm)}
                    cy={base - 26}
                    r={4}
                  />
                  <text x={x(bpm)} y={base - 36} textAnchor="middle">
                    {bpm}
                  </text>
                </g>
              ))}
            </g>
          );
        })}
        <line className="chart-grid" x1={left} x2={width - right} y1={axis} y2={axis} />
        {[50, 100, 200, 400].map((bpm) => (
          <g key={bpm}>
            <line className="chart-grid" x1={x(bpm)} x2={x(bpm)} y1={axis} y2={axis + 4} />
            <text x={x(bpm)} y={axis + 16} textAnchor="middle">
              {bpm === 400 ? "400 BPM" : bpm}
            </text>
          </g>
        ))}
      </g>
    </svg>
  );
}

// The Camelot wheel, named the way crate-labels names keys
// (web/src/key/keys.ts, camelot): C major is 8B, each step clockwise adds a
// fifth, and each minor key (A) sits inside its relative major (B), three
// semitones down. 12 is at the top. The text's example, 8A, is marked, with
// the three keys next to it on the wheel.
const tonicNames = ["C", "D♭", "D", "E♭", "E", "F", "F♯", "G", "A♭", "A", "B♭", "B"];
const camelotKeys = Array.from({ length: 12 }, (_, i) => {
  const number = i + 1;
  const major = (((7 * (number - 8)) % 12) + 12) % 12;
  return { number, major: tonicNames[major], minor: tonicNames[(major + 9) % 12] };
});
const wheelHome = "8A";
const wheelNear = ["7A", "9A", "8B"];
const wheelLabel = `The Camelot wheel. ${camelotKeys
  .map((k) => `${k.number}B is ${k.major} major and ${k.number}A ${k.minor} minor.`)
  .join(" ")} Marked: ${wheelHome}, A minor, and the keys next to it, ${list.format(wheelNear)}.`;

function CamelotWheel() {
  const size = 320;
  const c = size / 2;
  const point = (r: number, deg: number) => {
    const a = (deg * Math.PI) / 180;
    return `${(c + r * Math.sin(a)).toFixed(2)},${(c - r * Math.cos(a)).toFixed(2)}`;
  };
  // An annular sector 30° wide, centered on `mid` degrees clockwise from the top.
  const sector = (r0: number, r1: number, mid: number) =>
    `M${point(r1, mid - 15)}A${r1},${r1} 0 0 1 ${point(r1, mid + 15)}` +
    `L${point(r0, mid + 15)}A${r0},${r0} 0 0 0 ${point(r0, mid - 15)}Z`;
  const rings = [
    { letter: "B", mode: "major", r0: 106, r1: 152, name: (k: (typeof camelotKeys)[number]) => k.major },
    { letter: "A", mode: "minor", r0: 60, r1: 104, name: (k: (typeof camelotKeys)[number]) => `${k.minor}m` },
  ];
  return (
    <svg className="chart chart-wheel" viewBox={`0 0 ${size} ${size}`} role="img" aria-label={wheelLabel}>
      <g aria-hidden="true">
        {rings.map((ring) =>
          camelotKeys.map((k) => {
            const code = `${k.number}${ring.letter}`;
            const mid = (k.number % 12) * 30;
            const [x, y] = point((ring.r0 + ring.r1) / 2, mid).split(",").map(Number);
            const state = code === wheelHome ? " wheel-home" : wheelNear.includes(code) ? " wheel-near" : "";
            const text = code === wheelHome ? " wheel-on-acc" : "";
            return (
              <g key={code}>
                <path className={`wheel-key${state}`} d={sector(ring.r0, ring.r1, mid)}>
                  <title>{`${code}: ${ring.letter === "B" ? k.major : k.minor} ${ring.mode}`}</title>
                </path>
                <text className={`wheel-code${text}`} x={x} y={y - 3} textAnchor="middle">
                  {code}
                </text>
                <text className={`wheel-name${text}`} x={x} y={y + 11} textAnchor="middle">
                  {ring.name(k)}
                </text>
              </g>
            );
          }),
        )}
        <text className="chart-label" x={c} y={c - 4} textAnchor="middle">
          A: minor
        </text>
        <text className="chart-label" x={c} y={c + 12} textAnchor="middle">
          B: major
        </text>
      </g>
    </svg>
  );
}

// Key scores on GiantSteps Key (604 Beatport previews), best weighted score
// first, then the most exact keys. rekordbox v3.2.2 and Mixed-In-Key 7: Knees et al.'s 2015 paper,
// Table 5. Mixed In Key 8.3 and rekordbox 7.1.2: the MusicalKeyCNN README, whose
// scores were added on 2025-06-18 and list that rekordbox as "7.12": 7.1.2,
// since it predates 7.1.4 (2025-07-24), whose release notes say key analysis
// was improved. Korzeniowski and Widmer: their paper. Mixed In Key 12:
// the owner's own run. rekordbox 7.2.20: the owner's own run (2026-12-01)
// with Cloud Analysis on; rekordbox's analysis log marks 289 of the 604 as
// analyzed on his Mac and 315 as fetched from its cloud. crate-labels: the
// single pre-registered runs in the app's key notes
// (web/src/key/cnn/INTEGRATION.md). "Unrelated" is the share of
// answers that are not the key, a fifth, the relative or the parallel.
const keyScores = [
  { name: "rekordbox 3.2.2 (2015)", exact: "71.9%", weighted: "79.6", unrelated: "6.8%" },
  { name: "Mixed In Key 12 (my own run)", exact: "70.4%", weighted: "76.5", unrelated: "13.1%" },
  { name: "crate-labels key network", exact: "69.7%", weighted: "75.7", unrelated: "12.9%", ours: true },
  { name: "Mixed In Key 8.3", exact: "69.4%", weighted: "75.7", unrelated: "13.7%" },
  { name: "Korzeniowski and Widmer’s network", exact: "67.9%", weighted: "74.6", unrelated: "–" },
  { name: "Mixed In Key 7 (2015)", exact: "67.2%", weighted: "74.6", unrelated: "12.6%" },
  { name: "crate-labels classical estimator (earlier version)", exact: "57.9%", weighted: "66.9", unrelated: "–" },
  { name: "rekordbox 7.2.20 with Cloud Analysis (my own run)", exact: "58.9%", weighted: "66.4", unrelated: "20.7%" },
  { name: "rekordbox 7.1.2 (June 2025)", exact: "56.8%", weighted: "65.5", unrelated: "20.4%" },
];

// The same kind of scores against GiantSteps+, on the 466 tracks that have one
// clear key there (58 major, 408 minor) and are in Kuartz's public results
// file, best exact score first. Kuartz, Mixed In Key 11 and Traktor Pro 4: the
// keys in that file (kuartz.app/learn/key-detection-benchmark, 2026-11-12).
// Mixed In Key 12: the owner's own run. All five scored by the same script.
const correctedScores = [
  { name: "Kuartz (November 2026)", exact: "88.0%", major: "62.1%", minor: "91.7%", weighted: "90.5" },
  { name: "crate-labels key network", exact: "86.7%", major: "72.4%", minor: "88.7%", weighted: "89.5", ours: true },
  { name: "Mixed In Key 11", exact: "85.0%", major: "53.4%", minor: "89.5%", weighted: "88.6" },
  { name: "Mixed In Key 12 (my own run)", exact: "84.3%", major: "53.4%", minor: "88.7%", weighted: "88.2" },
  { name: "Traktor Pro 4", exact: "77.0%", major: "55.2%", minor: "80.1%", weighted: "82.9" },
];

// The 620 FMAK songs kept aside (298 major, 322 minor), 30-second clips. Mixed
// In Key 12: the owner's own run on the same clips (2026-12-31).
const allStylesScores = [
  { name: "crate-labels key network", exact: "80.5%", major: "76.5%", minor: "84.2%", weighted: "84.5", ours: true },
  { name: "crate-labels’ previous network", exact: "70.2%", major: "67.4%", minor: "72.7%", weighted: "76.6" },
  { name: "Mixed In Key 12 (my own run)", exact: "66.9%", major: "53.4%", minor: "79.5%", weighted: "73.9" },
];

// A function, not a component, so toMarkdown finds the table for llms-full.txt.
function modeScoreTable(
  label: string,
  caption: string,
  rows: { name: string; exact: string; major: string; minor: string; weighted: string; ours?: boolean }[],
) {
  return (
    <div className="score-table" role="region" aria-label={label} tabIndex={0}>
      <table>
        <caption>{caption}</caption>
        <thead>
          <tr>
            <th scope="col">Detector</th>
            <th scope="col">Exact keys</th>
            <th scope="col">Major keys</th>
            <th scope="col">Minor keys</th>
            <th scope="col">Weighted (MIREX)</th>
          </tr>
        </thead>
        <tbody>
          {rows.map((row) => (
            <tr key={row.name} className={row.ours ? "score-ours" : undefined}>
              <th scope="row">{row.name}</th>
              <td>{row.exact}</td>
              <td>{row.major}</td>
              <td>{row.minor}</td>
              <td>{row.weighted}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

// The write-up on /projects/crate-labels. See index.ts for the fields.
export const story: Story = {
  tagline: "Vinyl DJ labels with BPM and key from audio",
  published: "2026-12-01T01:30:43-08:00",
  searchTitle: "crate-labels: Key detection vs Mixed In Key and rekordbox",
  searchDescription:
    "How crate-labels finds BPM and key in the browser and on iPhone, and how its key detection scores against Mixed In Key 12 and rekordbox 7 on 604 tracks.",
  image: {
    file: screenshot,
    path: "/img/crate-labels.webp",
    alt: "The crate-labels label designer: a DJ track-list label for Bryan Zentz’s Re Control on 70 × 80 mm four-track stock, laid out 80 mm wide, with a QR code and each track’s BPM and Camelot key in boxes",
  },
  body: () => (
    <>
      <p>
        When you’re digging through a crate, you want to read a record’s tempo
        and key right off the sleeve, without pulling it out and playing it. DJ
        software has worked both out for digital files for years, but a record
        on the shelf knows only what’s printed on it.
      </p>
      <p>
        So I built crate-labels, a web app that prints{" "}
        <a href="https://crate.jagiello.dev/dj-labels">DJ labels for vinyl</a>.
        You look a record up on Discogs, and it lays out the tracks and adds each
        track’s tempo (BPM) and musical key, which it calculates from audio you
        play or load from a file. A label carries the track positions, the BPM,
        the key, and, if you like, a QR code that opens the record’s Discogs
        page. It prints on{" "}
        <a href="https://crate.jagiello.dev/label-printer">
          Bluetooth thermal label printers
        </a>
        , or on any printer through the browser’s print dialog, and it’s free at{" "}
        <a href="https://crate.jagiello.dev/">crate.jagiello.dev</a>. There’s
        also a free{" "}
        <a href="https://apps.apple.com/app/crate-labels/id6845381604">
          iPhone app
        </a>.
      </p>

      <h2>How a label gets made</h2>
      <p>
        You sign in with your Discogs account, then search, paste a Discogs
        link, or pick a record from your collection. The release fills in the
        artist, title, label, catalog number, year, styles, and tracks, and you
        can edit all of it. Besides DJ labels for a single track or a whole
        track list, the app also makes price tags, 7-inch center labels, and
        spine strips.
      </p>
      <p>
        I wrote the label engine in Go and compile it to WebAssembly with
        TinyGo, so what you see in the preview is exactly the bitmap the printer
        gets: 640 × 560 dots at 203 dpi for the label above. In Chrome and Edge,
        Web Bluetooth sends it straight to Phomemo, Munbyn, and Clabel label
        printers, and to the Niimbot B1, though nobody has tried that one yet.
        Every other printer goes through the print dialog, at the label’s exact
        size.
      </p>
      <figure className="project-figure">
        <Image
          src={tracks}
          alt="The track list under the label preview: positions A1 to B2, titles, times, and each track’s BPM with a ♩ button beside it, then its key in Camelot notation"
          sizes={figureSizes}
        />
        <figcaption>
          The track list under the preview. The ♩ button next to each BPM opens
          tempo and key detection for that track. Release data from Discogs.
        </figcaption>
      </figure>
      <p>
        The BPM and the key are worked out right in the browser, from a file, a
        recording, or whatever you play into a microphone or line-in, and the
        audio is never uploaded. The iPhone app does the same on the phone
        itself: hold it near the speaker while the record plays, and it shows
        both live.
      </p>
      <p>
        You don’t have to measure every record yourself: the app can also use
        what other people have measured. Sharing your own readings is off unless
        you turn it on. Once it’s on, the BPM and the key you measure go to
        everyone else who looks up that record, without your name. One wrong
        reading could end up on a lot of labels, though, so a shared value fills
        in by itself only once at least two other people agree on it. If only
        one person has shared a reading, the app offers it and leaves the
        decision to you.
      </p>
      <p>
        Both the tempo and the key turned out to be a lot harder than they look.
        The rest of this page is the story: what the research says, what didn’t
        work, and how close I got. I’m keeping the exact recipe to myself, but
        the papers behind it are public, and they’re the interesting part
        anyway. If you only want the numbers, they’re on the app’s{" "}
        <a href="https://crate.jagiello.dev/accuracy">accuracy page</a>.
      </p>

      <h2>Tempo: the number a DJ sees</h2>
      <p>
        Tempo detection sounds like a solved problem: there are decades of
        research papers on it, and every piece of DJ software does it. But the
        papers grade on a generous curve. A tempo usually counts as right if
        it’s within 4% of the reference, and at 174 BPM, that’s 7 BPM either
        way. A label that’s 7 BPM off is simply wrong, so I set a much stricter
        bar: on this page, an answer counts as exact only if it’s within 0.25
        BPM.
      </p>
      <p>
        Exact compared to what, though? I didn’t want some abstract “true”
        tempo; I wanted the number a DJ sees on the decks, and the decks show
        whatever rekordbox worked out. My collection in rekordbox 7.2.20 holds
        10,780 tracks (the whole archive is about 25,000 audio files). About 8,500 of
        them, mostly hardcore, jungle, drum & bass, hip hop, breaks, techno,
        and house, have a beat grid with one steady tempo, and those grids
        became my answer key.
      </p>
      <p>
        Getting the number precise turned out to be the easy part. The hard part
        is the octave error: answering 87 when the right answer is 174, a factor
        of two off. (The term is borrowed from pitch, where doubling the
        frequency takes a note up an octave.) Drum & bass is counted at 174 BPM,
        not 87, and hip hop at 90, not 180. That’s a convention, and the audio
        alone often doesn’t settle it: a breakbeat tends to repeat every two
        beats, so its strongest repetition sits at half the tempo DJs count.
        Hearing the pulse is one thing; guessing which number a DJ would count
        is another.
      </p>
      <p>
        So how do you find it? Most of the research splits the job into the same
        four steps, and so does crate-labels:
      </p>
      <ol>
        <li>
          <strong>Hear the hits.</strong> First, the audio is cut into short
          slices, and each slice is split into frequency bands, like the keys of
          a piano. Line the slices up side by side and you get a spectrogram.
          From it comes an onset envelope: a curve that jumps whenever a new
          sound starts, such as a kick, a snare, or a new note. A note that
          wobbles or slides can look like a string of new hits.{" "}
          <a href="https://web.archive.org/web/20261001131634/https://www.dafx.de/paper-archive/2013/papers/09.dafx2013_submission_12.pdf">
            Böck and Widmer’s SuperFlux (2013)
          </a>{" "}
          fixes that by comparing each band with the loudest neighboring band a
          moment earlier.
        </li>
        <li>
          <strong>Find what repeats.</strong> Next, the envelope is compared
          with a copy of itself, shifted later in time. When the shift is
          exactly one beat, hits land on hits and the match is strong; this
          trick is called autocorrelation. The shifts that match best become the
          candidate tempos.
        </li>
        <li>
          <strong>Choose the octave.</strong> Now for the tricky part: picking
          one. A small model weighs the evidence for each candidate, and how
          clearly the winner wins is the confidence the app shows. It learned
          that from the rekordbox grids, with others held back for testing.
        </li>
        <li>
          <strong>Pin it down.</strong> Finally, one fixed beat grid is laid
          over the whole recording, and its tempo is nudged until the grid lines
          up best with the hits. On a steady track, that pins the tempo down to a
          few hundredths of a BPM.
        </li>
      </ol>

      <h2>Choosing the octave</h2>
      <p>
        Step 3 is where most of the work went, and where most of the papers come
        in.
      </p>
      <p>
        The starting point is an observation: two ways of measuring repetition
        make opposite mistakes. Autocorrelation rewards half the tempo, because
        a pattern that repeats every beat also repeats every two beats. A
        Fourier transform does the opposite: a steady pulse has energy at the
        beat frequency and its multiples, but none at half of it.{" "}
        <a href="https://doi.org/10.1155/2007/67215">Peeters (2007)</a> and{" "}
        <a href="https://doi.org/10.1109/ICASSP.2010.5495219">
          Grosche, Müller, and Kurth (2010)
        </a> point this out, and the true tempo is where the two views agree.
      </p>
      <figure className="project-figure">
        <div className="chart-frame">
          <TempoViews />
        </div>
        <figcaption>
          Two views of the same idealized pulse at 174 BPM. Autocorrelation
          finds it repeating every beat, but also every two, three, and four
          beats, which read as 87, 58, and 43.5 BPM. The Fourier transform finds
          energy at the beat frequency and its multiples, 348 and 522 BPM, but
          none at half of it. Only the true tempo shows up in both. It’s a
          sketch, not a measurement: real music blurs both views.
        </figcaption>
      </figure>
      <p>Other papers attack the octave problem from other angles:</p>
      <ul>
        <li>
          <strong>Bars.</strong> Repetition at the length of a bar helps tell a
          beat from its half and double.{" "}
          <a href="https://doi.org/10.5281/zenodo.4245498">
            Böck and Davies (2020)
          </a>{" "}
          show what that wider view is worth, and{" "}
          <a href="https://doi.org/10.5281/zenodo.1416026">
            Böck, Krebs, and Widmer (2015)
          </a>{" "}
          describe the extra peaks that syncopation leaves behind, which is
          another way to end up at the wrong tempo.
        </li>
        <li>
          <strong>How fast it feels.</strong>{" "}
          <a href="https://doi.org/10.5281/zenodo.1416054">
            Anders Elowsson (2016)
          </a>{" "}
          built a beat tracker that steers its tempo with an estimate of how
          fast the music is overall. It’s a good way to tell a drum & bass track
          whose strongest pulse is at 87 BPM from hip hop at 90: the numbers are
          too close for tempo alone to decide, but how busy the track sounds
          can.
        </li>
        <li>
          <strong>What the record is.</strong> Drum & bass is fast and hip hop
          is slow, so the style alone says a lot.{" "}
          <a href="https://doi.org/10.5281/zenodo.851139">
            Hörschläger, Vogl, Böck, and Knees (2015)
          </a>{" "}
          cut octave errors in electronic music with style information taken from
          Wikipedia. I have it easier, because Discogs lists the styles of nearly
          every record. In the app, a style settles ambiguous audio but doesn’t
          overrule clear audio.
        </li>
      </ul>
      <figure className="project-figure project-figure-narrow">
        <Image
          src={bpmKey}
          alt="The Detect BPM and key dialog for 4-Mega’s Drop This: 151.45 BPM, Confident 100%, steady tempo, with buttons Use 151, half 75.72, and double 302.90, a note that this record’s styles prefer 125–200 BPM, and the key 2A marked Check it, with 3A a fifth up, 2B relative, and 1A a fifth down as alternatives"
          sizes="(min-width: 500px) 458px, 100vw"
        />
        <figcaption>
          Detection from a file: 4-Mega’s Drop This, a 1992 breakbeat hardcore
          12″. Its styles make 125–200 BPM the preferred range, and half and
          double are one click away. The key reads 2A in Camelot notation (more
          on that below), with its neighbors on the wheel as alternatives.
        </figcaption>
      </figure>

      <h2>How well the tempo works</h2>
      <p>
        With this many ideas to try, it’s easy to fool yourself, so every one had
        to pass the same test. A change had to beat the previous version on tracks
        it hadn’t learned from: the tracks were split into five parts, and the
        model was trained on four and tested on the fifth, five times over.
        (That’s called cross-validation.) The ideas came from about 80 tempo
        papers, and most of them didn’t survive. Some added next to nothing:
        training on time-stretched copies, snapping answers to whole numbers,
        features for the kick–snare backbeat. One change would have scored 0.61
        percentage points higher, but only by folding every tempo above 180 to
        half, the way rekordbox does. A gabber record belongs on a label at 200,
        not 100, so that one was out too.
      </p>
      <p>
        For the final model, I wrote down a separate test set and the rule for
        what would count as a win before scoring it, and then scored it exactly
        once. On that test set, on whole tracks and with styles, 94.0% of
        answers were exact, up from 92.7% for the previous version. The styles
        came from the files’ genre tags, which are noisier than Discogs styles.
        Those figures leave out 8 tracks where rekordbox’s grid sits at half the
        tempo DJs count; with them, it was 93.1%, up from 91.8%. The test set
        has fewer of the hardest tempos than my library, so these numbers are a
        little generous; the improvement is what counts. On 30-second clips, it
        was 92.9%. In the browser, the whole thing takes under a second for a
        6-minute track.
      </p>
      <p>
        I’ve since added two small rules for rare cases, so those figures are
        from before them. Across about 8,000 tracks of my library, they changed
        17 readings, each from above 180 BPM to half, which is where rekordbox
        has them. That isn’t free: most of the 17 are hardcore records that DJs
        count at the faster tempo. When the app knows the record’s style, that
        settles it. When it doesn’t, a gabber record can still end up at half,
        and the 2× button next to the result puts it right.
      </p>
      <p>
        Then came the awkward part: an audio-fingerprint audit in the style of{" "}
        <a href="https://doi.org/10.5281/zenodo.1417973">
          Haitsma and Kalker (2002)
        </a> found that 116 of the test tracks were copies of recordings the
        model had trained on, and that the cross-validation folds shared copies
        too. I had kept copies together by matching their tags, but most of my
        FLACs have no artist tag, so an untagged FLAC never matched the tagged
        MP3 of the same release. With the copies removed, the new model still
        beat the old one on the test set, 93.7% to 92.1%. Phew.
      </p>
      <p>
        I mostly use the app with records played on a turntable, so I also ran
        300 of the tracks through a simulated one: a slightly fast platter, wow
        and flutter, a narrowed frequency band, noise, and crackle. In
        cross-validation, with the copies dropped from the scoring (the models
        weren’t retrained without them), 85.8% of whole tracks were exact, up
        from 81.3%. On 30-second clips, the gain, from 77.2% to 80.1%, is too
        small to be sure of.
      </p>
      <p>
        Beating my own previous version doesn’t prove much, so I also ran other
        methods on an older set of 600 tracks. Fair warning: that set flatters
        crate-labels. It was used to tune the previous version, and it was never
        checked for copies of training recordings. Agreeing with rekordbox’s
        octave to within a quarter of a BPM also isn’t what these methods were
        built for. With that out of the way: crate-labels scored 95.2% on whole
        tracks and 94.3% on 30-second clips. The small model of Beat This (
        <a href="https://doi.org/10.5281/zenodo.14877491">
          Foscarin, Schlüter, and Widmer, 2024
        </a>), a neural network that finds beats, scored 80.8% when I took the
        tempo from the beats it found in the same clips, with no styles. Its
        octave was usually right, 92% of the time within the usual 4%, but about
        one answer in nine was a BPM or so off, which is wrong on a label. On
        whole tracks,{" "}
        <a href="https://doi.org/10.1109/TASL.2006.885257">
          Davies and Plumbley’s beat tracker (2007)
        </a>, in the Queen Mary implementation with Mixxx’s grid fit, scored
        81.2%;{" "}
        <a href="https://doi.org/10.1109/TASLP.2014.2348916">
          Percival and Tzanetakis’s tempo estimator (2014)
        </a>, 71.7%; and{" "}
        <a href="https://doi.org/10.1080/09298210701653344">
          Ellis’s dynamic-programming beat tracker (2007)
        </a>, in librosa, 68.5%. Those three got the record’s styles and a step
        that fits a precise tempo to their beats.
      </p>
      <p>
        The most revealing number is this one: if half or double counts as
        right, Percival and Tzanetakis’s estimator is exact 97.7% of the time,
        just ahead of crate-labels’ 97.5%. With the fitting step added, it finds
        the pulse just as precisely; what it misses is the octave a DJ would
        count. About half of crate-labels’ own remaining errors are octave
        errors too, mostly at the extremes: tracks at 70–100 BPM read as double,
        and tracks near 180 as half. The rekordbox analysis I compare against
        covers 70–180 BPM and stores faster tracks at half tempo, so at that end
        it’s partly a matter of convention.
      </p>

      <h2>Key: from pitch classes to Camelot</h2>
      <p>
        Key detection is a different beast. A key is a home note, the tonic,
        plus a mode, major or minor, so there are 24 keys in all. Many DJs skip
        the note names and use the Camelot wheel instead: 12 numbers around a
        clock, each a fifth (seven semitones) up from the last, with minor keys
        on an inner ring marked A and major keys on an outer ring marked B. 8A
        is A minor, and 8B is C major. One step around the wheel (8A to 9A) is a
        fifth, and a hop from the inner ring to the outer (8A to 8B) gets you
        the relative key, which uses the same notes. A minor to A major, on the
        other hand, is the parallel key, which shares the tonic. Keys next to
        each other on the wheel usually mix well.
      </p>
      <figure className="project-figure">
        <div className="chart-frame">
          <CamelotWheel />
        </div>
        <figcaption>
          The Camelot wheel: minor keys (A) on the inside, major keys (B) on the
          outside, and a fifth between each number and the next. Am is A minor,
          D♭ is D-flat major, and so on. Marked: 8A, A minor, and the three keys
          next to it, the ones that usually mix well with it.
        </figcaption>
      </figure>
      <p>
        The classic approach starts with a psychology experiment.{" "}
        <a href="https://doi.org/10.1037/0033-295X.89.4.334">
          Carol Krumhansl and Edward Kessler (1982)
        </a> played listeners something that establishes a key, such as a chord
        or a chord cadence, followed by a single tone, and asked them to rate
        from 1 to 7 how well the tone fit. Averaged over listeners, the ratings
        give a profile: how strongly each of the 12 notes belongs to a major
        key, and to a minor one. To find a piece’s key, the Krumhansl–Schmuckler
        algorithm (
        <a href="https://doi.org/10.1093/acprof:oso/9780195148367.001.0001">
          Krumhansl, 1990
        </a>) adds up how long each of the 12 pitch classes (C, C♯, D, and so
        on, in any octave) sounds in the piece, and correlates that with the
        profile shifted to each of the 12 tonics. The best match wins.{" "}
        <a href="https://doi.org/10.2307/40285812">Temperley (1999)</a> later
        took the algorithm apart and proposed better profiles.
      </p>
      <p>
        There’s a catch: those methods were designed for the notes in a score,
        and audio doesn’t come with notes. It first has to be turned into pitch
        classes, and the standard way to do that is{" "}
        <a href="https://hdl.handle.net/10803/7537">
          Emilia Gómez’s Harmonic Pitch Class Profile (2006)
        </a>. Every step along the way fixes a specific problem, and there’s a
        paper for each:
      </p>
      <ul>
        <li>
          <strong>A loud bass line.</strong> In dance music, the bass can easily
          drown out everything else.{" "}
          <a href="https://doi.org/10.5281/zenodo.1416740">Klapuri (2006)</a>{" "}
          whitens the spectrum, which evens out its loud regions.
        </li>
        <li>
          <strong>A coarse frequency grid.</strong> A spectrum measures
          frequency in steps, and near the bottom of the range, one step can be a
          big part of a semitone. So each peak is placed between the steps by
          fitting a parabola through it, as in{" "}
          <a href="https://hdl.handle.net/10230/33794">
            Smith and Serra’s PARSHL (1987)
          </a>.
        </li>
        <li>
          <strong>A record that isn’t at A = 440 Hz.</strong> Records aren’t
          always tuned to standard pitch, and a pitch fader moves everything
          anyway. The fix is to turn each peak’s offset from the nearest semitone
          into an arrow on a clock face, where a full turn is one semitone. Add
          up the arrows: the sum’s direction says how sharp or flat the record is
          (
          <a href="https://doi.org/10.5281/zenodo.1416294">
            Dressler and Streich, 2007
          </a>), and its length says how much the peaks agree. If it’s too
          short, the peaks share no tuning, which usually means drums or noise.
          There’s a whole field for this kind of math, called circular statistics
          (
          <a href="https://doi.org/10.1002/9780470316979">
            Mardia and Jupp, 2000
          </a>).
        </li>
      </ul>
      <p>
        What comes out is 12 numbers, one per pitch class, to compare with the 24
        keys. Listeners’ ratings are one thing to compare them with; what dance
        music really sounds like is another.{" "}
        <a href="https://doi.org/10.5281/zenodo.1101082">GiantSteps-MTG Key</a>,
        a set of key-annotated dance music excerpts from Beatport collected by
        Ángel Faraldo, is where crate-labels learned that. I call this the
        classical estimator. Its nemesis is old-skool hardcore and jungle, with
        their pitched samples and heavy breaks.
      </p>
      <figure className="project-figure">
        <div className="chart-frame">
          <ul className="chart-legend mono" aria-label="Legend">
            <li>
              <span className="chart-swatch chart-listeners" aria-hidden="true" />
              Listeners’ ratings (Krumhansl and Kessler, 1982)
            </li>
            <li>
              <span className="chart-swatch chart-dance" aria-hidden="true" />
              Measured in dance music (GiantSteps-MTG Key)
            </li>
          </ul>
          <div className="chart-pair">
            {profiles.map((profile) => (
              <ProfileChart key={profile.mode} {...profile} />
            ))}
          </div>
          <details className="chart-table">
            <summary className="mono">The numbers</summary>
            {/* Focusable so the table can be scrolled from the keyboard on
                a narrow screen. */}
            <div role="region" aria-label="Key profile values" tabIndex={0}>
              <table>
                <caption className="sr-only">
                  Each pitch class’s share of the key profile, in C, for
                  listeners’ ratings and for dance music
                </caption>
                <thead>
                  <tr>
                    <th scope="col">Tone</th>
                    {profiles.map((profile) => [
                      <th key={`${profile.mode} listeners`} scope="col">
                        {profile.mode}, listeners
                      </th>,
                      <th key={`${profile.mode} dance`} scope="col">
                        {profile.mode}, dance
                      </th>,
                    ])}
                  </tr>
                </thead>
                <tbody>
                  {pitchClasses.map((name, i) => (
                    <tr key={name}>
                      <th scope="row">{name}</th>
                      {profiles.map((profile) => [
                        <td key={`${profile.mode} listeners`}>{percent(profile.listeners[i])}</td>,
                        <td key={`${profile.mode} dance`}>{percent(profile.dance[i])}</td>,
                      ])}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </details>
        </div>
        <figcaption>
          What a musical key looks like in numbers, shifted to C and scaled to
          add up to 100%. Orange is how well listeners rated each tone in a key;
          blue is how much of each pitch class crate-labels hears in the dance
          tracks of GiantSteps-MTG Key, averaged over the tracks. Major keys
          agree closely. In minor, dance music leans much less on the minor
          third (E♭) than the ratings do, and its flat seventh (B♭) clearly
          outweighs the leading tone (B). That’s the natural minor most dance
          music uses.
        </figcaption>
      </figure>

      <h2>The key network</h2>
      <p>
        The classical estimator does a decent job, but a neural network reads
        keys more accurately. The first ones I shipped followed Filip
        Korzeniowski and Gerhard Widmer’s{" "}
        <a href="https://doi.org/10.5281/zenodo.1492399">
          “Genre-agnostic key classification with convolutional neural networks”
          (2018)
        </a>. It treats a spectrogram like a picture and runs it through layers
        of small pattern detectors, the way an image classifier would. What comes
        out is a probability for each of the 24 keys.
      </p>
      <p>
        They had one stubborn habit, though: they kept hearing major keys as
        minor. Training longer didn’t fix it, and neither did a bigger network or
        a better balance of major and minor tracks. So I went back to the papers,
        and a few of them changed how I look at the problem:
      </p>
      <ul>
        <li>
          <strong>All keys are the same key.</strong> Play a song a semitone
          higher and it’s still the same song, just in the next key up.{" "}
          <a href="https://arxiv.org/abs/1906.07145">
            Elowsson and Friberg (2019)
          </a>{" "}
          built that into a small network that predicts how major or minor a
          piece sounds, and it agreed with a panel of listeners better than
          individual listeners did. STONE (
          <a href="https://doi.org/10.5281/zenodo.14877489">Kong et al., 2024</a>
          ) uses the same idea to learn from music that nobody has labeled at
          all.
        </li>
        <li>
          <strong>Major or minor is a question of its own.</strong> STONE on its
          own can’t tell C major from A minor, because they share the same notes.
          Its successor, S-KEY (
          <a href="https://doi.org/10.1109/ICASSP49660.2025.10890222">
            Kong et al., 2025
          </a>), adds a second exercise just for that, and catches up with
          networks trained on labeled music.
        </li>
        <li>
          <strong>Chords give the key away.</strong>{" "}
          <a href="https://doi.org/10.1561/116.00000052">
            Wu and Yoshii (2022)
          </a>{" "}
          estimate chords and keys together. In their basic setup, a network that
          also had to know the chords mixed up major and minor on the same home
          note less often than one that only looked for the key.
        </li>
      </ul>
      <p>
        In December 2026, I replaced the old network with one I designed myself.
        It’s on the web now, and the iPhone app gets it with its next version.
        It builds on this line of research and adds a few ideas of my own. It
        learned from GiantSteps-MTG Key; from FMAK, a key dataset built from the
        Free Music Archive by{" "}
        <a href="https://doi.org/10.5281/zenodo.10719860">
          Stella Wong and Gandalf Hernandez (2023)
        </a>; and from more Free Music Archive clips that came without a key. For
        those, I used the answers of{" "}
        <a href="https://arxiv.org/abs/2610.05336">
          SheetSage2 (Jiang et al., 2026)
        </a>, a much larger published model that turns recordings into lead
        sheets. Since vinyl is what I mostly feed it, some of the training clips
        also go through a simulated turntable. None of that music is in the app,
        and there’s no way to get a song back out of the network: all it keeps is
        459 KB of numbers.
      </p>
      <p>
        The part that runs in the app is plain Go, without a machine-learning
        library. The iPhone app runs that Go code as it is. The browser runs the
        same network in TypeScript, and tests check that the two give the same
        answers.
      </p>
      <p>
        The classical estimator didn’t retire, though. It still runs alongside
        the network. It measures how far the record is from standard pitch, so
        the audio can be corrected before the network reads it. On audio 40 cents
        off (a cent is a hundredth of a semitone), that raised exact answers in
        cross-validation from 47–51% to 59–62%, measured on the first network I
        shipped. It also helps decide when to say “no clear key,” and if the
        network’s weights can’t load, it answers on its own.
      </p>
      <p>
        Plenty of ideas didn’t make the cut. Two from the days of the earlier
        network: self-supervised pre-training on unlabeled audio from my library,
        after STONE, and distilling two networks into one. Neither beat the
        network I had by enough to be worth the trouble.
      </p>

      <h2>How the key compares with Mixed In Key and rekordbox</h2>
      <p>
        For the final score, the network was tested once on GiantSteps Key{" "}
        (<a href="https://doi.org/10.5281/zenodo.1414996">Knees et al., 2015</a>),
        a different set from GiantSteps-MTG Key: 604 Beatport previews it never
        trained on, though earlier versions were scored on it too. Two numbers
        matter. One is the share of keys it gets exactly right. The other is the
        weighted score from{" "}
        <a href="https://web.archive.org/web/20240715181744/https://www.music-ir.org/mirex/wiki/2017:Audio_Key_Detection">
          MIREX
        </a>
        , the research community’s yearly evaluation: full credit for the right
        key, half for a fifth away, 0.3 for the relative key, and 0.2 for the
        parallel key. Here’s the network next to everything else I could find
        scored on the same tracks:
      </p>
      <div
        className="score-table"
        role="region"
        aria-label="Key detection scores on GiantSteps Key"
        tabIndex={0}
      >
        <table>
          <caption>
            Key detection on GiantSteps Key, 604 previews, best weighted score
            first
          </caption>
          <thead>
            <tr>
              <th scope="col">Detector</th>
              <th scope="col">Exact keys</th>
              <th scope="col">Weighted (MIREX)</th>
              <th scope="col">Unrelated key</th>
            </tr>
          </thead>
          <tbody>
            {keyScores.map((row) => (
              <tr key={row.name} className={row.ours ? "score-ours" : undefined}>
                <th scope="row">{row.name}</th>
                <td>{row.exact}</td>
                <td>{row.weighted}</td>
                <td>{row.unrelated}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <p>
        Knees and colleagues tested rekordbox 3.2.2 and Mixed In Key 7 when
        they published the set in 2015. Mixed In Key 8.3 and rekordbox 7.1.2
        come from the table in the{" "}
        <a href="https://github.com/a1ex90/MusicalKeyCNN">MusicalKeyCNN</a>{" "}
        project, added in June 2025, which lists that rekordbox as “7.12”: 7.1.2,
        since rekordbox 7.1.4, whose release notes say its key analysis got more
        accurate, came out the month after. Korzeniowski and Widmer report their
        own network, and I ran Mixed In Key 12 myself. The last column is the
        share of answers that aren’t the key, a fifth, the relative, or the
        parallel; a dash means nobody published it.
      </p>
      <p>
        I wanted today’s rekordbox in there too, so I imported the 604 previews
        into rekordbox 7.2.20, the version I use, and let it analyze them. One
        catch: I had Cloud Analysis switched on, and rekordbox’s own log says it
        analyzed only 289 of the previews on my Mac. For the other 315, it
        fetched results from its cloud. So that row is what rekordbox 7.2.20
        showed me, not purely its own work. On the 289 it did analyze itself, it
        gets 55.7% of keys right.
      </p>
      <p>
        Before anyone gets too excited: with only 604 tracks, the network’s true
        exact score could plausibly be anywhere from roughly 66% to 73% (a 95%
        confidence interval). So on exact keys, it’s on par with Korzeniowski
        and Widmer’s network and every version of Mixed In Key, and clearly
        ahead of both recent rekordbox versions and my classical estimator. It’s
        also on par with the network it replaced, which got 69.0%. On these
        tracks, the new design isn’t a leap.
      </p>
      <p>
        The odd one out is rekordbox 3.2.2, from 2015. On exact keys it’s within reach,
        but on the weighted score it’s clearly ahead, and the last column shows
        why: when it’s wrong, it’s almost always wrong by a neighbor. Only 6.8%
        of its answers are unrelated to the right key, while the network, like
        every Mixed In Key, has about twice that. Some of those aren’t really
        mistakes. Daniel G. Camhi and Ángel Faraldo later re-annotated the set
        as{" "}
        <a href="https://doi.org/10.5281/zenodo.4153506">GiantSteps+</a>, and
        for 33 of the network’s 78 unrelated answers, the new label is exactly
        the key the network gave. Nobody has scored rekordbox 3.2.2 against
        GiantSteps+, though, so I can’t tell how much of its lead is in the
        labels.
      </p>
      <p>
        More than half of the network’s mistakes land on closely related keys:
        6.1% of its answers are a fifth away and 6.8% the relative key, both
        neighbors on the wheel, and 4.5% are the parallel key. So the app offers
        the fifths and the relative key as one-click alternatives, and the
        parallel key when the network rates it highly.
      </p>
      <p>
        The weak spot is still major keys in dance music. In cross-validation on
        GiantSteps-MTG Key, the new design gets 53.7% of major keys right, up from
        46.1%, and 78.9% of minor ones, up from 77.2%. On GiantSteps Key it’s 41
        of the 93 major keys, against 380 of the 511 minor ones, and neither
        Mixed In Key 12 nor rekordbox 7.2.20 does better, with 35 of the 93 each.
        Part of that may be the answer key. GiantSteps Key was built from
        corrections that listeners sent in for wrong keys, so it’s full of tracks
        whose key is easy to get wrong. And in GiantSteps+, about one track in
        five has no single clear key at all.
      </p>

      <h3>The same tracks, with corrected keys</h3>
      <p>
        So I ran the comparison again, this time against GiantSteps+. In November
        2026, the makers of Kuartz, another DJ program, published{" "}
        <a href="https://kuartz.app/learn/key-detection-benchmark">
          their own test
        </a>{" "}
        on these tracks, along with every key that Kuartz, Mixed In Key 11, and
        Traktor Pro 4 found. I haven’t rerun those three; I took the keys from
        their file, added Mixed In Key 12 and my network, and scored all five the
        same way, on the 466 tracks in that file with one clear key:
      </p>
      {modeScoreTable(
        "Key detection scores against GiantSteps+",
        "Key detection against the corrected keys of GiantSteps+, 466 dance tracks (58 major, 408 minor), most exact keys first",
        correctedScores,
      )}
      <p>
        The gaps at the top are small enough to be luck. The network is 1.3
        percentage points behind Kuartz, and the 95% confidence interval runs
        from 3.9 behind to 1.3 ahead. It’s 2.4 points ahead of Mixed In Key 12,
        and that one runs from 0.6 behind to 5.4 ahead. So on dance music, the
        network is on par with Kuartz and with both versions of Mixed In Key, and
        clearly ahead of Traktor. Kuartz is better at minor keys. In major keys
        the network comes out on top, but with only 58 of those tracks, its lead
        over Kuartz there could still be luck.
      </p>

      <h3>Music of all styles</h3>
      <p>
        All of that is dance music, so I also set aside 620 songs of all styles
        from FMAK, by artists the network never trained on, and scored the
        network on them once, at the very end. They’re 30-second clips. Later I
        ran Mixed In Key 12 on the same clips:
      </p>
      {modeScoreTable(
        "Key detection scores on 620 songs of all styles",
        "Key detection on 620 FMAK songs of all styles (298 major, 322 minor), most exact keys first",
        allStylesScores,
      )}
      <p>
        This is where the new network pulls ahead. Its lead over Mixed In Key 12
        is 13.5 points, with a confidence interval from 10.0 to 17.1, and most of
        it comes from major keys. Two things to keep in mind, though. The network
        also learned from FMAK, just from other artists, so it’s used to the way
        these keys were labeled. And 30 seconds is short: normally, both would
        hear the whole track. The network before this one may even have trained on
        some of these songs, and it still came out 10.3 points behind.
      </p>

      <h2>Listening live</h2>
      <p>
        Listen reads a record while it plays, through a microphone or a line-in.
        The first tempo reading comes after 8 seconds, then a new one every 2
        seconds from the last 30 seconds of audio, while the key builds up over
        the whole listen. With the new network, a confident key counts as settled
        after 40 seconds of music: in my tests, about 94% of those readings matched the key of the
        whole track. If the audio has a gap, from a pause, a dropout, or
        the browser falling behind, the tempo reading starts over.
      </p>
      <p>
        I tried smarter ways of combining the readings: a filter that tracks the
        tempo over time, a running tally that slowly forgets, a window that
        grows, and holding the reading through breakdowns. None beat reading
        each window on its own by more than a percentage point. When a reading
        is wrong, it’s usually wrong at a consistent octave rather than
        flickering, so there wasn’t much for a smarter rule to fix.
      </p>
      <p>
        You can try it yourself, without logging in: open{" "}
        <a href="https://crate.jagiello.dev/vinyl-bpm">the listening page</a>,
        press Listen, and play a record near your phone or computer. It tells
        you the BPM and key, one track at a time. The same page shows how to tap
        out the BPM and find the key by ear.
      </p>

      <h2>Reading list</h2>
      <p>
        Here are the papers behind this page, grouped by the part they play. I
        wrote crate-labels’ own estimators from the papers rather than
        borrowing code from the libraries that come with them.
      </p>
      <h3>Finding the tempo</h3>
      <ul className="refs">
        <li>
          Böck and Widmer,{" "}
          <a href="https://web.archive.org/web/20261001131634/https://www.dafx.de/paper-archive/2013/papers/09.dafx2013_submission_12.pdf">
            “Maximum filter vibrato suppression for onset detection”
          </a>
          , DAFx 2013. SuperFlux: the onset envelope’s maximum filter.
        </li>
        <li>
          Peeters,{" "}
          <a href="https://doi.org/10.1155/2007/67215">
            “Template-based estimation of time-varying tempo”
          </a>
          , EURASIP Journal on Advances in Signal Processing, 2007. Why
          Fourier and autocorrelation views make opposite octave errors.
        </li>
        <li>
          Grosche, Müller, and Kurth,{" "}
          <a href="https://doi.org/10.1109/ICASSP.2010.5495219">
            “Cyclic tempogram: a mid-level tempo representation for music
            signals”
          </a>
          , ICASSP 2010. The same point, for tempograms.
        </li>
        <li>
          Böck, Krebs, and Widmer,{" "}
          <a href="https://doi.org/10.5281/zenodo.1416026">
            “Accurate tempo estimation based on recurrent neural networks and
            resonating comb filters”
          </a>
          , ISMIR 2015. The extra peaks that syncopation leaves.
        </li>
        <li>
          Böck and Davies,{" "}
          <a href="https://doi.org/10.5281/zenodo.4245498">
            “Deconstruct, analyse, reconstruct: how to improve tempo, beat,
            and downbeat estimation”
          </a>
          , ISMIR 2020. Bar-level context.
        </li>
        <li>
          Elowsson,{" "}
          <a href="https://doi.org/10.5281/zenodo.1416054">
            “Beat tracking with a cepstroid invariant neural network”
          </a>
          , ISMIR 2016. A speed estimate that steers the tempo octave, after
          Elowsson and Friberg,{" "}
          <a href="https://doi.org/10.1121/1.4919306">
            “Modeling the perception of tempo”
          </a>
          , JASA 2015.
        </li>
        <li>
          Hörschläger, Vogl, Böck, and Knees,{" "}
          <a href="https://doi.org/10.5281/zenodo.851139">
            “Addressing tempo estimation octave errors in electronic music by
            incorporating style information extracted from Wikipedia”
          </a>
          , SMC 2015. Style as a guide to the tempo octave.
        </li>
      </ul>
      <h3>Tempo, compared against or used to check</h3>
      <ul className="refs">
        <li>
          Foscarin, Schlüter, and Widmer,{" "}
          <a href="https://doi.org/10.5281/zenodo.14877491">
            “Beat This! Accurate beat tracking without DBN postprocessing”
          </a>
          , ISMIR 2024.
        </li>
        <li>
          Davies and Plumbley,{" "}
          <a href="https://doi.org/10.1109/TASL.2006.885257">
            “Context-dependent beat tracking of musical audio”
          </a>
          , IEEE Transactions on Audio, Speech, and Language Processing,
          2007.
        </li>
        <li>
          Percival and Tzanetakis,{" "}
          <a href="https://doi.org/10.1109/TASLP.2014.2348916">
            “Streamlined tempo estimation based on autocorrelation and
            cross-correlation with pulses”
          </a>
          , IEEE/ACM Transactions on Audio, Speech, and Language Processing,
          2014.
        </li>
        <li>
          Ellis,{" "}
          <a href="https://doi.org/10.1080/09298210701653344">
            “Beat tracking by dynamic programming”
          </a>
          , Journal of New Music Research, 2007.
        </li>
        <li>
          Haitsma and Kalker,{" "}
          <a href="https://doi.org/10.5281/zenodo.1417973">
            “A highly robust audio fingerprinting system”
          </a>
          , ISMIR 2002. The fingerprints behind the duplicate audit.
        </li>
      </ul>
      <h3>Finding the key</h3>
      <ul className="refs">
        <li>
          Krumhansl and Kessler,{" "}
          <a href="https://doi.org/10.1037/0033-295X.89.4.334">
            “Tracing the dynamic changes in perceived tonal organization in a
            spatial representation of musical keys”
          </a>
          , Psychological Review, 1982. The probe-tone profiles.
        </li>
        <li>
          Krumhansl,{" "}
          <a href="https://doi.org/10.1093/acprof:oso/9780195148367.001.0001">
            Cognitive Foundations of Musical Pitch
          </a>
          , Oxford University Press, 1990; the link is the 2001 reissue. The
          Krumhansl–Schmuckler algorithm.
        </li>
        <li>
          Temperley,{" "}
          <a href="https://doi.org/10.2307/40285812">
            “What’s key for key? The Krumhansl–Schmuckler key-finding
            algorithm reconsidered”
          </a>
          , Music Perception, 1999. Revised profiles, and where the
          probe-tone values in the chart are printed.
        </li>
        <li>
          Gómez,{" "}
          <a href="https://hdl.handle.net/10803/7537">
            “Tonal description of music audio signals”
          </a>
          , PhD thesis, Universitat Pompeu Fabra, 2006. The Harmonic Pitch
          Class Profile.
        </li>
        <li>
          Klapuri,{" "}
          <a href="https://doi.org/10.5281/zenodo.1416740">
            “Multiple fundamental frequency estimation by summing harmonic
            amplitudes”
          </a>
          , ISMIR 2006. Spectral whitening.
        </li>
        <li>
          Smith and Serra,{" "}
          <a href="https://hdl.handle.net/10230/33794">
            “PARSHL: an analysis/synthesis program for non-harmonic sounds
            based on a sinusoidal representation”
          </a>
          , ICMC 1987. Placing a peak between bins.
        </li>
        <li>
          Dressler and Streich,{" "}
          <a href="https://doi.org/10.5281/zenodo.1416294">
            “Tuning frequency estimation using circular statistics”
          </a>
          , ISMIR 2007. The tuning estimate.
        </li>
        <li>
          Mardia and Jupp,{" "}
          <a href="https://doi.org/10.1002/9780470316979">
            Directional Statistics
          </a>
          , Wiley, 2000. The math of averaging angles.
        </li>
        <li>
          Korzeniowski and Widmer,{" "}
          <a href="https://doi.org/10.5281/zenodo.1492399">
            “Genre-agnostic key classification with convolutional neural
            networks”
          </a>
          , ISMIR 2018. The design my first networks followed.
        </li>
        <li>
          Elowsson and Friberg,{" "}
          <a href="https://arxiv.org/abs/1906.07145">
            “Modeling music modality with a key-class invariant pitch chroma
            CNN”
          </a>
          , ISMIR 2019. How major or minor a piece sounds, whatever its key.
        </li>
        <li>
          Kong, Lostanlen, Meseguer-Brocal, Wong, Lagrange, and Hennequin,{" "}
          <a href="https://doi.org/10.5281/zenodo.14877489">
            “STONE: self-supervised tonality estimator”
          </a>
          , ISMIR 2024. Learning keys from unlabeled audio.
        </li>
        <li>
          Kong, Meseguer-Brocal, Lostanlen, Lagrange, and Hennequin,{" "}
          <a href="https://doi.org/10.1109/ICASSP49660.2025.10890222">
            “S-KEY: self-supervised learning of major and minor keys from audio”
          </a>
          , ICASSP 2025. The same, with major and minor told apart.
        </li>
        <li>
          Wu and Yoshii,{" "}
          <a href="https://doi.org/10.1561/116.00000052">
            “Joint chord and key estimation based on a hierarchical variational
            autoencoder with multi-task learning”
          </a>
          , APSIPA Transactions on Signal and Information Processing, 2022.
          Chords and keys together.
        </li>
      </ul>
      <h3>Key, data and scoring</h3>
      <ul className="refs">
        <li>
          Knees, Faraldo, Herrera, Vogl, Böck, Hörschläger, and Le Goff,{" "}
          <a href="https://doi.org/10.5281/zenodo.1414996">
            “Two data sets for tempo estimation and key detection in
            electronic dance music annotated from user corrections”
          </a>
          , ISMIR 2015. GiantSteps Key, the held-out test.
        </li>
        <li>
          Faraldo,{" "}
          <a href="https://doi.org/10.5281/zenodo.1154586">
            “Tonality estimation in electronic dance music: a computational
            and musically informed examination”
          </a>
          , PhD thesis, Universitat Pompeu Fabra, 2017. Describes{" "}
          <a href="https://doi.org/10.5281/zenodo.1101082">
            GiantSteps-MTG Key
          </a>
          , a training set, which is on Zenodo as the Beatport EDM Key
          Dataset.
        </li>
        <li>
          Wong and Hernandez,{" "}
          <a href="https://doi.org/10.5281/zenodo.10719860">
            “FMAK: a dataset of key and mode annotations for the Free Music
            Archive”
          </a>
          , ISMIR 2023 late-breaking demo; the link is the dataset. The extra
          training songs, in{" "}
          <a href="https://doi.org/10.5281/zenodo.12759100">
            the revised version
          </a>{" "}
          released with STONE.
        </li>
        <li>
          Jiang, Yuan, Pan, Xue, Guo, Xia, and LeCun,{" "}
          <a href="https://arxiv.org/abs/2610.05336">
            “SheetSage2: coherent lead-sheet transcription with synthetic
            supervision”
          </a>
          , arXiv, 2026. The keys of the training clips that had none.
        </li>
        <li>
          <a href="https://web.archive.org/web/20240715181744/https://www.music-ir.org/mirex/wiki/2017:Audio_Key_Detection">
            MIREX 2017 Audio Key Detection
          </a>
          . The weighted score.
        </li>
        <li>
          Faraldo,{" "}
          <a href="https://doi.org/10.5281/zenodo.4153506">
            GiantSteps+ EDM Key Dataset
          </a>
          , Zenodo, 2017. Daniel G. Camhi and Ángel Faraldo’s re-annotation of
          GiantSteps Key, used to recheck the network’s unrelated answers.
        </li>
        <li>
          Sommer,{" "}
          <a href="https://github.com/a1ex90/MusicalKeyCNN">MusicalKeyCNN</a>,
          GitHub. A key network inspired by Korzeniowski and Widmer’s; its README
          scores Mixed In Key 8.3 and rekordbox 7.1.2 on GiantSteps Key.
        </li>
      </ul>
      <p>
        PS. The code is private for now, so there’s no public repository to
        link. And if you’ve made it all the way down here, you now know more
        about octave errors than most people would ever want to.
      </p>
    </>
  ),
};
