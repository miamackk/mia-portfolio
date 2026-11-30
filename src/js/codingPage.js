// codingPage.js — cards for each coding project in src/data/coding_projects.json

import * as d3 from "d3";
import codingProjects from "../data/coding_projects.json";
import { appendVideo } from "./media.js";
import { openModal } from "./modal.js";

export function renderCodingPage(container) {
  container.append("p")
    .attr("class", "page-note")
    .text("* data visualization, research tools, and hardware builds");

  const cards = container.append("div")
    .attr("class", "card-grid")
    .selectAll(".card")
    .data(codingProjects, (d) => d.id)
    .join("article")
    .attr("class", "card");

  // Optional video (or image) at the top of a card. Click to see it big.
  cards.filter((d) => d.video || d.image).each(function (d) {
    const box = d3.select(this).append("div").attr("class", "card-media-box");
    if (d.video) {
      appendVideo(box, d.video, { poster: d.poster, title: d.title, className: "card-media" });
    } else {
      box.append("img")
        .attr("class", "card-media clickable")
        .attr("src", d.image)
        .attr("alt", d.title)
        .attr("tabindex", 0)
        .on("click", () => showLarge(d))
        .on("keydown", (event) => { if (event.key === "Enter") showLarge(d); });
    }
    box.append("button")
      .attr("class", "expand-btn")
      .attr("aria-label", `View ${d.title} larger`)
      .attr("title", "View larger")
      .text("⤢")
      .on("click", () => {
        box.select("video").each(function () { this.pause(); }); // don't play twice
        showLarge(d);
      });
  });
  cards.classed("has-media", (d) => d.video || d.image);

  cards.append("div").attr("class", "card-year").text((d) => d.year);
  cards.append("h2").text((d) => d.title);
  cards.append("p").text((d) => d.summary);

  cards.append("ul").attr("class", "tags")
    .selectAll("li")
    .data((d) => d.tags)
    .join("li")
    .text((t) => t);

  cards.append("div").attr("class", "links")
    .selectAll("a")
    .data((d) => d.links.filter((l) => l.url))
    .join("a")
    .attr("href", (l) => l.url)
    .attr("target", "_blank")
    .attr("rel", "noopener")
    .text((l) => `${l.label} →`);
}

// Big popup (same layout as the art pieces)
function showLarge(d) {
  openModal((body) => {
    const media = body.append("div").attr("class", "modal-media");
    if (d.video) {
      appendVideo(media, d.video, { poster: d.poster, title: d.title, className: "modal-img" })
        .attr("autoplay", "");
    } else {
      media.append("img").attr("class", "modal-img").attr("src", d.image).attr("alt", d.title);
    }
    const text = body.append("div").attr("class", "modal-text");
    text.append("h2").text(d.title);
    text.append("p").attr("class", "meta").text([d.year, ...(d.tags || [])].join(" · "));
    if (d.summary) text.append("p").text(d.summary);
  }, { wide: true });
}
