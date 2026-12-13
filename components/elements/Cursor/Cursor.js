"use client";

import React, { Fragment, useEffect, useState, useRef } from "react";
import classes from "./Cursor.module.scss";
import {
  motion,
  useSpring,
  useMotionValue,
  useVelocity,
  useAnimationFrame,
} from "framer-motion";

// Every mode has to name every animated property, otherwise a value it leaves out
// keeps whatever the previous mode animated it to
const defaultCursorStyles = {
  width: 20,
  height: 20,
  borderRadius: 10,
  opacity: 0.5,
  filter: "blur(0px)",
};

const defaultRingStyles = {
  width: 30,
  height: 30,
  borderRadius: 15,
  opacity: 1,
  filter: "blur(0px)",
};

const outlineOffset = 10;

// How round the morphed shape gets, as a share of its shortest side
const morphRoundness = 0.35;

const finePointerQuery = "(hover: hover) and (pointer: fine)";

const transition = { type: "spring", stiffness: 300, damping: 30 };

// getComputedStyle can hand back percentages or a value per corner, neither of which
// interpolate cleanly, so reduce the radius to a single pixel value
const resolveRadius = (computed, rect) => {
  const [radius] = computed.borderRadius.split(" ");

  if (radius.endsWith("%")) {
    return (parseFloat(radius) / 100) * Math.min(rect.width, rect.height);
  }

  return parseFloat(radius) || 0;
};

// Lets a mode re-apply the values it already has without forcing a re-render
const sameConfig = (a, b) => {
  const keys = Object.keys(a);

  return keys.length === Object.keys(b).length && keys.every((key) => a[key] === b[key]);
};

// Speed (px/s) at which the stretch maxes out
const maxSpeed = 2500;
// Below this speed the direction of travel is too jittery to follow
const minSpeed = 40;
// Seconds the stretch takes to catch up to its target
const stretchSmoothing = 0.05;

// Eases a value towards its target, snapping on once it is close enough to rest
const settle = (value, target, ease) => {
  const next = value + (target - value) * ease;
  return Math.abs(target - next) < 0.0005 ? target : next;
};

// Only writes when the value actually moved, so a resting cursor stops repainting
const setIfChanged = (motionValue, next) => {
  if (motionValue.get() !== next) motionValue.set(next);
};

// Framer builds transforms as `scale scaleX scaleY rotate`, which stretches along
// the screen axes instead of along the direction of travel. Rotating first lines
// the stretch up with wherever the cursor is heading.
const stretchTransform = ({ rotate = "0deg", scaleX = 1, scaleY = 1, scale = 1 }) =>
  `rotate(${rotate}) scaleX(${scaleX}) scaleY(${scaleY}) scale(${scale})`;

/**
 * Squashes and stretches a cursor layer along the direction its position is
 * moving, by an amount proportional to how fast it is moving.
 */
const useStretch = (x, y, enabledRef, maxStretch) => {
  const velocityX = useVelocity(x);
  const velocityY = useVelocity(y);

  const rotate = useMotionValue(0);
  const scaleX = useMotionValue(1);
  const scaleY = useMotionValue(1);

  const angle = useRef(0);

  useAnimationFrame((time, delta) => {
    const vx = velocityX.get();
    const vy = velocityY.get();
    const speed = Math.hypot(vx, vy);
    const enabled = enabledRef.current;

    // Time based easing so the effect feels the same at any refresh rate
    const ease = 1 - Math.exp(-delta / 1000 / stretchSmoothing);

    if (enabled && speed > minSpeed) {
      const target = (Math.atan2(vy, vx) * 180) / Math.PI;
      // An ellipse reads the same at angle and angle + 180, so rotate by
      // whichever of the two is closer and never spin the long way round
      const difference = ((((target - angle.current + 90) % 180) + 180) % 180) - 90;
      // Ease into the new heading so a sudden change of direction bends rather than snaps
      angle.current += difference * ease;
    } else if (!enabled) {
      // Unwind the rotation alongside the stretch so shaped cursors sit straight
      angle.current = settle(angle.current, 0, ease);
    }

    const amount = enabled ? Math.min(speed / maxSpeed, 1) * maxStretch : 0;

    setIfChanged(scaleX, settle(scaleX.get(), 1 + amount, ease));
    // Squash across the direction of travel to keep the area roughly constant
    setIfChanged(scaleY, settle(scaleY.get(), 1 / (1 + amount), ease));
    setIfChanged(rotate, angle.current);
  });

  return { rotate, scaleX, scaleY };
};

