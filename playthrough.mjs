import { chromium } from "playwright-core";
import assert from "node:assert/strict";
import { pathToFileURL } from "node:url";
const b = await chromium.launch({
  channel: process.env.BROWSER || "msedge",
  args: ["--enable-unsafe-swiftshader"],
});
try {
  const p = await b.newPage({ viewport: { width: 400, height: 760 } });
  const errors = [];
  p.on("pageerror", (e) => errors.push(e.message));
  await p.addInitScript(() => {
    let callbacks = new Map(),
      id = 0,
      now = 0;
    window.requestAnimationFrame = (cb) => {
      callbacks.set(++id, cb);
      return id;
    };
    window.cancelAnimationFrame = (i) => callbacks.delete(i);
    window.advance = (ms) => {
      now = Math.max(now, performance.now());
      while (ms > 0) {
        let dt = Math.min(60, ms);
        now += dt;
        ms -= dt;
        const q = callbacks;
        callbacks = new Map();
        for (const cb of q.values()) cb(now);
      }
      return callbacks.size;
    };
  });
  await p.goto(
    process.env.GAME_URL ||
      pathToFileURL(process.cwd() + "/public/index.html").href,
  );
  const step = (ms) => p.evaluate((ms) => window.advance(ms), ms);
  const text = (sel) => p.textContent(sel);
  const click = (sel) =>
    p.evaluate((sel) => document.querySelector(sel).click(), sel);
  const tap = (x, y) => p.mouse.click(x, y);
  async function start(mode) {
    await click("[data-mode=" + mode + "]");
    await p.waitForFunction(
      () => !document.querySelector("#stage").hidden,
      null,
      { polling: 50 },
    );
    await step(120);
  }
  await start("Saturday");
  await tap(100, 350);
  await step(3700);
  await tap(100, 367);
  await step(4100);
  assert.match(await text("#tip"), /LIFT/);
  await click("#pause");
  await click("#resume");
  assert.equal(await step(60), 1);
  await click("#pause");
  await click("#home");
  await start("Free");
  await tap(100, 350);
  await step(3700);
  await tap(100, 350);
  await step(4100);
  await tap(100, 350);
  await p.mouse.move(200, 650);
  await p.mouse.down();
  await p.mouse.move(195, 410);
  await p.mouse.up();
  await step(100);
  console.log("Cancelled delivery:", await text("#money"));
  assert.equal(await text("#money"), "0 served");
  await click("#serve");
  await step(60);
  assert.equal(await text("#money"), "1 served");
  await click("#pause");
  await click("#home");
  await start("Free");
  await tap(80, 350);
  await tap(195, 350);
  await step(3600);
  await p.mouse.move(12, 350);
  await p.mouse.down();
  await p.mouse.move(355, 350);
  await p.mouse.up();
  await step(4000);
  await tap(80, 367);
  await step(60);
  assert.equal(await text("#plate"), "Plain");
  await tap(195, 367);
  await step(60);
  assert.match(await text("#notice"), /Serve/);
  await click("#serve");
  await tap(195, 367);
  await step(60);
  assert.equal(await text("#plate"), "Plain");
  await click("#pause");
  await click("#home");
  let daily;
  for (const mode of ["Community", "Saturday", "Daily", "Daily", "Endless"]) {
    const orders = [];
    await start(mode);
    for (let n = 0; n < 24; n++) {
      if (await p.locator("dialog[open]").count()) break;
      await tap(100, 350);
      await step(3610);
      await tap(100, 367);
      await step(3920);
      if (await p.locator("dialog[open]").count()) break;
      await tap(100, 367);
      await step(60);
      assert.equal(await text("#plate"), "Plain", "plate " + n);
      if (!(await p.locator("#people span").count())) await step(1800);
      const order = await p.locator("#people span").first().textContent();
      orders.push(order);
      if (order.includes("Onions")) await tap(60, 650);
      if (order.toLowerCase().includes("mustard")) await tap(371, 650);
      if (order.toLowerCase().includes("sauce")) await tap(340, 650);
      await click("#serve");
      await step(60);
      if (n === 4) console.log(mode, await text("#money"), await text("#time"));
      if (process.env.CAPTURE && n === 4 && mode === "Community")
        await p.screenshot({ path: "design/shift-check.png" });
    }
    if (mode === "Daily") {
      if (daily) assert.deepEqual(orders, daily);
      daily = orders;
      assert.equal(new Set(orders.slice(0, 4)).size, 4);
    }
    if (mode === "Endless") {
      await step(40000);
    } else await step(3000);
    console.log(await text("dialog h2"), await text("dialog p"));
    if (mode === "Endless")
      assert.match(await text("dialog p"), /3 walked away/);
    else assert.equal(await text("dialog h2"), "Goal reached!");
    await click("#home");
    assert.match(await text("#best"), /Animal shelter/);
  }
  assert.deepEqual(errors, []);
} finally {
  await b.close();
}
