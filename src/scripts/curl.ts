// The unturned print stays in place. The other side is reflected across the
// tangent of a bowed crease and clipped to the same moving paper outline.
export function curl(book: HTMLElement, page: HTMLElement, direction: number) {
  const w = book.clientWidth,
    h = book.clientHeight;
  const layer = document.createElement("div");
  layer.className = "turning";
  layer.inert = true;
  const paper = document.createElement("div");
  paper.className = "curl-paper";
  const reverse = document.createElement("div");
  reverse.className = "curl-reverse";
  const ink = page.cloneNode(true) as HTMLElement;
  ink.setAttribute("aria-hidden", "true");
  reverse.append(ink);
  paper.append(page, reverse);
  const light = document.createElement("canvas");
  // Only the soft lighting is rasterized. The text and art stay at native resolution.
  light.width = w;
  light.height = Math.ceil(h / 3);
  const ctx = light.getContext("2d")!;
  if (direction < 0) ctx.setTransform(-1, 0, 0, 1, w, 0);
  layer.append(paper, light);
  book.append(layer);

  let frame = 0;
  function draw(progress: number, lift: number) {
    const bend = Math.sin(Math.PI * progress);
    const slope =
      lift * Math.min(0.54, (0.55 * w) / h) * bend * (1.28 - 0.68 * progress);
    const mid = w * (1 - progress);
    const bow = bend * Math.min(w, h) * 0.054;
    const edge = (t: number) =>
      mid + slope * h * (0.5 - t) + bow * 4 * t * (1 - t);
    const x = (u: number) => (direction === 1 ? u : w - u);
    const points = [x(0) + "px 0"];
    for (let j = 0; j <= 36; j++)
      points.push(x(edge(j / 36)) + "px " + (j / 36) * h + "px");
    points.push(x(0) + "px 100%");
    paper.style.clipPath = "polygon(" + points.join(",") + ")";

    // Reflection in the line x + slope*y = intercept, mirrored for a back turn.
    const s = direction * slope;
    const intercept = x(mid + bow * 0.65) + (s * h) / 2;
    const k = 2 / (1 + s * s);
    reverse.style.transform = `matrix(${1 - k},${-k * s},${-k * s},${k - 1},${k * intercept},${k * s * intercept})`;
    const radius = Math.min(w * 0.16, h * 0.24) * Math.sqrt(bend);
    ctx.clearRect(0, 0, w, light.height);
    if (radius < 1) return;
    const grad = ctx.createLinearGradient(-radius, 0, radius, 0);
    for (const [stop, color] of [
      [0, "#67492000"],
      [0.18, "#81694c16"],
      [0.33, "#fffefa90"],
      [0.435, "#eadfc950"],
      [0.49, "#634a2a55"],
      [0.499, "#36210f76"],
      [0.501, "#24170860"],
      [0.59, "#2a1c103b"],
      [0.77, "#23170914"],
      [1, "#27180900"],
    ] as const)
      grad.addColorStop(stop, color);
    ctx.fillStyle = grad;
    for (let y = 0; y < light.height; y++) {
      const u = edge((y + 0.5) / light.height);
      ctx.setTransform(direction, 0, 0, 1, x(u), y);
      ctx.fillRect(-radius, 0, 2 * radius, 1);
    }
    ctx.setTransform(direction, 0, 0, 1, x(0), 0);
  }
  function remove() {
    cancelAnimationFrame(frame);
    layer.remove();
  }
  function settle(
    from: number,
    finish: boolean,
    lift: number,
    done: () => void,
    turnTime = 780,
  ) {
    const duration = finish ? turnTime * (1 - from) : 160 + from * 460;
    const start = performance.now();
    function tick(now: number) {
      const t = Math.min(1, Math.max(0, (now - start) / duration));
      const eased = from === 0 ? t * t * (3 - 2 * t) : 1 - Math.pow(1 - t, 2);
      draw(from + ((finish ? 1 : 0) - from) * eased, lift);
      if (t < 1) frame = requestAnimationFrame(tick);
      else {
        remove();
        done();
      }
    }
    frame = requestAnimationFrame(tick);
  }
  return { draw, settle, remove };
}
