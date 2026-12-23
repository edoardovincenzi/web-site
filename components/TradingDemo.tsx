"use client";

import { useTranslations } from "next-intl";
import { useEffect, useRef, useState } from "react";
import { AUTOPLAY, type Feed, type FeedAction, feedReducer, initialFeed, priceAt, WINDOW } from "@/lib/feed";
import { prefersReducedMotion } from "@/lib/prefersReducedMotion";

const TICK = 110; // ms between two prices
const HEAD = 0.94; // where the latest price sits, as a share of the width
const SAMPLES = 4; // points drawn per price

/** `progress` (0 to 1) is how far the picture has moved from the previous tick to the current one. */
function draw(canvas: HTMLCanvasElement, previous: Feed, feed: Feed, progress: number) {
  const ctx = canvas.getContext("2d");
  if (!ctx) return;
  const ratio = canvas.width / canvas.clientWidth;
  const width = canvas.clientWidth;
  const height = canvas.clientHeight;
  const css = getComputedStyle(canvas);
  const ink = css.color;
  const highlight = css.getPropertyValue("--highlight");
  const background = css.getPropertyValue("--background");

  const head = previous.n + (feed.n - previous.n) * progress;
  const step = (width * HEAD) / (WINDOW - 1);
  const left = head - (width * HEAD) / step;
  const x = (t: number) => width * HEAD - (head - t) * step;
  const y = (t: number) => (1 - priceAt(t) / 100) * height;

  const line = (from: number, to: number, color: string) => {
    const start = Math.max(from, left);
    if (to <= start) return;
    ctx.beginPath();
    ctx.moveTo(x(start), y(start));
    // Samples sit at fixed moments, so the curve slides without shimmering.
    for (let i = Math.floor(start * SAMPLES) + 1; i / SAMPLES < to; i++) ctx.lineTo(x(i / SAMPLES), y(i / SAMPLES));
    ctx.lineTo(x(to), y(to));
    ctx.strokeStyle = color;
    ctx.stroke();
  };

  ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
  ctx.clearRect(0, 0, width, height);
  ctx.lineWidth = 5;
  ctx.lineJoin = "round";
  ctx.lineCap = "round";

  const { gap, status, orders } = feed;
  if (!gap) {
    line(left, head, ink);
  } else {
    const offline = status === "offline";
    const wasFilled = previous.gap?.from === gap.from ? previous.filled : feed.filled;
    const filled = wasFilled + (feed.filled - wasFilled) * progress;
    const missingFrom = Math.max(0, x(offline ? gap.from : filled));
    const missingTo = x(offline ? head : Math.min(gap.to, head));

    if (missingTo > missingFrom) {
      ctx.save();
      ctx.beginPath();
      ctx.rect(missingFrom, 0, missingTo - missingFrom, height);
      ctx.clip();
      ctx.beginPath();
      const origin = x(gap.from) % 20;
      for (let i = origin - height - 20; i < width; i += 20) {
        ctx.moveTo(i, height);
        ctx.lineTo(i + height, 0);
      }
      ctx.lineWidth = 2;
      ctx.globalAlpha = 0.5;
      ctx.strokeStyle = highlight;
      ctx.stroke();
      ctx.restore();
    }

    line(left, Math.min(gap.from, head), ink);
    if (!offline) {
      line(gap.from, Math.min(filled, head), highlight);
      line(gap.to, head, ink);
    }
  }

  const dot = (t: number, radius: number, fill: string, stroke?: string) => {
    ctx.beginPath();
    ctx.arc(x(t), y(t), radius, 0, Math.PI * 2);
    ctx.fillStyle = fill;
    ctx.fill();
    if (stroke) {
      ctx.lineWidth = 4;
      ctx.strokeStyle = stroke;
      ctx.stroke();
    }
  };
  if (status !== "offline") dot(head, 9, ink);
  orders.forEach(({ at, confirmed }) => {
    if (at > head) return;
    dot(at, 15, background); // sets the order apart from the yellow counter behind it
    dot(at, 9, confirmed ? highlight : background, highlight);
  });
}

/**
 * A live price chart the visitor can disconnect. What was missed comes back in yellow.
 * On screen it plays the whole story once by itself; any click hands it to the visitor.
 * The feed lives in a ref and is drawn on a canvas at every frame; React only
 * hears about the ticks that change the text or the buttons.
 */
