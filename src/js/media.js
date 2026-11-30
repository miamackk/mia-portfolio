// media.js — shared helper for showing a video on any page.
//
// A "video" value can be:
//   "videos/demo.mp4"                        a file you put in src/videos/
//   "https://www.youtube.com/watch?v=XXXX"   YouTube (incl. youtu.be links)
//   "https://vimeo.com/123456"               Vimeo
//
// Optional "poster": an image path shown before a local video plays.

export function isEmbed(url) {
  return /youtube\.com|youtu\.be|vimeo\.com/.test(url);
}

function embedUrl(url) {
  const yt = url.match(/(?:youtube\.com\/(?:watch\?v=|shorts\/|embed\/)|youtu\.be\/)([\w-]{11})/);
  if (yt) return `https://www.youtube-nocookie.com/embed/${yt[1]}`;
  const vimeo = url.match(/vimeo\.com\/(?:video\/)?(\d+)/);
  if (vimeo) return `https://player.vimeo.com/video/${vimeo[1]}`;
  return url;
}

// Appends a video player to `selection`. Returns the new element's selection.
export function appendVideo(selection, video, { poster = "", title = "Video", className = "" } = {}) {
  if (isEmbed(video)) {
    const frame = selection.append("div").attr("class", `video-embed ${className}`);
    frame.append("iframe")
      .attr("src", embedUrl(video))
      .attr("title", title)
      .attr("loading", "lazy")
      .attr("allow", "accelerometer; autoplay; encrypted-media; gyroscope; picture-in-picture; fullscreen")
      .attr("allowfullscreen", "");
    return frame;
  }

  const el = selection.append("video")
    .attr("class", `video-file ${className}`)
    .attr("src", video)
    .attr("controls", "")
    .attr("playsinline", "")
    .attr("preload", "metadata")
    .attr("aria-label", title);
  if (poster) el.attr("poster", poster);
  return el;
}