// The aura is a soft body: a ring of points that each spring towards their place
// around the pointer. How loose each point is depends on where it sits relative to
// the direction of travel: points on the leading side hold tight while those on the
// trailing side lag and wobble, so the whole blob moves like a jelly whichever way the
// pointer goes. It is drawn inside a box matching the hovered element, which clips it.
// Size of the aura as a share of the hovered element's size
const auraScale = 0.75;
const auraPoints = 16;
const auraStiffness = 520;
const auraLeadStiffness = 1300;
const auraTrailStiffness = 170;
// Below 1 so the springs overshoot slightly and the blob jiggles as it settles
const auraDampingRatio = 0.45;
// Pointer speed (px/s) at which the leading and trailing sides are fully apart
const auraFullSpeed = 1200;
// Seconds the tracked pointer velocity takes to catch up, so the heading does not flicker
const auraVelocitySmoothing = 0.06;
// How far a point may trail its resting place, as a share of the radius
const auraMaxLag = 1.1;
const auraSubsteps = 4;
// Against an edge the aura is pressed flat like a soft ball: what the wall holds back
// spreads out along the wall and into its corners, and the side facing away thins.
// How much the side facing away from the wall thins, at full pressure
const auraThinning = 0.3;
// The most the free side may swell to make up for what the wall holds back
const auraMaxSpread = 2.4;
// How sharply the outline settles onto the wall: higher hugs flatter and fills
// corners more fully
const auraWallSharpness = 6;
// Gap (px) kept between the outline and the element's edge
const auraWallGap = 2;
// Extra outline points per spring point, so flat walls and corners draw crisply
const auraDetail = 4;

// Resting places as directions, scaled by the hovered element's size each frame
const auraRest = Array.from({ length: auraPoints }, (_, i) => {
  const angle = (i / auraPoints) * Math.PI * 2;

  return {
    x: Math.cos(angle),
    y: Math.sin(angle),
    // A little uneven so neighbouring points drift apart and the outline ripples
    variation: 1 + 0.15 * Math.sin(angle * 3 + 1),
  };
});

const smoothstep = (t) => t * t * (3 - 2 * t);

// How far a ray from (x, y) heading (ux, uy) travels before leaving a rounded box
const distanceToWall = (x, y, ux, uy, box) => {
  const right = box.left + box.width;
  const bottom = box.top + box.height;
  const tx = ux > 0 ? (right - x) / ux : ux < 0 ? (box.left - x) / ux : Infinity;
  const ty = uy > 0 ? (bottom - y) / uy : uy < 0 ? (box.top - y) / uy : Infinity;
  const t = Math.max(Math.min(tx, ty), 0);

  // A rounded corner cuts the box short: leave through its quarter circle instead
  const r = Math.min(box.borderRadius, box.width / 2, box.height / 2);
  if (r <= 0) return t;

  const hx = x + ux * t;
  const hy = y + uy * t;
  const ox = hx < box.left + r ? box.left + r : hx > right - r ? right - r : null;
  const oy = hy < box.top + r ? box.top + r : hy > bottom - r ? bottom - r : null;
  if (ox === null || oy === null) return t;

  // Furthest crossing of the ray with the corner's circle
  const dx = x - ox;
  const dy = y - oy;
  const b = dx * ux + dy * uy;
  const c = dx * dx + dy * dy - r * r;
  const disc = b * b - c;
  return disc < 0 ? t : Math.max(-b + Math.sqrt(disc), 0);
};

// Point on a closed Catmull-Rom curve through the points, a share t past point i
const curveAt = (points, i, t) => {
  const n = points.length;
  const p0 = points[(i - 1 + n) % n];
  const p1 = points[i];
  const p2 = points[(i + 1) % n];
  const p3 = points[(i + 2) % n];
  const t2 = t * t;
  const t3 = t2 * t;
  const at = (a, b, c, d) =>
    0.5 * (2 * b + (c - a) * t + (2 * a - 5 * b + 4 * c - d) * t2 + (3 * b - a - 3 * c + d) * t3);

  return { x: at(p0.x, p1.x, p2.x, p3.x), y: at(p0.y, p1.y, p2.y, p3.y) };
};

