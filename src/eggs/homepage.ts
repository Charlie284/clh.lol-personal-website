import { projectsList } from "../data/projects";
import { formatBlogDate, getAllBlogPosts } from "../lib/blog";
import { oldPicture } from "./picture";
import { prefersStillness } from "./stage";

const jobs = ["Startle", "New Trier Block", "Pi Calc", "Homelab", "This Website", "Sysinfo CLI"]
  .flatMap((title) => projectsList.find((project) => project.title === title) ?? []);

/** The homepage the way one person with a text editor would have made it in 1998. */
export function writeHomepage(page: HTMLElement, note: string) {
  const updated = new Date();
  // Someone who typed the year still has a clock from the future.
  if (updated.getFullYear() > 2005) updated.setFullYear(1998);
  const today = updated.toLocaleDateString("en-US", { month: "long", day: "numeric", year: "numeric" });
  page.innerHTML = `<center><h1>Charlie’s Home Page</h1><p>Hi, I’m Charlie. Welcome to my page!</p><p>[ <a href="#egg-me">About Me</a> | <a href="#egg-stuff">Stuff I Made</a> | <a href="#egg-box">My Server</a> | <a href="#egg-notes">Things I Wrote</a> | <a href="#egg-links">Links</a> ]</p></center><hr>
<h2 id="egg-me">About Me</h2><p>I am a student developer. I make programs for the Macintosh, web sites, and things that run on my own server. I made this page myself. I am still learning.</p><p>I am looking for internships, part-time jobs, and small contract projects. If you have one, <a href="mailto:Charlie@clh.lol">send me an e-mail</a>.</p><hr>
<h2 id="egg-stuff">Stuff I Made</h2><p><i>Click on a name to read more. The picture is 14K and may take a minute to load.</i></p><a href="/projects/new-trier-block" class="egg-shot" aria-label="New Trier Block, a picture of the bell times"></a><table><thead><tr><th>Name</th><th>What it does</th><th>Made with</th></tr></thead><tbody></tbody></table><br clear="all"><hr>
<h2 id="egg-box">My Server</h2><p>I built a <a href="/projects/server">server</a> out of an old PC. It is where I learned most of what I know about Linux. It runs:</p><ul><li>Ubuntu Server</li><li>Docker Compose</li><li>Portainer</li><li>Jellyfin</li><li>Homarr</li></ul><p>You can not visit it. That is on purpose.</p><hr>
<h2 id="egg-notes">Things I Wrote</h2><ul class="egg-notes"></ul><p><a href="/blog">More...</a></p><hr>
<h2 id="egg-links">Links</h2><ul><li><a href="https://github.com/Charlie284/">My programs on GitHub</a></li><li><a href="https://x.com/Charlie_284">X</a></li><li><a href="https://www.linkedin.com/in/charlie-harper-ch/">LinkedIn</a></li></ul><hr>
<center><p>You are visitor number <span class="egg-count">000001</span></p><p><small>Last updated ${today}. This page looks best at 800 x 600.</small></p><p><small></small></p><p><button type="button">Return to 2026</button></p></center>`;
  page.querySelectorAll("small")[1].textContent = note;

  // Text from the rest of the site goes in as text.
  const rows = page.querySelector("tbody")!;
  for (const project of jobs) {
    const row = document.createElement("tr"), name = document.createElement("td"), link = document.createElement("a");
    link.href = project.href;
    link.textContent = project.title;
    name.append(link);
    row.append(name, ...[project.desc, project.technologies.join(", ")].map((text) => Object.assign(document.createElement("td"), { textContent: text })));
    rows.append(row);
  }
  for (const { meta } of getAllBlogPosts().slice(0, 4)) {
    const item = document.createElement("li"), link = document.createElement("a");
    link.href = `/blog/${meta.slug}`;
    link.textContent = meta.title;
    item.append(link, ` (${formatBlogDate(meta.date)})`);
    page.querySelector(".egg-notes")!.append(item);
  }

  const picture = oldPicture("/project-previews/new-trier-home.webp", 200, 278, "web");
  page.querySelector(".egg-shot")!.append(picture);
  // One strip at a time, at the speed of a telephone.
  if (!prefersStillness()) picture.animate([{ clipPath: "inset(0 0 100% 0)" }, { clipPath: "inset(0)" }], { duration: 4200, delay: 500, easing: "steps(14)", fill: "backwards" });

  page.addEventListener("click", (event) => {
    const link = event.target instanceof Element ? event.target.closest<HTMLAnchorElement>("a[href^='#']") : null;
    if (!link) return;
    event.preventDefault();
    page.querySelector(link.getAttribute("href")!)?.scrollIntoView();
  });
}
