// Card movement. Cards are always visible in the page itself: this only plays an animation
// as each one comes into view, so nothing is missing if the script or the animation does not run.
if (!matchMedia("(prefers-reduced-motion: reduce)").matches && "IntersectionObserver" in window && Element.prototype.animate) {
  const ease = "cubic-bezier(.2,.8,.2,1)";
  const play = (el, from, delay = 0, duration = 700) => el.animate([from, {}], { duration, delay, easing: ease, fill: "backwards" });
  const grow = (el, delay, duration = 800) => el.animate(
    [{ clipPath: "inset(0 100% 0 0 round 20px)" }, { clipPath: "inset(0 0 0 0 round 20px)" }], { duration, delay, easing: ease, fill: "backwards" });

  // What moves inside a card once the card itself has arrived
  const inside = (card, delay) => {
    card.querySelectorAll(".bars i").forEach((el, i) => grow(el, delay + 250 + i * 160, 1000));
    card.querySelectorAll(".track").forEach((row, r) => [...row.children].forEach((el, i) => grow(el, delay + 300 + r * 120 + i * 350, 500)));
    card.querySelectorAll(".steps li").forEach((el, i) => play(el, { opacity: 0, transform: "translateX(-32px)" }, delay + 250 + i * 160));
    card.querySelectorAll(".split rect[data-from]").forEach((el, i) => play(el, { opacity: 0, transform: `translate(${el.dataset.from})` }, delay + 300 + i * 70, 900));
    card.querySelectorAll(".wallet").forEach((el, i) => play(el, { opacity: 0, transform: `translateY(${(1 - i) * 92}px) rotate(${(i - 1) * 9}deg)` }, delay + i * 120, 1000));
    // Restart the train and the tap, so they play when they can be seen
    card.querySelectorAll(".scene").forEach(s => s.getAnimations({ subtree: true }).forEach(a => { a.cancel(); a.play(); }));
  };

  let first = true;
  const seen = new IntersectionObserver(entries => {
    let n = 0;
    for (const { target, isIntersecting, boundingClientRect: box } of entries) {
      if (!isIntersecting) continue;
      seen.unobserve(target);
      // Already on screen at the start, or reached from below: leave it still
      if (first || box.top < 0) continue;
      const delay = Math.min(n++, 5) * 90;
      if (!target.matches(".wallets")) play(target, { opacity: 0, transform: target.matches("tr") ? "translateY(24px)" : target.matches(".band") ? "translateY(40px) scale(.985)" : `translateY(56px) rotate(${n % 2 ? -1.5 : 1.5}deg) scale(.97)` }, delay);
      inside(target, delay);
    }
    first = false;
  });
  document.querySelectorAll(".rise,.data tbody tr").forEach(el => seen.observe(el));

  if (matchMedia("(hover: hover) and (pointer: fine)").matches) document.querySelectorAll(".tilt").forEach(el => {
    el.addEventListener("pointermove", e => {
      const r = el.getBoundingClientRect();
      el.style.setProperty("--ry", `${((e.clientX - r.left) / r.width - .5) * 7}deg`);
      el.style.setProperty("--rx", `${(.5 - (e.clientY - r.top) / r.height) * 7}deg`);
    });
    el.addEventListener("pointerleave", () => { el.style.removeProperty("--rx"); el.style.removeProperty("--ry"); });
  });

  // Mark the pressed case-study card, so it can open into the page
  document.addEventListener("click", e => {
    const card = e.target.closest?.('a[href*="/work/zepto"]')?.closest("article");
    if (!card) return;
    document.querySelectorAll(".opened").forEach(el => el.classList.remove("opened"));
    card.classList.add("opened");
  });
}
