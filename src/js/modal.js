// modal.js — a single reusable popup, used for art piece details.

import * as d3 from "d3";

const modal = () => d3.select("#modal");

export function initModal() {
  modal().selectAll("[data-close]").on("click", closeModal);
  d3.select(window).on("keydown.modal", (event) => {
    if (event.key !== "Escape") return;
    if (!d3.select("#viewer").empty()) closeViewer(); // full-screen first
    else closeModal();
  });

  // Click any picture in a popup to open it full-screen
  modal().on("click.viewer", (event) => {
    const img = event.target.closest("img.modal-img");
    if (img) openViewer(img.src, img.alt);
  });
}

// ---------- Full-screen image viewer ----------
// 1st click on the popup image: fit to the whole window.
// Click again: zoom to full resolution (scroll or drag to look around).
// Click once more, the X, or Esc: back.
function openViewer(src, alt) {
  closeViewer();
  const viewer = d3.select("body").append("div")
    .attr("id", "viewer")
    .attr("class", "viewer")
    .attr("role", "dialog")
    .attr("aria-label", alt || "Full-screen image");

  viewer.append("button")
    .attr("class", "viewer-close")
    .attr("aria-label", "Close full-screen view")
    .html("&times;")
    .on("click", (event) => { event.stopPropagation(); closeViewer(); });

  viewer.append("p").attr("class", "viewer-hint").text("click to zoom · esc to close");

  const img = viewer.append("img").attr("src", src).attr("alt", alt || "");
  const el = viewer.node();

  let dragged = false, startX = 0, startY = 0, startL = 0, startT = 0, down = false;

  viewer.on("pointerdown", (event) => {
    down = true; dragged = false;
    startX = event.clientX; startY = event.clientY;
    startL = el.scrollLeft; startT = el.scrollTop;
  });
  viewer.on("pointermove", (event) => {
    if (!down || !viewer.classed("zoomed")) return;
    const dx = event.clientX - startX, dy = event.clientY - startY;
    if (Math.abs(dx) + Math.abs(dy) > 4) dragged = true;
    el.scrollLeft = startL - dx; el.scrollTop = startT - dy;
  });
  viewer.on("pointerup pointerleave", () => { down = false; });

  viewer.on("click", (event) => {
    if (dragged) return;                       // that was a drag, not a click
    if (viewer.classed("zoomed")) { viewer.classed("zoomed", false); return; }
    if (event.target !== img.node()) { closeViewer(); return; } // click outside the picture

    // zoom in, keeping the clicked spot under the cursor
    const box = img.node().getBoundingClientRect();
    const fx = (event.clientX - box.left) / box.width;
    const fy = (event.clientY - box.top) / box.height;
    viewer.classed("zoomed", true);
    const n = img.node();
    el.scrollLeft = fx * n.offsetWidth - event.clientX;
    el.scrollTop = fy * n.offsetHeight - event.clientY;
  });

  viewer.select(".viewer-close").node().focus();
}

function closeViewer() {
  d3.select("#viewer").remove();
}

// `build` receives the modal body selection and fills it in.
// Pass { wide: true } for the large art view.
export function openModal(build, { wide = false } = {}) {
  modal().select(".modal-card").classed("modal-wide", wide);
  const body = modal().select(".modal-body").html("");
  build(body);
  modal().attr("hidden", null);
  d3.select("body").classed("no-scroll", true);
  modal().select(".modal-close").node().focus();
}

export function closeModal() {
  closeViewer();
  modal().attr("hidden", "");
  d3.select("body").classed("no-scroll", false);
}
