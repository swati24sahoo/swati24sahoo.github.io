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

  // How I work: the cards start as a loose pile and join into a chain as the section scrolls up
  const chain = document.querySelector(".chain");
  if (chain) {
    const cards = [...chain.children], pile = [[-40, 70, -16], [60, -50, 11], [-70, -20, -8], [50, 60, 19]];
    let home = [], now = -1, width = 0, running = false;
    const frame = () => {
      const top = chain.getBoundingClientRect().top / innerHeight, wide = width >= 1000;
      const goal = Math.min(1, Math.max(0, wide ? (.95 - top) / .5 : (.92 - top) / .62));
      now = now < 0 || Math.abs(goal - now) < .002 ? goal : now + (goal - now) * .2;
      const away = 1 - (now < .5 ? 2 * now * now : 1 - 2 * (1 - now) ** 2);
      const cx = (home[0].x + home[3].x) / 2, cy = home[0].y + (wide ? 0 : 40);
      cards.forEach((card, i) => {
        const [x, y, turn] = pile[i];
        card.style.transition = now < 1 ? "none" : "";
        card.style.transform = now < 1 ? `translate(${(cx - home[i].x + x) * away}px,${(cy - home[i].y + y) * away}px) rotate(${turn * away}deg)` : "";
      });
      chain.style.setProperty("--on", now > .97 ? 1 : 0);
      running = now !== goal;
      if (running) requestAnimationFrame(frame);
    };
    const go = () => { if (!running) { running = true; requestAnimationFrame(frame); } };
    const measure = () => {
      width = innerWidth;
      home = cards.map(card => ({ x: card.offsetLeft + card.offsetWidth / 2, y: card.offsetTop + card.offsetHeight / 2 }));
      go();
    };
    addEventListener("scroll", go, { passive: true });
    addEventListener("resize", measure);
    document.fonts.ready.then(measure);
    measure();
  }

  // Result numbers count up once, when they come into view. The page itself holds the real number.
  const numbers = new Map();
  const counted = new IntersectionObserver(entries => entries.forEach(({ target, isIntersecting }) => {
    if (!isIntersecting) return;
    counted.unobserve(target);
    const value = numbers.get(target), places = (value.split(".")[1] || "").length, start = performance.now();
    // Hold the final width, so the words beside the number do not move
    target.style.cssText = `display:inline-block;text-align:right;white-space:nowrap;font-variant-numeric:tabular-nums;width:${target.offsetWidth}px`;
    const step = time => {
      const done = Math.min(1, Math.max(0, (time - start) / 1100));
      target.textContent = done < 1 ? (value * (1 - (1 - done) ** 3)).toFixed(places) : value;
      if (done < 1) requestAnimationFrame(step); else target.removeAttribute("style");
    };
    requestAnimationFrame(step);
  }), { threshold: 1, rootMargin: "-90px 0px -12% 0px" });
  document.querySelectorAll(".blocks h3,.stat b,.feature .bars b").forEach(el => {
    const text = el.textContent, match = text.match(/\d+(?:\.\d+)?(?=%| minutes)/);
    if (!match || el.children.length) return;
    const number = document.createElement("x-n");
    number.textContent = match[0];
    el.replaceChildren(text.slice(0, match.index), number, text.slice(match.index + match[0].length));
    numbers.set(number, match[0]);
    counted.observe(number);
  });

  // Mark the pressed case-study card, so it can open into the page
  document.addEventListener("click", e => {
    const card = e.target.closest?.('a[href*="/work/zepto"]')?.closest("article");
    if (!card) return;
    document.querySelectorAll(".opened").forEach(el => el.classList.remove("opened"));
    card.classList.add("opened");
  });
}

// Reading bar: shows how far down the case study you are. It follows the scroll directly, so it also runs with reduced motion.
const bar = document.querySelector(".readbar");
if (bar) {
  const fill = () => { bar.style.transform = `scaleX(${Math.min(1, scrollY / Math.max(1, document.documentElement.scrollHeight - innerHeight))})`; };
  addEventListener("scroll", fill, { passive: true });
  addEventListener("resize", fill);
  fill();
}
