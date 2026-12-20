const find = (s: string) => document.querySelector<HTMLElement>(s)!;
const tips = [
  ["Load the grill", "Tap an empty spot to add a snag.", ""],
  ["Flip the snag", "When FLIP appears, tap the snag to turn it.", "FLIP"],
  ["Lift into the bun", "Wait for LIFT, then tap the snag again.", "LIFT"],
  [
    "Match the order",
    "Tap onions or sauce if requested. Tap again to remove.",
    "",
  ],
  [
    "Serve it up",
    "Tap the customer or press Serve. Try Free Cook for practice.",
    "SERVE",
  ],
];
const home = find("main"),
  lesson = find("#lesson");
const reduce = matchMedia("(prefers-reduced-motion: reduce)");
let still = reduce.matches,
  step = 0,
  timeout = 0;
for (let i = 0; i < 16; i++) {
  const dot = document.createElement("i");
  dot.style.cssText =
    "left:" +
    ((i * 37) % 100) +
    "%;animation-delay:-" +
    i * 0.61 +
    "s;animation-duration:" +
    (2 + (i % 4) * 0.6) +
    "s";
  find(".embers").append(dot);
}
function show(n: number) {
  clearTimeout(timeout);
  step = (n + tips.length) % tips.length;
  const [title, detail, label] = tips[step];
  lesson.dataset.step = String(step);
  find("#action").textContent = title;
  find("#explain").textContent = detail;
  find(".badge text").textContent = label;
  find("#part").textContent = step + 1 + " / " + tips.length;
  find("#dots").innerHTML = tips
    .map((_, i) => (i === step ? '<i class="active"></i>' : "<i></i>"))
    .join("");
  if (!still && !home.hidden && !document.hidden)
    timeout = window.setTimeout(() => show(step + 1), 4000);
}
function motion(stop: boolean) {
  still = stop;
  home.classList.toggle("still", stop);
  find("#motion").textContent = stop ? "▶" : "Ⅱ";
  find("#motion").setAttribute(
    "aria-label",
    stop ? "Play animation" : "Pause animation",
  );
  show(step);
}
find("#prev").onclick = () => show(step - 1);
find("#next").onclick = () => show(step + 1);
find("#motion").onclick = () => motion(!still);
reduce.onchange = () => motion(reduce.matches);
new MutationObserver(() => show(0)).observe(home, {
  attributes: true,
  attributeFilter: ["hidden"],
});
document.addEventListener("visibilitychange", () => show(step));
motion(still);
export {};
