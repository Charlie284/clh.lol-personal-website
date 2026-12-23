import CaseStudy, { CaseStudySection, RuledList } from "../../components/CaseStudy";

const decisions = [
  {
    title: "Separate the bell from the class",
    body: "Two half-blocks can share the same start and end time. The countdown follows that shared time window, while a personal schedule determines which class to show. Keeping those jobs separate lets the same bell schedule work for different students.",
  },
  {
    title: "Keep the schedule when a refresh fails",
    body: "New schedule data merges into a saved cache. A failed request leaves the cached days available and records the refresh error. Looking at another month also preserves the days already loaded.",
  },
  {
    title: "Give the widget its own copy",
    body: "The iOS widget runs separately from the Flutter app. A native bridge passes upcoming schedule data into a shared App Group cache, where the widget can read it for its timeline. Campus and Early Bird preferences travel across that bridge too.",
  },
];

const facts = [
  ["Platform", "iOS and Android"],
  ["Built with", "Flutter, Dart, Cubit"],
  ["Widget", "Swift, on iOS"],
  ["Status", "In progress"],
  ["Source", "Private repository"],
];

const screenshot = (
  <figure>
    <a href="/project-previews/new-trier-day-detail.png" target="_blank" rel="noopener noreferrer" aria-label="View the New Trier Block day schedule at full size" className="mx-auto block max-w-[19rem] overflow-hidden rounded-xl">
      <img
        src="/project-previews/new-trier-day-detail.webp"
        alt="New Trier Block’s Future View showing the Winnetka campus bell times for a sample Anchor Day"
        width={576}
        height={1247}
        className="h-auto w-full"
      />
    </a>
    <figcaption className="meta mt-4">
      Day color carries through the screen, and alternating rows keep each period easy to follow.{" "}
      <span className="block">Development preview using bundled sample schedule data.</span>
    </figcaption>
  </figure>
);

export default function NewTrierBlock() {
  return (
    <CaseStudy
      path="/projects/new-trier-block"
      title="New Trier Block"
      lead="Which period is it, and how much time is left? A bell-schedule app for New Trier students, parents, and teachers."
      facts={facts}
      aside={screenshot}
    >
      <CaseStudySection title="One school day, several schedules">
        <p>
          A countdown needs the right schedule behind it. Campus, day color,
          and overlapping half-blocks affect what a student needs to see.
          The app brings the current period and remaining time to the main
          screen, with a calendar for looking ahead.
        </p>
        <p>
          Personal class schedules add the student&apos;s courses to the
          school&apos;s bell times. Flutter provides the shared interface on
          iOS and Android; Cubits manage schedule data, personal schedules,
          and the ticking countdown independently.
        </p>
      </CaseStudySection>

      <CaseStudySection title="The decisions behind the screen">
        <RuledList items={decisions} />
      </CaseStudySection>

      <CaseStudySection title="Testing the moment a period ends">
        <p>
          The countdown accepts an injectable clock. Tests can set the time
          to an exact bell boundary and check the transition without waiting
          for a real school day. This keeps timing logic testable separately
          from the interface and schedule feed.
        </p>
        <p>
          This case study covers the implementation in progress. The source
          is private, and there is no public download linked here.
        </p>
      </CaseStudySection>
    </CaseStudy>
  );
}
