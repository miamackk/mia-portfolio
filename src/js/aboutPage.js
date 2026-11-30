// aboutPage.js — bio, skills, contact links, and photos from src/data/about.json
//
// "photos" is a list. The first one is the main portrait next to your bio;
// the rest appear in a grid under it. Click any extra photo to see it bigger.
// Each photo can be a plain path ("images/me.jpg") or an object with a caption:
//   { "src": "images/studio.jpg", "caption": "In the studio" }

import about from "../data/about.json";
import { openModal } from "./modal.js";

// Accept "photos" (list) or the older single "photo" field
function getPhotos() {
  const list = about.photos || (about.photo ? [about.photo] : []);
  return list.map((p) => (typeof p === "string" ? { src: p, caption: "" } : p));
}

export function renderAboutPage(container) {
  const [mainPhoto, ...extraPhotos] = getPhotos();
  const wrap = container.append("div").attr("class", "about");

  // Main portrait
  const photo = wrap.append("div").attr("class", "about-photo");
  if (mainPhoto) {
    photo.append("img").attr("src", mainPhoto.src).attr("alt", mainPhoto.caption || "Mia McCarthy");
  } else {
    photo.classed("placeholder", true).append("span").text("photo");
  }

  const text = wrap.append("div").attr("class", "about-text");

  // Bio: first `previewCount` paragraphs always show, the rest sit behind "Read more"
  if (about.bioHeading) text.append("h2").attr("class", "bio-heading").text(about.bioHeading);

  const previewCount = about.previewCount ?? 2;
  const preview = about.paragraphs.slice(0, previewCount);
  const rest = about.paragraphs.slice(previewCount);

  text.selectAll("p.bio")
    .data(preview)
    .join("p")
    .attr("class", "bio")
    .text((d) => d);

  if (rest.length) {
    const more = text.append("div").attr("class", "bio-more").attr("id", "bio-more");
    more.append("div").attr("class", "bio-more-inner")
      .selectAll("p")
      .data(rest)
      .join("p")
      .attr("class", "bio")
      .text((d) => d);

    const button = text.append("button")
      .attr("class", "read-more")
      .attr("aria-expanded", "false")
      .attr("aria-controls", "bio-more")
      .text("Read more ↓");

    button.on("click", () => {
      const open = !more.classed("open");
      more.classed("open", open);
      button.attr("aria-expanded", open).text(open ? "Show less ↑" : "Read more ↓");
      // When collapsing, scroll back so the reader isn't left far down the page
      if (!open) text.node().scrollIntoView({ behavior: "smooth", block: "start" });
    });
  }

  text.append("h2").text("Skills");
  text.append("ul").attr("class", "tags")
    .selectAll("li")
    .data(about.skills)
    .join("li")
    .text((d) => d);

  text.append("h2").text("Contact");
  text.append("div").attr("class", "links")
    .selectAll("a")
    .data(about.contact.filter((c) => c.url))
    .join("a")
    .attr("href", (c) => c.url)
    .attr("target", "_blank")
    .attr("rel", "noopener")
    .text((c) => `${c.label} →`);

  // Extra photos grid
  if (extraPhotos.length) {
    const more = container.append("section").attr("class", "about-more");
    more.append("h2").text(about.photosHeading || "More photos");

    const tiles = more.append("div").attr("class", "photo-grid")
      .selectAll("figure")
      .data(extraPhotos)
      .join("figure")
      .attr("class", "photo-tile")
      .attr("tabindex", 0)
      .on("click", (event, d) => showPhoto(d))
      .on("keydown", (event, d) => { if (event.key === "Enter") showPhoto(d); });

    tiles.append("img")
      .attr("src", (d) => d.src)
      .attr("alt", (d) => d.caption || "Photo of Mia")
      .attr("loading", "lazy");

    tiles.filter((d) => d.caption)
      .append("figcaption")
      .text((d) => d.caption);
  }
}

function showPhoto(d) {
  openModal((body) => {
    body.append("img").attr("class", "modal-img").attr("src", d.src).attr("alt", d.caption || "");
    if (d.caption) body.append("p").attr("class", "meta").text(d.caption);
  });
}
