import assert from "node:assert/strict";
import test from "node:test";

const origin = process.env.SECURITY_TEST_URL;
const options = { skip: !origin && "Set SECURITY_TEST_URL to a running production build." };

test("the homepage delivers a fresh CSP nonce and matching scripts in both languages", options, async () => {
  const nonces = [];

  for (const locale of ["it", "en"]) {
    const response = await fetch(origin, { headers: { Cookie: `locale=${locale}` } });
    assert.equal(response.status, 200);
    assert.equal(response.headers.get("x-frame-options"), "DENY");
    assert.equal(response.headers.get("x-content-type-options"), "nosniff");
    assert.equal(response.headers.get("cross-origin-opener-policy"), "same-origin");
    assert.equal(response.headers.get("referrer-policy"), "strict-origin-when-cross-origin");
    assert.equal(response.headers.get("x-powered-by"), null);
    assert.equal(response.headers.get("x-nonce"), null);
    assert.match(response.headers.get("cache-control"), /\bno-store\b/);

    const csp = response.headers.get("content-security-policy");
    assert.match(csp, /(?:^|; )default-src 'none'/);
    assert.match(csp, /; frame-ancestors 'none'/);
    assert.match(csp, /; script-src-attr 'none'/);
    const scriptPolicy = csp.match(/; script-src ([^;]+)/)?.[1];
    assert.match(scriptPolicy, /'strict-dynamic'/);
    assert.doesNotMatch(scriptPolicy, /'unsafe-(?:inline|eval)'/);
    const nonce = scriptPolicy.match(/'nonce-([A-Za-z0-9+/=]+)'/)?.[1];
    assert.ok(nonce);
    nonces.push(nonce);

    const html = await response.text();
    assert.ok(html.includes(`<html lang="${locale}"`));
    const scripts = [...html.matchAll(/<script\b([^>]*)>/g)].map(([, attributes]) => attributes);
    const executable = scripts.filter((attributes) => !attributes.includes('type="application/ld+json"'));
    assert.ok(executable.length > 0);
    for (const attributes of executable) assert.ok(attributes.includes(`nonce="${nonce}"`));
    assert.ok(executable.some((attributes) => attributes.includes('integrity="sha384-')));

    const structuredData = html.match(/<script type="application\/ld\+json">([^<]+)<\/script>/)?.[1];
    assert.ok(structuredData);
    assert.equal(JSON.parse(structuredData)["@type"], "ProfilePage");
  }

  assert.notEqual(...nonces);
});

test("the public profile keeps its plain-text media type and shared-cache policy", options, async () => {
  const response = await fetch(new URL("/llms.txt", origin));
  assert.equal(response.status, 200);
  assert.match(response.headers.get("content-type"), /^text\/plain\b/);
  assert.equal(response.headers.get("x-content-type-options"), "nosniff");
  assert.doesNotMatch(response.headers.get("content-security-policy"), /'nonce-/);
  assert.doesNotMatch(response.headers.get("cache-control"), /\b(private|no-store)\b/);
  assert.ok((await response.text()).startsWith("# "));
});

test("the unused image optimizer is disabled", options, async () => {
  const response = await fetch(new URL("/_next/image?url=%2Ffavicon.ico&w=64&q=75", origin));
  assert.equal(response.status, 404);
  await response.body?.cancel();
});
