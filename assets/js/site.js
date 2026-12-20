// Play videos in place. Without JavaScript the links open Vimeo or YouTube.
document.addEventListener("click", (event) => {
  const link = event.target.closest("a[data-video]");
  if (!link || event.metaKey || event.ctrlKey || event.shiftKey) return;
  event.preventDefault();

  const { player, video, title } = link.dataset;
  const film = link.closest(".film");
  const screen = film.querySelector("[data-screen]");
  const frame = document.createElement("iframe");
  frame.src = player === "vimeo"
    ? `https://player.vimeo.com/video/${video}?autoplay=1&dnt=1`
    : `https://www.youtube-nocookie.com/embed/${video}?autoplay=1&rel=0`;
  frame.title = title;
  frame.allow = "autoplay; fullscreen; picture-in-picture; encrypted-media";
  frame.allowFullscreen = true;
  frame.referrerPolicy = "strict-origin-when-cross-origin";
  screen.replaceChildren(frame);

  film.querySelectorAll(".episodes a").forEach((a) => {
    if (a.dataset.video === video) a.setAttribute("aria-current", "true");
    else a.removeAttribute("aria-current");
  });
  frame.focus({ preventScroll: true });
  if (screen.getBoundingClientRect().top < 0) screen.scrollIntoView({ block: "start" });
});
