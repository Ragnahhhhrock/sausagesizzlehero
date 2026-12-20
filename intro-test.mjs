import { chromium } from "playwright-core";
import { pathToFileURL } from "node:url";
import assert from "node:assert/strict";
const b = await chromium.launch({
  channel: "msedge",
  args: ["--enable-unsafe-swiftshader"],
});
try {
  const p = await b.newPage({ viewport: { width: 390, height: 844 } });
  const errors = [];
  p.on("pageerror", (e) => {
    errors.push(e.message);
    console.log(e.message);
  });
  await p.addInitScript(() => {
    const connect = AudioNode.prototype.connect;
    AudioNode.prototype.connect = function (dest, ...rest) {
      if (dest === this.context.destination) {
        window.meter = this.context.createAnalyser();
        connect.call(this, window.meter);
      }
      return connect.call(this, dest, ...rest);
    };
  });
  const level = () =>
    p.evaluate(() => {
      const v = new Float32Array(2048);
      window.meter.getFloatTimeDomainData(v);
      return Math.max(...v.map(Math.abs));
    });
  await p.goto(
    process.env.GAME_URL ||
      pathToFileURL(process.cwd() + "/public/index.html").href,
  );
  await p.waitForTimeout(700);
  if (!process.env.GAME_URL)
    await p.screenshot({ path: "design/home-check.png" });
  assert.ok(await p.evaluate(() => !window.meter));
  await p.click("#listen");
  await p.waitForTimeout(700);
  console.log("music", await level());
  assert.ok((await level()) > 0.001);
  await p.click("#listen");
  await p.waitForTimeout(550);
  assert.ok((await level()) < 0.0001);
  await p.click("#listen");
  await p.waitForFunction(() =>
    document.querySelector("#action").textContent.includes("Flip"),
  );
  await p.click("#motion");
  for (let i = 0; i < 5; i++) {
    console.log(await p.textContent("#action"));
    await p.click("#next");
  }
  await p.click("[data-mode=Free]");
  await p.click("#add");
  await p.waitForTimeout(450);
  await p.click("#pause");
  await p.click("[data-channel=music]");
  await p.click("[data-channel=ambience]");
  await p.click("#resume");
  await p.waitForTimeout(400);
  console.log("effects", await level());
  assert.ok((await level()) > 0.001);
  await p.click("#pause");
  await p.click("#home");
  await p.emulateMedia({ reducedMotion: "reduce" });
  await p.setViewportSize({ width: 320, height: 568 });
  await p.reload();
  assert.ok(await p.locator("main.still").count());
  assert.ok(
    await p.evaluate(() => document.documentElement.scrollWidth <= innerWidth),
  );
  await p.click("#next");
  assert.match(await p.textContent("#action"), /Flip/);
  assert.deepEqual(errors, []);
} finally {
  await b.close();
}
