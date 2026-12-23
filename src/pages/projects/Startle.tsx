import { ArrowUpRight } from "lucide-react";
import CaseStudy, { CaseStudySection, RuledList } from "../../components/CaseStudy";

const safeguards = [
  {
    title: "The emergency stop has to work",
    body: "Startle will not enable scheduled playback unless the global emergency shortcut registers first. Escape closes the current video. Command–Option–Shift–Escape closes it and turns future scares off.",
  },
  {
    title: "It checks twice",
    body: "The app checks active hours, cooldowns, daily limits, pauses, excluded apps, and system activity when it schedules a scare. Then it checks everything again right before playback.",
  },
  {
    title: "macOS does not reveal everything",
    body: "macOS does not always expose Focus state or third-party screen sharing reliably. The app says that plainly instead of pretending those checks are foolproof.",
  },
];

const playbackFlow = [
  { title: "Pick the timing", detail: "Choose fixed intervals, random intervals, or chance-based checks, then limit them to certain days and hours.", file: "ScheduleEngine.swift", path: "StartleCore/ScheduleEngine.swift" },
  { title: "Check before playing", detail: "The scheduler checks pauses, cooldowns, limits, and system activity. It runs one last safety check before the window appears.", file: "ScareCoordinator.swift", path: "StartleCore/ScareCoordinator.swift" },
  { title: "Make it easy to stop", detail: "Escape closes the video. The emergency shortcut closes it and disables future scares. Startle records the result locally.", file: "AppState.swift", path: "StartleApp/AppState.swift" },
];

const projectFacts = [
  ["Role", "Product, design, and engineering"],
  ["Platform", "macOS 14 or later"],
  ["Status", "Pre-release / unsigned preview"],
  ["Data", "Local settings and selected media"],
  ["Built with", "Swift, SwiftUI, AppKit, AVFoundation, Swift concurrency"],
];

const artifact = (
  <>
    <figure>
          <a href="/project-previews/startle-dashboard.png" target="_blank" rel="noopener noreferrer" aria-label="View the Startle dashboard screenshot at full size" className="block overflow-hidden rounded-xl border border-white/15">
            <img
              src="/project-previews/startle-dashboard.webp"
              alt="Startle’s macOS dashboard with playback disabled, scheduling controls, and local activity counts"
              width={2100}
              height={1440}
              loading="eager"
              className="aspect-[2100/880] h-auto w-full object-cover object-top"
            />
          </a>
          <figcaption className="mt-4 flex flex-wrap items-center justify-between gap-2 meta">
            <span>The dashboard keeps playback status and the pause controls together.</span>
            <a href="/project-previews/startle-dashboard.png" target="_blank" rel="noopener noreferrer" className="inline-flex min-h-11 items-center text-link">View full size</a>
          </figcaption>
    </figure>

    <div className="mt-6 flex flex-wrap gap-3">
      <a href="https://github.com/Charlie284/Startle" target="_blank" rel="noopener noreferrer" className="button press">
        Source code <ArrowUpRight size={17} aria-hidden="true" />
      </a>
      <a href="https://github.com/Charlie284/Startle/releases" target="_blank" rel="noopener noreferrer" className="button button-quiet press">
        Unsigned previews <ArrowUpRight size={17} aria-hidden="true" />
      </a>
    </div>

    <section aria-labelledby="startle-flow" className="mt-16 sm:mt-20">
      <h2 id="startle-flow" className="section-title">What happens after you set a schedule</h2>
      <p className="copy mt-4">Here is how one scheduled scare moves through the app. Each step links to the code that handles it.</p>
      <ol className="mt-8 grid gap-8 lg:grid-cols-3 lg:gap-10">
        {playbackFlow.map((step, index) => (
          <li key={step.file} className="flex flex-col border-t border-white/15 pt-5">
            <span className="font-hero text-xl font-semibold text-[#ff6842]" aria-hidden="true">{index + 1}</span>
            <h3 className="item-title mt-2">{step.title}</h3>
            <p className="copy mt-2">{step.detail}</p>
            <a href={`https://github.com/Charlie284/Startle/blob/main/Sources/${step.path}`} target="_blank" rel="noopener noreferrer" className="text-link mt-auto inline-flex min-h-11 items-center gap-2 pt-4 text-[0.9375rem]">
              {step.file} <ArrowUpRight size={15} aria-hidden="true" />
            </a>
          </li>
        ))}
      </ol>
    </section>
  </>
);

export default function Startle() {
  return (
    <CaseStudy
      path="/projects/startle"
      title="Startle"
      icon={
        <button type="button" data-egg="startle" aria-label="Poke the Startle icon" className="shrink-0">
          <img src="/startle-app-icon.webp" alt="" width={72} height={72} className="h-14 w-14 rounded-xl sm:h-[4.5rem] sm:w-[4.5rem]" />
        </button>
      }
      lead="A menu bar app that plays local videos on a schedule. The hard part was not the timer. It was making every interruption safe and easy to stop."
      facts={projectFacts}
      artifact={artifact}
    >
      <CaseStudySection title="Why it got complicated">
        <p>
          Startle plays videos you choose from your own Mac. It supports
          random, fixed, and chance-based schedules, active windows, cooldowns,
          daily limits, and temporary pauses.
        </p>
        <p>
          The app is supposed to interrupt you, which makes control the whole
          problem. Every scare needs an obvious way out, and the app should skip
          playback when the signals macOS provides say it is a bad time.
        </p>
      </CaseStudySection>

      <CaseStudySection title="How I keep it under control">
        <RuledList items={safeguards} />
        <p>Safety checks reduce risk; they do not replace consent or judgment.</p>
      </CaseStudySection>

      <CaseStudySection id="startle-privacy" title="Local by design">
        <p>
          Your videos stay where you put them. Startle keeps security-scoped
          bookmarks, settings, and a limited activity history on your Mac. It does
          not copy or upload media, and it has no analytics, ads, or telemetry.
        </p>
        <p>
          Startle is still pre-release. You can build it from source or try an unsigned
          preview, but I am not calling it a trusted download until the packaged app is
          signed with Developer ID, notarized, and tested as a package.
        </p>
      </CaseStudySection>
    </CaseStudy>
  );
}
