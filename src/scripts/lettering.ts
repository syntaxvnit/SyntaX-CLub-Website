import "../styles/lettering.css";

const motion = matchMedia("(prefers-reduced-motion: reduce)");
const running = new WeakMap<Element, () => void>();

export function reveal(root: Element, delay = 0) {
  running.get(root)?.();
  if (motion.matches) return;

  // Measure before inserting anything. Text at the same height arrives together.
  const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);
  const lines: { node: Text; row: number; wrap: HTMLElement }[] = [];
  while (walker.nextNode()) {
    const node = walker.currentNode as Text;
    const parent = node.parentElement!;
    if (
      !/[a-z0-9]/i.test(node.data) ||
      parent.closest(
        ".pagination, .mode, .archive, .results, pre, .actions, footer, svg, script, style, textarea, select, [contenteditable], [aria-live], .turning",
      )
    )
      continue;
    const range = new Range();
    range.selectNodeContents(node);
    const rect = range.getBoundingClientRect();
    if (!rect.width || !rect.height) continue;
    const row = Math.min(
      6,
      Math.max(0, Math.floor((7 * rect.top) / innerHeight)),
    );
    lines.push({ node, row, wrap: document.createElement("ink-line") });
  }

  const letters: { glyph: HTMLElement; alphabet: string; start: number }[] = [];
  for (const { node, row, wrap } of lines) {
    // Leave real text in flow and substitute only the painted glyphs.
    const text = node.data;
    for (let i = 0; i < text.length; i++) {
      const char = text[i];
      if (!/[a-z0-9]/i.test(char)) {
        wrap.append(char);
        continue;
      }
      const glyph = document.createElement("ink-char");
      glyph.textContent = char;
      glyph.dataset.ink = "";
      wrap.append(glyph);
      const alphabet = /[0-9]/.test(char)
        ? "0123456789"
        : /[A-Z]/.test(char)
          ? "ABCDEFGHIJKLMNOPQRSTUVWXYZ"
          : "abcdefghijklmnopqrstuvwxyz";
      const start = row + Math.floor((4 * i) / text.length + Math.random());
      letters.push({ glyph, alphabet, start });
    }
    node.replaceWith(wrap);
  }

  let timer: number;
  function finish() {
    clearTimeout(timer);
    for (const { node, wrap } of lines) wrap.replaceWith(node);
    running.delete(root);
  }
  running.set(root, finish);
  let startTime = performance.now() + delay;
  const preview = root.matches(".dragging > .sheet");
  function shuffle() {
    // Keep the incoming sheet scrambled until the pointer releases the page.
    if (preview && root.parentElement?.classList.contains("dragging"))
      startTime = performance.now();
    const tick = Math.floor((performance.now() - startTime) / 58);
    if (!root.isConnected || motion.matches || tick > 14) return finish();
    for (const { glyph, alphabet, start } of letters) {
      const age = tick - start;
      if (age >= 4 && glyph.hasAttribute("data-ink"))
        glyph.removeAttribute("data-ink");
      else if ((preview || age >= 0) && age < 4)
        glyph.dataset.ink =
          alphabet[Math.floor(Math.random() * alphabet.length)];
    }
    timer = window.setTimeout(shuffle, 58);
  }
  if (preview) shuffle();
  else timer = window.setTimeout(shuffle, delay);
  root.querySelectorAll(".picture").forEach((item, i) => {
    item.animate(
      [
        { opacity: 0, translate: "0 6px" },
        { opacity: 1, translate: "0 0" },
      ],
      {
        duration: 490,
        delay: delay + 65 + Math.min(i, 10) * 37,
        easing: "ease-out",
        fill: "backwards",
      },
    );
  });
}
