import CaseStudy, { CaseStudySection, RuledList } from "../../components/CaseStudy";

const milestones = [
  {
    title: "Used the spare parts",
    body: "Moved parts from an upgraded PC into a dedicated server instead of leaving them in a box.",
  },
  {
    title: "Moved services to Docker",
    body: "Installed Ubuntu Server, Docker Compose, and Portainer so each service is easier to update or replace.",
  },
  {
    title: "Made it useful",
    body: "Added Jellyfin, Homarr, and other services I actually use on the home network.",
  },
];

const projectFacts = [
  ["Role", "Built and maintained by me"],
  ["Status", "Ongoing personal homelab"],
  ["Access", "Private local infrastructure"],
  ["Runs", "Ubuntu Server, Docker, Docker Compose, Portainer, Jellyfin, Homarr"],
];

export default function Server() {
  return (
    <CaseStudy
      path="/projects/server"
      title="Homelab"
      titleEgg="homelab"
      lead="An old PC running Ubuntu Server, Jellyfin, Homarr, and the other services I would rather host myself."
      facts={projectFacts}
    >
      <CaseStudySection title="Where it came from">
        <p>
          This started with old computer parts from a machine I had upgraded
          over time. Rather than leave them in a box, I turned them into a
          server and eventually rebuilt it around Ubuntu and Docker.
        </p>
        <p>
          It is where I learned most of what I know about Linux maintenance,
          containers, networking, and how easily one bad config can break an evening.
        </p>
      </CaseStudySection>

      <CaseStudySection title="How it is set up">
        <p>
          Ubuntu Server runs on the machine. Docker Compose defines the
          services, and I use Portainer to check and manage the containers.
        </p>
        <p>
          The dashboard and admin tools stay on my home network. There is no
          public demo because exposing Portainer to prove it exists would be a bad idea.
        </p>
      </CaseStudySection>

      <CaseStudySection title="Milestones">
        <RuledList items={milestones} />
      </CaseStudySection>

      <CaseStudySection title="What I learned">
        <p>
          Installing services is the quick part. Backups, updates, and fixing
          the thing I broke are the actual homelab.
        </p>
      </CaseStudySection>
    </CaseStudy>
  );
}