// Twice the area enclosed by a closed outline (shoelace)
const outlineArea = (points) => {
  let area = 0;
  for (let i = 0; i < points.length; i++) {
    const a = points[i];
    const b = points[(i + 1) % points.length];
    area += a.x * b.y - b.x * a.y;
  }
  return Math.abs(area);
};

// Eases a length onto a limit: unchanged well short of it, never past it
const softLimit = (length, limit) =>
  limit <= 0
    ? 0
    : length / Math.pow(1 + Math.pow(length / limit, auraWallSharpness), 1 / auraWallSharpness);

// A smooth closed curve through the points (Catmull-Rom converted to cubic Béziers)
const smoothPath = (points) => {
  const n = points.length;
  const at = (i) => points[(i + n) % n];
  let d = `M${at(0).x.toFixed(1)},${at(0).y.toFixed(1)}`;

  for (let i = 0; i < n; i++) {
    const p0 = at(i - 1);
    const p1 = at(i);
    const p2 = at(i + 1);
    const p3 = at(i + 2);

    d += `C${(p1.x + (p2.x - p0.x) / 6).toFixed(1)},${(p1.y + (p2.y - p0.y) / 6).toFixed(1)} ${(
      p2.x -
      (p3.x - p1.x) / 6
    ).toFixed(1)},${(p2.y - (p3.y - p1.y) / 6).toFixed(1)} ${p2.x.toFixed(1)},${p2.y.toFixed(1)}`;
  }

  return d + "Z";
};

