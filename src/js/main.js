// main.js — entry point. Wires the tab buttons to the three pages.
// The current page lives in the URL hash (#art, #coding, #about) so the
// browser back button and shared links both work.

import * as d3 from "d3";
import { renderArtPage } from "./artPage.js";
import { renderCodingPage } from "./codingPage.js";
import { renderAboutPage } from "./aboutPage.js";
import { initModal } from "./modal.js";

const PAGES = {
  art: renderArtPage,
  coding: renderCodingPage,
  about: renderAboutPage,
};
const DEFAULT_PAGE = "coding";

let cleanup = null; // each page can return a function to remove its listeners

function currentPage() {
  const key = window.location.hash.replace("#", "");
  return PAGES[key] ? key : DEFAULT_PAGE;
}

function showPage(key) {
  // Highlight the active tab
  d3.selectAll(".tab")
    .classed("active", function () { return this.dataset.page === key; })
    .attr("aria-selected", function () { return this.dataset.page === key; });

  if (cleanup) cleanup();

  const container = d3.select("#page");
  container.html("").classed("page-enter", false);
  cleanup = PAGES[key](container) || null;

  // Restart the fade-in animation
  void container.node().offsetWidth;
  container.classed("page-enter", true);
}

d3.selectAll(".tab").on("click", function () {
  const key = this.dataset.page;
  if (key === currentPage() && window.location.hash) return;
  window.location.hash = key; // triggers hashchange -> showPage
});

window.addEventListener("hashchange", () => showPage(currentPage()));

initModal();
showPage(currentPage());
