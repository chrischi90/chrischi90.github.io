// Wordmark: on load, code characters resolve into "Chris Chi" one letter at a
// time, and each letter hops as it lands. Afterwards, hovering a letter flickers
// it back into code for a moment. The real name is in the HTML, so without
// JavaScript, or with reduced motion turned on, it simply shows the name.
// Every 10 to 20 seconds, a few letters glitch on their own.
(() => {
  const mark = document.querySelector(".wordmark");
  if (!mark || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  const CODE = "</>{};=_01[]#";
  const pick = () => CODE[(Math.random() * CODE.length) | 0];
  const letters = [...mark.querySelectorAll(".ch")].map((el) => ({ el, real: el.textContent }));
  let intro = true;

  // Lock each letter to its real width so the wider symbols never shift the layout.
  const lock = () => letters.forEach(({ el }) => { el.style.width = ""; el.style.width = el.getBoundingClientRect().width + "px"; });
  const land = (el, real) => {
    el.textContent = real;
    el.classList.remove("code", "land");
    void el.offsetWidth;
    el.classList.add("land");
  };

  const start = () => {
    lock();
    mark.classList.add("run");
    const t0 = performance.now();
    const timer = setInterval(() => {
      const t = performance.now() - t0;
      let done = true;
      letters.forEach(({ el, real }, i) => {
        if (!real.trim()) return;
        if (t > 450 + i * 130) {
          if (el.classList.contains("code")) land(el, real);
        } else {
          done = false;
          el.textContent = pick();
          el.classList.add("code");
        }
      });
      if (done) { clearInterval(timer); intro = false; }
    }, 85);
  };

  const flicker = ({ el, real }) => {
    if (intro || el.busy) return;
    el.busy = true;
    let n = 0;
    const timer = setInterval(() => {
      if (++n > 4) { clearInterval(timer); el.busy = false; land(el, real); return; }
      el.textContent = pick();
      el.classList.add("code");
    }, 70);
  };

  const solid = letters.filter(({ real }) => real.trim());
  solid.forEach((letter) => letter.el.addEventListener("mouseenter", () => flicker(letter)));

  // Now and then, glitch one to three random letters, unless the tab is hidden
  // or someone is already playing with the name.
  const glitch = () => {
    if (!document.hidden && !mark.matches(":hover")) {
      const count = 1 + ((Math.random() * 3) | 0);
      [...solid].sort(() => Math.random() - 0.5).slice(0, count)
        .forEach((letter, i) => setTimeout(() => flicker(letter), i * 110));
    }
    setTimeout(glitch, 10000 + Math.random() * 10000);
  };

  document.fonts.ready.then(() => { start(); setTimeout(glitch, 10000 + Math.random() * 10000); });
})();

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