// boxRef holds the hovered element's { left, top, width, height, borderRadius }
const Aura = ({ x, y, boxRef, isVisible }) => {
  const clipRef = useRef(null);
  const pathRef = useRef(null);
  // Positions on screen, so the points keep their momentum as the pointer moves
  const points = useRef(null);
  const wasVisible = useRef(false);
  const lastBox = useRef(null);
  // The pointer's smoothed velocity, which decides the leading and trailing sides
  const velocity = useRef({ x: 0, y: 0, lastX: 0, lastY: 0 });

  useAnimationFrame((time, delta) => {
    const box = boxRef.current;
    if (!box) return;

    const px = x.get();
    const py = y.get();
    const pointer = velocity.current;

    // Start collapsed on the pointer each time the aura appears, so it swells out
    if (!points.current || (isVisible && !wasVisible.current)) {
      points.current = auraRest.map(() => ({ x: px, y: py, vx: 0, vy: 0 }));
      Object.assign(pointer, { x: 0, y: 0, lastX: px, lastY: py });
    }
    wasVisible.current = isVisible;

    // Keep the clipping box on the element, which moves when the page scrolls
    const clip = clipRef.current;
    if (clip && lastBox.current !== box) {
      lastBox.current = box;
      clip.style.left = `${box.left}px`;
      clip.style.top = `${box.top}px`;
      clip.style.width = `${box.width}px`;
      clip.style.height = `${box.height}px`;
      clip.style.borderRadius = `${box.borderRadius}px`;
    }

    const seconds = Math.min(delta / 1000, 1 / 30);
    const lastX = pointer.lastX;
    const lastY = pointer.lastY;
    if (seconds > 0) {
      const ease = 1 - Math.exp(-seconds / auraVelocitySmoothing);
      pointer.x += ((px - pointer.lastX) / seconds - pointer.x) * ease;
      pointer.y += ((py - pointer.lastY) / seconds - pointer.y) * ease;
    }
    pointer.lastX = px;
    pointer.lastY = py;

    const speed = Math.hypot(pointer.x, pointer.y);
    const spread = Math.min(speed / auraFullSpeed, 1);
    const headingX = speed > 0 ? pointer.x / speed : 0;
    const headingY = speed > 0 ? pointer.y / speed : 0;

    const radiusX = (box.width * auraScale) / 2;
    const radiusY = (box.height * auraScale) / 2;

    const dt = seconds / auraSubsteps;
    const maxLag = Math.min(radiusX, radiusY) * auraMaxLag;

    points.current.forEach((point, i) => {
      const { x: rx, y: ry, variation } = auraRest[i];
      const tx = px + rx * radiusX;
      const ty = py + ry * radiusY;

      // +1 on the side the pointer is heading towards, -1 on the side it leaves behind
      const alignment = rx * headingX + ry * headingY;
      const stiffness =
        (auraStiffness +
          spread *
            (alignment > 0
              ? alignment * (auraLeadStiffness - auraStiffness)
              : alignment * (auraStiffness - auraTrailStiffness))) *
        variation;
      const damping = 2 * auraDampingRatio * Math.sqrt(stiffness);

      for (let step = 0; step < auraSubsteps; step++) {
        point.vx += ((tx - point.x) * stiffness - point.vx * damping) * dt;
        point.vy += ((ty - point.y) * stiffness - point.vy * damping) * dt;
        point.x += point.vx * dt;
        point.y += point.vy * dt;
      }

      // Keep fast flicks from tearing the blob apart
      const lag = Math.hypot(point.x - tx, point.y - ty);
      if (lag > maxLag) {
        point.x = tx + ((point.x - tx) / lag) * maxLag;
        point.y = ty + ((point.y - ty) / lag) * maxLag;
      }
    });

    // The free outline, traced finely, as rays out from the pointer with the room each
    // ray has before it meets the element's edge
    const rays = [];
    points.current.forEach((_, i) => {
      for (let k = 0; k < auraDetail; k++) {
        const { x: cx, y: cy } = curveAt(points.current, i, k / auraDetail);
        const ox = cx - px;
        const oy = cy - py;
        const length = Math.hypot(ox, oy);
        const ux = length > 0 ? ox / length : 1;
        const uy = length > 0 ? oy / length : 0;
        const room = Math.max(distanceToWall(px, py, ux, uy, box) - auraWallGap, 0);
        rays.push({ ux, uy, length, room });
      }
    });

    const place = (scaleFor) =>
      rays.map((ray, i) => {
        const length = softLimit(ray.length * scaleFor(ray, i), ray.room);
        return { x: px + ray.ux * length, y: py + ray.uy * length };
      });

    // Which way the walls push, and how much of the aura they hold back
    const freeArea = outlineArea(
      rays.map((ray) => ({ x: ray.ux * ray.length, y: ray.uy * ray.length }))
    );
    let pushX = 0;
    let pushY = 0;
    rays.forEach((ray) => {
      const held = ray.length - softLimit(ray.length, ray.room);
      pushX += ray.ux * held;
      pushY += ray.uy * held;
    });
    const held = freeArea > 0 ? 1 - outlineArea(place(() => 1)) / freeArea : 0;
    const pressure = smoothstep(Math.min(Math.max(held, 0) / 0.3, 1));
    const push = Math.hypot(pushX, pushY);
    const wallX = push > 0 ? pushX / push : 0;
    const wallY = push > 0 ? pushY / push : 0;

    // Swell the rays the more they face the wall, and thin those facing away from it,
    // by however much keeps the area what it was. Rays that meet the wall just press
    // flatter against it, so the spare area runs along the wall and into its corners.
    const shape = (spread) => (ray) => {
      const facing = ray.ux * wallX + ray.uy * wallY;
      const away = Math.max(-facing, 0);
      const swell = 1 + ((spread - 1) * (1 + facing)) / 2;
      return swell * (1 - auraThinning * pressure * away);
    };

    let low = 1;
    let high = auraMaxSpread;
    if (pressure > 0 && outlineArea(place(shape(high))) > freeArea) {
      for (let step = 0; step < 8; step++) {
        const mid = (low + high) / 2;
        if (outlineArea(place(shape(mid))) < freeArea) low = mid;
        else high = mid;
      }
    } else {
      low = pressure > 0 ? auraMaxSpread : 1;
    }

    // Draw relative to the clipping box
    const drawn = place(shape(low)).map((point) => ({
      x: point.x - box.left,
      y: point.y - box.top,
    }));

    pathRef.current?.setAttribute("d", smoothPath(drawn));
  });

  return (
    <motion.div
      ref={clipRef}
      className={classes.Aura}
      initial={false}
      animate={{ opacity: isVisible ? 1 : 0 }}
      transition={transition}
    >
      <svg className={classes.AuraShape}>
        <defs>
          <radialGradient id="cursor-aura-fill">
            <stop offset="0%" stopColor="white" stopOpacity="0.2" />
            <stop offset="55%" stopColor="white" stopOpacity="0.09" />
            <stop offset="100%" stopColor="white" stopOpacity="0.03" />
          </radialGradient>
        </defs>
        <path ref={pathRef} fill="url(#cursor-aura-fill)" />
      </svg>
    </motion.div>
  );
};