export default function TradingDemo() {
  const t = useTranslations("ui");
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const live = useRef({ previous: initialFeed, feed: initialFeed, progress: 0 });
  const [{ n, running, status, gap, filled, reconciled }, setFeed] = useState(initialFeed);
  const [auto, setAuto] = useState(true);

  function dispatch(action: FeedAction) {
    live.current.feed = feedReducer(live.current.feed, action);
    setFeed(live.current.feed);
  }

  /** The visitor's own actions end the autoplay. Prices start if they were still. */
  function act(action: FeedAction) {
    setAuto(false);
    if (!running && action !== "start") dispatch("start");
    dispatch(action);
  }

  function toggle() {
    act(running ? "stop" : "start");
  }

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const observer = new ResizeObserver(() => {
      const ratio = Math.min(window.devicePixelRatio, 2);
      canvas.width = canvas.clientWidth * ratio;
      canvas.height = canvas.clientHeight * ratio;
      draw(canvas, live.current.previous, live.current.feed, live.current.progress);
    });
    observer.observe(canvas);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const autoplay = auto && !prefersReducedMotion();
    const observer = new IntersectionObserver(
      ([entry]) => {
        // Out of sight, the prices stop.
        if (!entry.isIntersecting) dispatch("stop");
        else if (autoplay && entry.intersectionRatio >= 0.5) dispatch("start");
      },
      { threshold: [0, 0.5] },
    );
    observer.observe(canvas);
    return () => observer.disconnect();
  }, [auto]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!running || !canvas) return;
    const state = live.current;
    let last = performance.now();
    let frame = requestAnimationFrame(function loop(now) {
      // A long pause, such as a hidden tab, must not replay as a burst of ticks.
      state.progress += Math.min(Math.max(now - last, 0), 100) / TICK;
      last = now;
      while (state.progress >= 1 || state.previous === state.feed) {
        state.progress = Math.max(0, state.progress - 1);
        state.previous = state.feed;
        state.feed = feedReducer(state.feed, "tick");
        const scripted = auto ? AUTOPLAY[state.feed.n - initialFeed.n] : undefined;
        if (scripted) state.feed = feedReducer(state.feed, scripted);
        if (scripted === "stop") setAuto(false);
        if (scripted || state.previous.status !== "online" || state.feed.n === WINDOW) setFeed(state.feed);
      }
      draw(canvas, state.previous, state.feed, state.progress);
      frame = requestAnimationFrame(loop);
    });
    return () => cancelAnimationFrame(frame);
  }, [running, auto]);

  const missed = gap ? gap.to - gap.from : 0;
  const stillMissing = gap ? gap.to - filled : 0;

  let message = t("feedIdle");
  if (gap && status === "online") message = t("feedRecovered", { prices: missed, orders: reconciled });
  else if (!running && n >= WINDOW) message = t("feedPaused");
  else if (status === "offline") message = t("feedOffline");
  else if (status === "recovering") message = t("feedRecovering");
  else if (running) message = t("feedOnline");

  return (
    <div>
      <div
        aria-hidden="true"
        onClick={toggle}
        className="relative h-[46svh] min-h-72 cursor-pointer"
      >
        {status !== "online" && (
          <p className="absolute right-5 top-0 text-[clamp(4rem,12vw,11rem)] font-extrabold leading-none tabular-nums text-highlight [font-stretch:75%] sm:right-10">
            −{stillMissing}
          </p>
        )}
        <canvas ref={canvasRef} className="absolute inset-0 size-full" />
      </div>

      <div className="page-grid mt-8 gap-y-5">
        <div className="col-span-12 grid gap-3 sm:flex sm:flex-wrap sm:content-start lg:col-span-7">
          <button type="button" className="demo-button" onClick={toggle}>
            {t(running ? "feedStop" : "feedStart")}
          </button>
          <button
            type="button"
            className="demo-button border-highlight! bg-highlight text-black"
            aria-disabled={status === "recovering"}
            onClick={() => act(status === "offline" ? "reconnect" : "cut")}
          >
            {t(status === "offline" ? "feedReconnect" : "feedCut")}
          </button>
          <button type="button" className="demo-button" onClick={() => act("order")}>
            {t("feedBuy")}
          </button>
        </div>
        <div className="col-span-12 lg:col-span-5">
          <p role="status" aria-live={auto ? "off" : "polite"} className="min-h-[3em] xl:min-h-0">
            {message}
          </p>
          <p className="text-muted">{t("feedNote")}</p>
        </div>
      </div>
    </div>
  );
}
