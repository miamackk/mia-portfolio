// artPage.js — art gallery where each tile's size is proportional to the
// real canvas size (width_in x height_in in src/data/art_projects.json).
// Tiles are packed with a simple "skyline" algorithm and click open details.

import * as d3 from "d3";
import artProjects from "../data/art_projects.json";
import { openModal } from "./modal.js";
import { appendVideo } from "./media.js";

const GAP = 14;            // px between tiles
const SORT_BY_SIZE = false;
const LARGEST_SHARE = 0.46; // widest canvas takes ~46% of the gallery width

// A piece's still picture can be given as "image" or "poster"
const pic = (d) => d.image || d.poster || "";

export function renderArtPage(container) {
  container.append("p")
    .attr("class", "page-note")
    .html("* sizes are relative to actual canvas size &nbsp;·&nbsp; click a piece for details");

  const ruler = container.append("div").attr("class", "ruler");
  const gallery = container.append("div").attr("class", "gallery");

  // Pieces appear in the order they are listed in src/data/art_projects.json.
  // Set SORT_BY_SIZE to true to go back to biggest-first (packs tighter).
  const pieces = SORT_BY_SIZE
    ? [...artProjects].sort((a, b) => b.width_in * b.height_in - a.width_in * a.height_in)
    : [...artProjects];

  function layout() {
    const width = gallery.node().clientWidth;
    const maxIn = d3.max(pieces, (d) => d.width_in);
    const pxPerInch = (width * LARGEST_SHARE) / maxIn;

    const placed = packSkyline(
      pieces.map((d) => ({
        data: d,
        w: Math.min(width, d.width_in * pxPerInch),
        h: d.height_in * pxPerInch,
      })),
      width
    );

    gallery.style("height", `${d3.max(placed, (p) => p.y + p.h) || 0}px`);

    // Scale bar so viewers can read the sizes
    const rulerInches = 12;
    ruler.html("")
      .append("span").attr("class", "ruler-bar").style("width", `${rulerInches * pxPerInch}px`);
    ruler.append("span").attr("class", "ruler-label").text(`${rulerInches} in`);

    gallery.selectAll(".art-tile")
      .data(placed, (p) => p.data.id)
      .join((enter) => {
        const tile = enter.append("button")
          .attr("class", "art-tile")
          .attr("aria-label", (p) => `${p.data.title}, ${p.data.width_in} by ${p.data.height_in} inches`)
          .style("left", (p) => `${p.x}px`)
          .style("top", (p) => `${p.y}px`)
          .style("width", (p) => `${p.w}px`)
          .style("height", (p) => `${p.h}px`)
          .classed("placeholder", (p) => !pic(p.data))
          .classed("has-video", (p) => !!p.data.video)
          .style("background-image", (p) => (pic(p.data) ? `url("${pic(p.data)}")` : null))
          .on("click", (event, p) => showDetails(p.data));

        tile.filter((p) => !pic(p.data))
          .append("span").attr("class", "tile-title").text((p) => p.data.title);

        tile.append("span").attr("class", "tile-size")
          .text((p) => `${p.data.width_in}×${p.data.height_in} in`);

        return tile;
      })
      .transition().duration(350).ease(d3.easeCubicOut)
      .style("left", (p) => `${p.x}px`)
      .style("top", (p) => `${p.y}px`)
      .style("width", (p) => `${p.w}px`)
      .style("height", (p) => `${p.h}px`);

    // Hide titles that don't fit in tiny tiles
    gallery.selectAll(".art-tile").classed("tiny", (p) => p.w < 90 || p.h < 60);
  }

  layout();

  // Re-pack on resize (debounced)
  let timer;
  const onResize = () => { clearTimeout(timer); timer = setTimeout(layout, 120); };
  window.addEventListener("resize", onResize);
  return () => window.removeEventListener("resize", onResize);
}

// Skyline packing: keep the current height of every pixel column and drop
// each tile at the x position where it can sit highest.
function packSkyline(items, width) {
  const STEP = 4; // column resolution in px
  const cols = Math.max(1, Math.floor((width + GAP) / STEP));
  const sky = new Array(cols).fill(0);

  return items.map((item) => {
    const span = Math.min(cols, Math.ceil((item.w + GAP) / STEP));
    let bestX = 0;
    let bestY = Infinity;

    for (let x = 0; x + span <= cols; x++) {
      let y = 0;
      for (let i = x; i < x + span; i++) if (sky[i] > y) y = sky[i];
      if (y < bestY) { bestY = y; bestX = x; }
    }

    const top = bestY + item.h + GAP;
    for (let i = bestX; i < bestX + span; i++) sky[i] = top;

    return { ...item, x: bestX * STEP, y: bestY };
  });
}

function showDetails(d) {
  openModal((body) => {
    const media = body.append("div").attr("class", "modal-media");
    if (d.video) {
      appendVideo(media, d.video, { poster: pic(d), title: d.title, className: "modal-img" });
    } else if (pic(d)) {
      media.append("img").attr("class", "modal-img").attr("src", pic(d)).attr("alt", d.title);
    } else {
      media.append("div")
        .attr("class", "modal-img placeholder")
        .style("aspect-ratio", `${d.width_in} / ${d.height_in}`);
    }
    const text = body.append("div").attr("class", "modal-text");
    text.append("h2").text(d.title);
    text.append("p").attr("class", "meta")
      .text(`${d.medium} · ${d.width_in} × ${d.height_in} in · ${d.year}`);
    if (d.description) text.append("p").text(d.description);
  }, { wide: true });
}