const Cursor = () => {
  const [isDefaultMode, setIsDefaultMode] = useState(true);
  const [hasFinePointer, setHasFinePointer] = useState(false);
  const [isVisible, setIsVisible] = useState(false);
  // In magnet mode the cursor is pulled onto the element, so a faint aura marks the real pointer
  const [isMagnet, setIsMagnet] = useState(false);
  // How a magnet element marks the real pointer: a soft aura, or with
  // data-cursor-pointer="dot" the plain dot, and data-cursor-pointer="none" neither
  const [pointerStyle, setPointerStyle] = useState("aura");
  // The element the aura is clipped to
  const auraBox = useRef(null);

  const cursorX = useSpring(0, { stiffness: 2000, damping: 100 });
  const cursorY = useSpring(0, { stiffness: 2000, damping: 100 });
  const ringX = useSpring(0, { stiffness: 750, damping: 100 });
  const ringY = useSpring(0, { stiffness: 750, damping: 100 });
  // The pointer's real position, tracked directly with no easing
  const dotX = useMotionValue(0);
  const dotY = useMotionValue(0);

  const [cursorConfig, setCursorConfig] = useState(defaultCursorStyles);
  const [ringConfig, setRingConfig] = useState(defaultRingStyles);

  const isMouseDown = useRef(false);
  const hasMoved = useRef(false);
  // Only the free floating cursor stretches, shapes snapped onto an element do not
  const canStretch = useRef(true);

  // The animated size of the cursor, read back from framer so the position can follow it
  const cursorSize = useRef({
    width: defaultCursorStyles.width,
    height: defaultCursorStyles.height,
    scale: 1,
  });
  const isMorphed = useRef(false);
  // Last direction from the drawn cursor towards the pointer, kept for when the two meet
  const approach = useRef({ x: 0, y: 0 });
  // The shape is only stretched once it is back to its resting size
  const canStretchCursor = useRef(true);

  // Where the cursor is actually drawn. After leaving a morph element the position
  // springs back far faster than the shape shrinks, which would centre the still large
  // blob on the pointer. Instead hold the blob back so its leading edge never passes
  // the pointer, letting it collapse into the pointer as it shrinks.
  const cursorLeft = useMotionValue(0);
  const cursorTop = useMotionValue(0);

  useAnimationFrame(() => {
    const x = cursorX.get();
    const y = cursorY.get();

    if (isMorphed.current) {
      canStretchCursor.current = false;
      setIfChanged(cursorLeft, x);
      setIfChanged(cursorTop, y);
      return;
    }

    const pointerX = dotX.get();
    const pointerY = dotY.get();
    const distance = Math.hypot(pointerX - x, pointerY - y);

    // Take the heading from where the shape is drawn, not from the spring: the spring
    // ends up right on the pointer, where the slightest movement would flip the heading
    // and swing the shape around the pointer
    const fromX = pointerX - cursorLeft.get();
    const fromY = pointerY - cursorTop.get();
    const fromDistance = Math.hypot(fromX, fromY);

    if (fromDistance > 1) {
      approach.current = { x: fromX / fromDistance, y: fromY / fromDistance };
    }

    const { width, height, scale } = cursorSize.current;
    const { x: ux, y: uy } = approach.current;

    // How much further the shape reaches towards the pointer than the resting cursor does
    const reach =
      ((Math.abs(ux) * Math.max(width - defaultCursorStyles.width, 0) +
        Math.abs(uy) * Math.max(height - defaultCursorStyles.height, 0)) /
        2) *
      scale;

    const isHeldBack = reach > 0.5 && distance < reach;
    canStretchCursor.current = canStretch.current && !isHeldBack;

    if (isHeldBack) {
      setIfChanged(cursorLeft, pointerX - ux * reach);
      setIfChanged(cursorTop, pointerY - uy * reach);
    } else {
      setIfChanged(cursorLeft, x);
      setIfChanged(cursorTop, y);
    }
  });

  const cursorStretch = useStretch(cursorLeft, cursorTop, canStretchCursor, 0.5);
  const ringStretch = useStretch(ringX, ringY, canStretch, 0.75);

  useEffect(() => {
    const query = window.matchMedia(finePointerQuery);

    const handleChange = (e) => {
      setHasFinePointer(e.matches);

      if (!e.matches) {
        hasMoved.current = false;
        setIsVisible(false);
      }
    };

    handleChange(query);
    query.addEventListener("change", handleChange);

    return () => query.removeEventListener("change", handleChange);
  }, []);

  // Only hide the native cursor once the custom one has taken its place
  useEffect(() => {
    if (!isVisible) return;

    document.documentElement.classList.add("noCursor");

    return () => document.documentElement.classList.remove("noCursor");
  }, [isVisible]);

  useEffect(() => {
    if (!hasFinePointer) return;

    const applyCursor = (next) =>
      setCursorConfig((prev) => (sameConfig(prev, next) ? prev : next));
    const applyRing = (next) => setRingConfig((prev) => (sameConfig(prev, next) ? prev : next));

    // Restyle the cursor for whatever is under the pointer at (clientX, clientY)
    const updateCursor = (target, clientX, clientY) => {
      const element = target?.closest && target.closest("[data-cursor]");
      const mode = element?.getAttribute("data-cursor");

      if (!mode) {
        setIsDefaultMode(true);
      } else {
        setIsDefaultMode(false);
      }

      canStretch.current = mode !== "morph" && mode !== "outline";
      isMorphed.current = mode === "morph";
      setIsMagnet(mode === "morph");
      if (mode === "morph") {
        const pointer = element.getAttribute("data-cursor-pointer");
        setPointerStyle(pointer === "dot" || pointer === "none" ? pointer : "aura");
      }

      if (mode === "morph") {
        const rect = element.getBoundingClientRect();
        const computed = window.getComputedStyle(element);

        const width = rect.width * (2 / 3);
        const height = rect.height * (2 / 3);
        const shortest = Math.min(width, height);

        // Keep the corners generous relative to the shape so the dot swells into a
        // soft blob rather than growing into a hard box
        const borderRadius = Math.min(
          Math.max(resolveRadius(computed, rect), shortest * morphRoundness),
          shortest / 2
        );

        cursorX.set(rect.left + rect.width / 2);
        cursorY.set(rect.top + rect.height / 2);
        ringX.set(rect.left + rect.width / 2);
        ringY.set(rect.top + rect.height / 2);

        const box = auraBox.current;
        const elementRadius = resolveRadius(computed, rect);
        // Only swap in a new box when the element has moved, so the aura can skip restyling
        if (
          !box ||
          box.left !== rect.left ||
          box.top !== rect.top ||
          box.width !== rect.width ||
          box.height !== rect.height ||
          box.borderRadius !== elementRadius
        ) {
          auraBox.current = {
            left: rect.left,
            top: rect.top,
            width: rect.width,
            height: rect.height,
            borderRadius: elementRadius,
          };
        }

        applyCursor({
          ...defaultCursorStyles,
          width,
          height,
          borderRadius,
          opacity: 0,
          scale: isMouseDown.current ? 1.5 : 1,
          filter: "blur(20px)",
        });

        // Shrink the ring by scale rather than size, so it collapses towards its
        // centre instead of redrawing its border every frame
        applyRing({ ...defaultRingStyles, scale: 0, opacity: 0 });
      } else if (mode === "outline") {
        const rect = element.getBoundingClientRect();
        const computed = window.getComputedStyle(element);

        cursorX.set(rect.left + rect.width / 2);
        cursorY.set(rect.top + rect.height / 2);
        ringX.set(rect.left + rect.width / 2);
        ringY.set(rect.top + rect.height / 2);

        applyCursor({
          ...defaultCursorStyles,
          width: 0,
          height: 0,
          borderRadius: 0,
          opacity: 0,
          scale: 1,
        });

        applyRing({
          ...defaultRingStyles,
          width: rect.width + 2 * outlineOffset,
          height: rect.height + 2 * outlineOffset,
          // Grow the radius by the same offset so the outline stays concentric
          borderRadius: resolveRadius(computed, rect) + outlineOffset,
          scale: isMouseDown.current ? 0.9 : 1,
          opacity: 1,
        });
      } else {
        cursorX.set(clientX);
        cursorY.set(clientY);
        ringX.set(clientX);
        ringY.set(clientY);

        applyCursor({
          ...defaultCursorStyles,
          scale: isMouseDown.current ? 1.5 : 1,
        });
        applyRing({
          ...defaultRingStyles,
          scale: isMouseDown.current ? 0.5 : 1,
        });
      }
    };

    const handleMouseMove = (e) => {
      dotX.set(e.clientX);
      dotY.set(e.clientY);

      // Place the cursor at the pointer on the first move instead of easing to it
      if (!hasMoved.current) {
        hasMoved.current = true;

        cursorX.jump(e.clientX);
        cursorY.jump(e.clientY);
        ringX.jump(e.clientX);
        ringY.jump(e.clientY);

        setIsVisible(true);
      }

      updateCursor(e.target, e.clientX, e.clientY);
    };

    // Scrolling moves the page under a still pointer without firing mousemove, so
    // re-check what's under it (once per frame) and follow elements as they move
    let scrollFrame = null;
    const handleScroll = () => {
      if (!hasMoved.current || scrollFrame !== null) return;

      scrollFrame = requestAnimationFrame(() => {
        scrollFrame = null;
        const x = dotX.get();
        const y = dotY.get();
        updateCursor(document.elementFromPoint(x, y), x, y);
      });
    };

    const onMouseDownHandler = (e) => {
      isMouseDown.current = true;
      const element = e.target.closest("[data-cursor]");
      const mode = element?.getAttribute("data-cursor");

      setCursorConfig((prev) => ({ ...prev, scale: 1.5 }));

      if (mode === "outline") {
        setRingConfig((prev) => ({ ...prev, scale: 0.9 }));
      } else {
        setRingConfig((prev) => ({ ...prev, scale: 0.5 }));
      }
    };

    const onMouseUpHandler = (e) => {
      isMouseDown.current = false;
      setCursorConfig((prev) => ({ ...prev, scale: 1 }));
      setRingConfig((prev) => ({ ...prev, scale: 1 }));
    };

    document.addEventListener("mousemove", handleMouseMove);
    window.addEventListener("scroll", handleScroll, { capture: true, passive: true });
    document.addEventListener("mousedown", onMouseDownHandler);
    document.addEventListener("mouseup", onMouseUpHandler);

    return () => {
      document.removeEventListener("mousemove", handleMouseMove);
      window.removeEventListener("scroll", handleScroll, { capture: true });
      if (scrollFrame !== null) cancelAnimationFrame(scrollFrame);
      document.removeEventListener("mousedown", onMouseDownHandler);
      document.removeEventListener("mouseup", onMouseUpHandler);
    };
  }, [cursorX, cursorY, ringX, ringY, dotX, dotY, isDefaultMode, hasFinePointer]);

  if (!hasFinePointer || !isVisible) return null;

  return (
    <Fragment>
      <motion.div
        className={classes.Cursor}
        style={{
          left: cursorLeft,
          top: cursorTop,
          rotate: cursorStretch.rotate,
          scaleX: cursorStretch.scaleX,
          scaleY: cursorStretch.scaleY,
        }}
        transformTemplate={stretchTransform}
        initial={false}
        animate={cursorConfig}
        transition={transition}
        onUpdate={(latest) => {
          const size = cursorSize.current;
          if (typeof latest.width === "number") size.width = latest.width;
          if (typeof latest.height === "number") size.height = latest.height;
          if (typeof latest.scale === "number") size.scale = latest.scale;
        }}
      />
      <motion.div
        className={classes.Ring}
        style={{
          left: ringX,
          top: ringY,
          rotate: ringStretch.rotate,
          scaleX: ringStretch.scaleX,
          scaleY: ringStretch.scaleY,
        }}
        transformTemplate={stretchTransform}
        initial={false}
        animate={ringConfig}
        transition={transition}
      />
      <Aura x={dotX} y={dotY} boxRef={auraBox} isVisible={isMagnet && pointerStyle === "aura"} />
      <motion.div
        className={classes.Dot}
        style={{ left: dotX, top: dotY }}
        initial={false}
        animate={{
          opacity: isMagnet && pointerStyle === "dot" ? 1 : 0,
          scale: isMagnet && pointerStyle === "dot" ? 1 : 0,
        }}
        transition={transition}
      />
    </Fragment>
  );
};

export default Cursor;
