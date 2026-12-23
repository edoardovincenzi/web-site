/** Simulated price stream that can lose its connection and recover what it missed. */
export interface Feed {
  n: number; // latest price the server has produced
  running: boolean;
  status: "online" | "offline" | "recovering";
  gap: { from: number; to: number } | null; // prices missed by the last disconnection
  filled: number; // last recovered price inside the gap
  orders: { at: number; confirmed: boolean }[];
  reconciled: number; // orders the last recovery had to confirm
}

export type FeedAction = "tick" | "start" | "stop" | "cut" | "reconnect" | "order";

export const WINDOW = 120; // prices on screen
const RECOVERY_TICKS = 10;

export const initialFeed: Feed = {
  n: WINDOW - 1,
  running: false,
  status: "online",
  gap: null,
  filled: 0,
  orders: [],
  reconciled: 0,
};

/** What the demo does by itself, by ticks since the start, until the visitor steps in. */
export const AUTOPLAY: Record<number, FeedAction> = { 20: "cut", 35: "order", 55: "reconnect", 90: "stop" };

/** Between 0 and 100, and the same on server and client. */
export function price(n: number) {
  let hash = Math.imul(n ^ (n >>> 15), 0x2c1b3c6d);
  hash = Math.imul(hash ^ (hash >>> 12), 0x297a2d39);
  const noise = ((hash ^ (hash >>> 15)) >>> 0) / 2 ** 32 - 0.5;
  return Math.round((50 + 20 * Math.sin(n / 17) + 10 * Math.sin(n / 5.3 + 1) + 14 * noise) * 10) / 10;
}

export function feedReducer(feed: Feed, action: FeedAction): Feed {
  switch (action) {
    case "start":
      return { ...feed, running: true };
    case "stop":
      return { ...feed, running: false };
    case "cut":
      return feed.status === "online"
        ? { ...feed, status: "offline", gap: { from: feed.n, to: feed.n }, filled: feed.n, reconciled: 0 }
        : feed;
    case "reconnect":
      return feed.status === "offline"
        ? { ...feed, status: "recovering", reconciled: feed.orders.filter((order) => !order.confirmed).length }
        : feed;
    case "order":
      return feed.orders.at(-1)?.at === feed.n
        ? feed
        : { ...feed, orders: [...feed.orders, { at: feed.n, confirmed: false }] };
    case "tick": {
      const n = feed.n + 1;
      const next = { ...feed, n };
      if (feed.gap && feed.status === "offline") next.gap = { ...feed.gap, to: n };
      if (feed.gap && feed.status === "recovering") {
        const { from, to } = feed.gap;
        next.filled = Math.min(to, feed.filled + Math.max(1, Math.ceil((to - from) / RECOVERY_TICKS)));
        if (next.filled === to) next.status = "online";
      }
      next.orders = feed.orders
        .filter((order) => order.at > n - WINDOW)
        .map((order) => ({
          ...order,
          confirmed:
            order.confirmed || next.status === "online" || (next.status === "recovering" && order.at <= next.filled),
        }));
      return next;
    }
  }
}

/** Price at any moment between two ticks, on a smooth curve through the real ones (Catmull-Rom). */
export function priceAt(t: number) {
  const i = Math.floor(t);
  const f = t - i;
  const [a, b, c, d] = [price(i - 1), price(i), price(i + 1), price(i + 2)];
  return b + 0.5 * f * (c - a + f * (2 * a - 5 * b + 4 * c - d + f * (3 * (b - c) + d - a)));
}
