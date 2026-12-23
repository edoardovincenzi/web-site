// Run with: node lib/feed.test.mjs
import assert from "node:assert";
import { AUTOPLAY, feedReducer, initialFeed, price, priceAt } from "./feed.ts";

const run = (feed, ...actions) => actions.reduce(feedReducer, feed);
const ticks = (count) => Array(count).fill("tick");

const offline = run(initialFeed, "start", "cut", ...ticks(5), "order", ...ticks(15));
assert.deepEqual(offline.gap, { from: 119, to: 139 });
assert.equal(offline.orders[0].confirmed, false, "orders stay unconfirmed while offline");

const recovering = run(offline, "reconnect", "tick");
assert.equal(recovering.status, "recovering");
assert.equal(run(recovering, "cut"), recovering, "cannot cut during a recovery");

const recovered = run(offline, "reconnect", ...ticks(10));
assert.equal(recovered.status, "online");
assert.equal(recovered.filled, 139);
assert.equal(recovered.orders[0].confirmed, true);
assert.equal(recovered.reconciled, 1);

assert.equal(run(initialFeed, "cut", "reconnect", "tick").status, "online", "an empty gap closes at once");

let auto = run(initialFeed, "start");
for (let tick = 1; auto.running && tick < 1000; tick++) auto = run(auto, "tick", ...(AUTOPLAY[tick] ? [AUTOPLAY[tick]] : []));
assert.equal(auto.running, false, "the autoplay stops by itself");
assert.equal(auto.status, "online");
assert.equal(auto.reconciled, 1);

for (let n = 0; n < 5000; n++) assert.ok(price(n) > 0 && price(n) < 100);
assert.ok(Math.abs(priceAt(42) - price(42)) < 1e-9 && Math.abs(priceAt(42.99999) - price(43)) < 0.01, "the curve passes through the prices");
console.log("feed ok");
