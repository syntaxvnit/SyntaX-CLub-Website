"use client";

import { useEffect, useRef, useState } from "react";

export type CylinderItem = {
  src: string;
  alt: string;
  title?: string;
  caption?: string;
};

export type CylinderCarouselProps = {
  items: CylinderItem[];
  width?: number;
  size?: number;
  aspect?: number;
  gap?: number;
  interval?: number;
  tilt?: number;
  onChange?: (index: number) => void;
  className?: string;
};

const TAU = Math.PI * 2;
const wrap = (degrees: number) =>
  ((((degrees + 180) % 360) + 360) % 360) - 180;

export function CylinderCarousel({
  items,
  width,
  size = 1,
  aspect = 0.75,
  gap = 28,
  interval = 4,
  tilt = -6,
  onChange,
  className = "",
}: CylinderCarouselProps) {
  const host = useRef<HTMLDivElement>(null);
  const ring = useRef<HTMLDivElement>(null);
  const count = items.length;
  const step = 360 / count;
  const [box, setBox] = useState({ width: 0, height: 0 });
  const [active, setActive] = useState(0);
  const onChangeRef = useRef(onChange);

  useEffect(() => {
    onChangeRef.current = onChange;
  }, [onChange]);

  const share = box.width < 640 ? 0.66 : box.width < 1024 ? 0.42 : 0.28;
  const autoWidth = Math.min(
    box.width * share * size,
    box.height * 0.64 * aspect,
  );
  const cardWidth = Math.round(width ?? Math.max(160, autoWidth || 320));
  const cardHeight = Math.round(cardWidth / aspect);
  const radius = Math.round(
    (cardWidth + gap) / 2 / Math.tan(Math.PI / count),
  );
  const camera = Math.round(Math.max(radius * 2.3, cardWidth * 3.2));
  const lift = Math.round(cardWidth * 0.2);

  useEffect(() => {
    const element = host.current;
    if (!element) return;

    setBox({ width: element.clientWidth, height: element.clientHeight });
    const observer = new ResizeObserver(([entry]) => {
      setBox({
        width: entry.contentRect.width,
        height: entry.contentRect.height,
      });
    });
    observer.observe(element);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    const element = host.current;
    const drum = ring.current;
    if (!element || !drum || !box.width || !count) return;

    const reducedMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)",
    ).matches;
    const faces = [...drum.children] as HTMLElement[];
    const shades = faces.map((face) =>
      face.querySelector<HTMLElement>("[data-shade]"),
    );

    let angle = -active * step;
    let target = angle;
    let velocity = 0;
    let drag: {
      id: number;
      x: number;
      y: number;
      angle: number;
      moved: boolean;
      time: number;
      lastX: number;
    } | null = null;
    let visible = false;
    let hovered = false;
    let focused = false;
    let frame = 0;
    let running = false;
    let last = 0;
    let timer = 0;
    let shown = active;
    const degreesPerPixel = 180 / (Math.PI * radius);

    const draw = () => {
      drum.style.transform = `translateZ(${-radius}px) rotateX(${tilt}deg) rotateY(${angle}deg)`;
      faces.forEach((face, index) => {
        const degrees = wrap(index * step + angle);
        const facing = Math.cos((degrees * TAU) / 360);
        const front = Math.max(0, 1 - Math.abs(degrees) / step);
        const ease = front * front * (3 - 2 * front);
        face.style.transform = `rotateY(${index * step}deg) translateZ(${radius + lift * ease}px) scale(${1 + 0.08 * ease})`;
        face.style.opacity = facing > -0.05 ? "1" : "0";
        const shade = shades[index];
        if (shade) {
          shade.style.opacity = String(
            Math.min(0.7, (1 - facing) * 0.6 + (1 - ease) * 0.16),
          );
        }
      });

      const index = ((Math.round(-angle / step) % count) + count) % count;
      if (index !== shown) {
        shown = index;
        setActive(index);
        onChangeRef.current?.(index);
      }
    };

    const schedule = () => {
      window.clearTimeout(timer);
      if (
        reducedMotion ||
        !interval ||
        !visible ||
        hovered ||
        focused ||
        drag
      ) {
        return;
      }
      timer = window.setTimeout(
        () => go(Math.round(target / step) * step - step),
        interval * 1000,
      );
    };

    const tick = (now: number) => {
      const delta = Math.min(0.05, (now - last) / 1000);
      last = now;
      if (!drag) {
        if (reducedMotion) {
          angle = target;
          velocity = 0;
        } else {
          const stiffness = 110;
          const damping = 2 * Math.sqrt(stiffness);
          velocity +=
            (stiffness * (target - angle) - damping * velocity) * delta;
          angle += velocity * delta;
        }
      }
      draw();

      const settled =
        !drag && Math.abs(target - angle) < 0.02 && Math.abs(velocity) < 0.05;
      if (settled) {
        angle = target;
        velocity = 0;
        draw();
      }
      if (!visible || settled) {
        running = false;
        schedule();
        return;
      }
      frame = requestAnimationFrame(tick);
    };

    const wake = () => {
      if (running || !visible) return;
      running = true;
      last = performance.now();
      frame = requestAnimationFrame(tick);
    };

    const go = (destination: number) => {
      target = destination;
      window.clearTimeout(timer);
      wake();
    };

    const faceAt = (x: number, y: number) => {
      const face = document.elementFromPoint(x, y)?.closest<HTMLElement>(
        "[data-face]",
      );
      return face ? Number(face.dataset.face) : -1;
    };

    const down = (event: PointerEvent) => {
      if (event.button !== 0) return;
      drag = {
        id: event.pointerId,
        x: event.clientX,
        y: event.clientY,
        angle,
        moved: false,
        time: performance.now(),
        lastX: event.clientX,
      };
      velocity = 0;
      window.clearTimeout(timer);
    };

    const move = (event: PointerEvent) => {
      if (!drag || event.pointerId !== drag.id) return;
      const deltaX = event.clientX - drag.x;
      if (!drag.moved) {
        if (Math.abs(deltaX) < 6) return;
        if (
          event.pointerType !== "mouse" &&
          Math.abs(event.clientY - drag.y) > Math.abs(deltaX)
        ) {
          drag = null;
          return;
        }
        drag.moved = true;
        element.setPointerCapture(event.pointerId);
        element.dataset.dragging = "";
      }
      const now = performance.now();
      const deltaTime = Math.max(0.008, (now - drag.time) / 1000);
      velocity =
        velocity * 0.6 +
        (((event.clientX - drag.lastX) * degreesPerPixel) / deltaTime) * 0.4;
      drag.lastX = event.clientX;
      drag.time = now;
      angle = drag.angle + deltaX * degreesPerPixel;
      target = angle;
      wake();
    };

    const up = (event: PointerEvent) => {
      if (!drag || event.pointerId !== drag.id) return;
      const wasDrag = drag.moved;
      const held = performance.now() - drag.time > 90;
      drag = null;
      delete element.dataset.dragging;
      if (wasDrag) {
        velocity = held ? 0 : Math.max(-720, Math.min(720, velocity));
        const projected = angle + velocity * 0.32;
        go(Math.round(projected / step) * step);
      } else {
        const index = faceAt(event.clientX, event.clientY);
        if (index >= 0) go(angle - wrap(index * step + angle));
      }
    };

    const key = (event: KeyboardEvent) => {
      if (event.key !== "ArrowLeft" && event.key !== "ArrowRight") return;
      event.preventDefault();
      go(
        Math.round(target / step) * step +
          (event.key === "ArrowRight" ? -step : step),
      );
    };

    const enter = (event: PointerEvent) => {
      if (event.pointerType !== "mouse") return;
      hovered = true;
      window.clearTimeout(timer);
    };
    const leave = () => {
      hovered = false;
      schedule();
    };
    const focusIn = () => {
      focused = element.matches(":focus-visible");
      if (focused) window.clearTimeout(timer);
    };
    const focusOut = () => {
      focused = false;
      schedule();
    };

    element.addEventListener("pointerdown", down);
    element.addEventListener("pointermove", move);
    element.addEventListener("pointerup", up);
    element.addEventListener("pointercancel", up);
    element.addEventListener("pointerenter", enter);
    element.addEventListener("pointerleave", leave);
    element.addEventListener("keydown", key);
    element.addEventListener("focusin", focusIn);
    element.addEventListener("focusout", focusOut);

    const intersectionObserver = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      if (visible) {
        wake();
        schedule();
      } else {
        window.clearTimeout(timer);
      }
    });
    intersectionObserver.observe(element);
    draw();

    return () => {
      cancelAnimationFrame(frame);
      window.clearTimeout(timer);
      intersectionObserver.disconnect();
      element.removeEventListener("pointerdown", down);
      element.removeEventListener("pointermove", move);
      element.removeEventListener("pointerup", up);
      element.removeEventListener("pointercancel", up);
      element.removeEventListener("pointerenter", enter);
      element.removeEventListener("pointerleave", leave);
      element.removeEventListener("keydown", key);
      element.removeEventListener("focusin", focusIn);
      element.removeEventListener("focusout", focusOut);
    };
    // Active seeds the angle only when the geometry changes.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [box.width, box.height, radius, step, count, tilt, lift, interval]);

  if (!count) return null;

  const item = items[active];

  return (
    <div className={`relative flex flex-col ${className}`}>
      <div
        ref={host}
        tabIndex={0}
        role="region"
        aria-roledescription="carousel"
        aria-label="Photo carousel. Use the left and right arrow keys to turn."
        style={{ perspective: camera, perspectiveOrigin: "50% 48%" }}
        className="group/cyl relative grid min-h-0 flex-1 cursor-grab touch-pan-y place-items-center overflow-x-clip outline-none select-none focus-visible:ring-2 focus-visible:ring-current focus-visible:ring-inset data-[dragging]:cursor-grabbing"
      >
        <div
          ref={ring}
          style={{
            width: cardWidth,
            height: cardHeight,
            transformStyle: "preserve-3d",
            visibility: box.width ? undefined : "hidden",
          }}
          className="relative"
        >
          {items.map((carouselItem, index) => (
            <figure
              key={`${carouselItem.src}-${index}`}
              data-face={index}
              aria-hidden={index !== active}
              style={{ transform: `rotateY(${index * step}deg) translateZ(${radius}px)` }}
              className="absolute inset-0 m-0 overflow-hidden rounded-[14px] bg-neutral-300 shadow-[0_30px_60px_-30px_rgb(0_0_0/0.45)] [backface-visibility:hidden]"
            >
              <img
                src={carouselItem.src}
                alt={carouselItem.alt}
                draggable={false}
                loading="lazy"
                decoding="async"
                className="pointer-events-none h-full w-full object-cover"
              />
              <span
                data-shade
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 bg-black opacity-0"
              />
            </figure>
          ))}
        </div>
      </div>
      <div
        className="flex items-baseline justify-between gap-6 px-6 pt-4 pb-6 md:px-10 md:pb-10"
        aria-live="polite"
        aria-atomic="true"
      >
        <p
          key={`title-${active}`}
          className="min-w-0 truncate text-2xl leading-tight font-medium tracking-tight motion-safe:animate-[cyl-in_0.6s_cubic-bezier(0.22,1,0.36,1)_both] md:text-4xl"
        >
          {item?.title ?? item?.alt}
          {item?.caption && (
            <span className="ml-3 align-middle text-sm font-normal tracking-normal opacity-60 md:text-base">
              {item.caption}
            </span>
          )}
        </p>
        <p className="shrink-0 font-mono text-sm tabular-nums opacity-60">
          {String(active + 1).padStart(2, "0")} /{" "}
          {String(count).padStart(2, "0")}
        </p>
      </div>
      <style>{`@keyframes cyl-in { from { opacity: 0; transform: translateY(0.4em); } }`}</style>
    </div>
  );
}

export default CylinderCarousel;
