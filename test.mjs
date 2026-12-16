import { chromium } from "playwright-core";
import { pathToFileURL } from "node:url";
import assert from "node:assert/strict";
const browser = await chromium.launch({
  channel: process.env.BROWSER || "msedge",
  args: ["--enable-unsafe-swiftshader"],
});
try {
  const p = await browser.newPage({ viewport: { width: 400, height: 760 } });
  const errors = [];
  p.on("pageerror", (e) => errors.push(e.message));
  await p.goto(
    process.env.GAME_URL ||
      pathToFileURL(process.cwd() + "/public/index.html").href,
  );
  await p.click("[data-mode=Saturday]");
  await p.waitForSelector("#stage:visible");
  const tap = (x, y) => p.mouse.click(x, y);
  async function drag(x, y, a, b) {
    await p.mouse.move(x, y);
    await p.mouse.down();
    await p.mouse.move(a, b, { steps: 5 });
    await p.mouse.up();
  }
  await tap(250, 400);
  await drag(250, 400, 115, 355);
  await p.waitForFunction(() =>
    document.querySelector("#time").textContent.startsWith("2:56"),
  );
  await drag(115, 350, 115, 283);
  await p.waitForFunction(() =>
    document.querySelector("#tip").textContent.includes("LIFT"),
  );
  await drag(115, 355, 200, 650);
  await tap(66, 656);
  await drag(336, 650, 155, 630);
  await p.waitForFunction(() =>
    document.querySelector("#plate").textContent.includes("Sauce"),
  );
  assert.equal(await p.textContent("#plate"), "Onions Sauce");
  await tap(65, 652);
  await tap(335, 653);
  await p.click("#serve");
  await p.waitForFunction(() =>
    document.querySelector("#money").textContent.startsWith("$6"),
  );
  console.log("Perfect serve passed");
  if (!process.env.SHORT) {
    await p.waitForSelector("dialog[open]", { timeout: 90000 });
    assert.match(await p.textContent("dialog p"), /1 served/);
    await p.click("#resume");
    await p.waitForFunction(() =>
      document.querySelector("#money").textContent.startsWith("$0"),
    );
    console.log("Walk-offs and replay passed");
  }
  for (const mode of ["Free", "Daily", "Community", "Endless"]) {
    await p.click("#pause");
    await p.click("#home");
    if (!process.env.SHORT)
      assert.match(await p.textContent("#best"), /Best \$6/);
    await p.click("[data-mode=" + mode + "]");
    await p.click("#add");
    await p.waitForFunction(() =>
      document.querySelector("#tip").textContent.includes("FLIP"),
    );
    console.log(mode, "loaded");
  }
  assert.deepEqual(errors, []);
} finally {
  await browser.close();
}
