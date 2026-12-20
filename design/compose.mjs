// Saturday at the Grill. Original 16-bar instrumental, 120 bpm.
// Render from oscillators, damped delay strings and filtered noise. No source samples.
import { Mp3Encoder } from "@breezystack/lamejs";
import { writeFileSync } from "node:fs";
const sr = 44100,
  n = sr * 32,
  L = new Float32Array(n),
  R = new Float32Array(n),
  tau = 2 * Math.PI;
let seed = 72;
const rand = () =>
  ((seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0) / 4294967296 - 0.5) *
  2;
const hz = (m) => 440 * 2 ** ((m - 69) / 12);
function play(t, len, amp, pan, fn) {
  const start = Math.round(t * sr),
    size = Math.round(len * sr);
  for (let j = 0; j < size; j++) {
    const i = (start + j + n) % n,
      x = fn(j / sr, j) * amp * Math.min(1, (size - j) / 350);
    L[i] += x * (1 - pan);
    R[i] += x * (1 + pan);
  }
}
function pick(t, m, v, len, p) {
  const f = hz(m) * (1 + 0.001 * rand()),
    k = Math.round(sr / f - 0.5),
    a = Float32Array.from({ length: k }, () => rand());
  let last = 0;
  play(t, len, v, p, (s, i) => {
    const j = i % k,
      y = a[j];
    a[j] = (last + y) * 0.494;
    last = y;
    return (
      (y * 0.65 +
        Math.sin(tau * f * s) * 0.28 +
        Math.sin(tau * 2 * f * s) * 0.12) *
      Math.exp(-s * 3.7) *
      Math.min(1, s * 800)
    );
  });
}
function whistle(t, m, len, v) {
  let phase = 0;
  play(t, len, v, 0.06, (u) => {
    phase +=
      ((tau * hz(m)) / sr) *
      (1 -
        0.036 * Math.exp(-u * 100) +
        0.004 * Math.sin(34 * u) * Math.min(1, u * 5));
    return (
      (Math.sin(phase) +
        0.15 * Math.sin(2 * phase) +
        0.055 * Math.sin(3 * phase) +
        rand() * 0.025) *
      Math.min(1, u * 36, (len - u) * 12) *
      Math.exp(-u * 0.8)
    );
  });
}
function noise(t, len, v, p) {
  let prev = 0;
  play(t, len, v, p, (u) => {
    const y = rand(),
      d = y - prev;
    prev = y;
    return d * Math.exp((-6 * u) / len);
  });
}
const chord = [
  [38, 50, 57, 62, 66, 69],
  [47, 47, 54, 59, 62, 66],
  [43, 50, 55, 59, 62, 67],
  [45, 52, 57, 61, 64, 69],
  [40, 47, 52, 59, 62, 67],
  [42, 49, 54, 57, 61, 66],
];
const changes = [0, 1, 2, 3, 0, 1, 4, 3, 2, 5, 4, 3, 0, 2, 3, 0];
// Time in eighth notes, MIDI pitch, duration in eighth notes
const lead = [
  [
    [1, 69, 1],
    [2, 74, 1.6],
    [4, 78, 0.9],
    [5, 76, 0.8],
    [6, 74, 1.7],
  ],
  [
    [0, 71, 2.6],
    [3, 73, 0.8],
    [4, 74, 2.5],
  ],
  [
    [0.5, 71, 1],
    [1.5, 74, 1.3],
    [3, 79, 2.2],
    [6, 78, 0.8],
    [7, 76, 0.8],
  ],
  [
    [0, 73, 2],
    [2, 69, 1.5],
    [5, 71, 1],
    [6, 73, 1],
  ],
  [
    [0, 74, 1.4],
    [2, 78, 0.8],
    [3, 81, 1.6],
    [5, 78, 1],
    [6, 76, 1.8],
  ],
  [
    [0, 74, 2],
    [3, 71, 1],
    [4, 66, 1.7],
    [6, 69, 1],
  ],
  [
    [0, 67, 1.5],
    [2, 71, 1],
    [3, 74, 2],
    [6, 76, 1],
  ],
  [
    [0, 73, 2.6],
    [4, 69, 1],
    [5, 73, 1],
    [6, 76, 1],
  ],
  [
    [0, 79, 2],
    [3, 78, 1],
    [4, 74, 1.6],
    [6, 71, 1.5],
  ],
  [
    [0, 73, 1],
    [1, 76, 1],
    [2, 78, 2.5],
    [6, 73, 1],
  ],
  [
    [0, 71, 1.7],
    [2, 67, 1.6],
    [4, 71, 0.8],
    [5, 74, 1],
    [6, 76, 1.7],
  ],
  [
    [0, 81, 2.5],
    [3, 79, 0.7],
    [4, 76, 2.8],
  ],
  [
    [1, 69, 1],
    [2, 74, 1.6],
    [4, 78, 0.9],
    [5, 76, 0.8],
    [6, 74, 1.7],
  ],
  [
    [0, 79, 1.5],
    [2, 78, 1],
    [3, 74, 1.5],
    [5, 71, 1],
    [6, 74, 1.5],
  ],
  [
    [0, 76, 1.5],
    [2, 73, 1],
    [3, 69, 1.5],
    [5, 73, 1],
    [6, 76, 1.6],
  ],
  [
    [0, 74, 3.4],
    [4, 69, 0.8],
    [5, 73, 0.8],
    [6, 74, 1.3],
  ],
];
for (let bar = 0; bar < 16; bar++) {
  const t = bar * 2,
    c = chord[changes[bar]],
    full = bar >= 4;
  for (const [u, m, l] of lead[bar]) {
    whistle(t + u * 0.25, m, l * 0.25, 0.139);
    whistle(t + u * 0.25 + 0.365, m, l * 0.25, 0.023);
    if (full) pick(t + u * 0.25, m - 12, 0.17, l * 0.25, -0.18);
  }
  for (let j = 0; j < 8; j++) {
    const at = t + j * 0.25 + (j % 2 ? 0.012 : 0);
    if (j !== 1 && j !== 4) {
      const notes = j % 2 ? c.slice(3).reverse() : c.slice(1);
      notes.forEach((m, i) =>
        pick(
          at + i * 0.009,
          m,
          j % 2 ? 0.108 : 0.154,
          j === 2 ? 0.145 : 0.4,
          -0.36,
        ),
      );
    }
    if ([1, 4, 6].includes(j))
      c.slice(2).forEach((m, i) => pick(at + 0.012 * i, m, 0.083, 0.22, 0.47));
    noise(at, 0.085, j % 2 ? 0.046 : 0.025, 0.35);
    if (j === 2 || j === 6) {
      for (let r = 0; r < 4; r++)
        noise(
          at + 0.009 * r,
          r === 3 ? 0.2 : 0.042,
          0.104,
          r % 2 ? 0.24 : -0.24,
        );
      if (full)
        play(at, 0.19, 0.15, 0, (u) => Math.sin(1150 * u) * Math.exp(-u * 28));
    }
    if (j === 0 || j === 4 || (full && j === 3)) {
      play(
        at,
        0.29,
        full ? 0.37 : 0.19,
        0,
        (u) =>
          Math.sin(tau * (51 * u + 2.7 * (1 - Math.exp(-u * 36)))) *
          Math.exp(-u * 15),
      );
    }
    if ([0, 3, 4, 7].includes(j)) {
      const f = hz(
        j === 7
          ? chord[changes[(bar + 1) % 16]][0] - 1
          : c[0] + (j === 4 ? 7 : 0),
      );
      play(at, j % 2 ? 0.19 : 0.4, full ? 0.265 : 0.18, 0, (u) => {
        let z = tau * u * f;
        return (
          (Math.sin(z) + 0.27 * Math.sin(2 * z) + 0.14 * Math.sin(3 * z)) *
          Math.exp(-3 * u) *
          Math.min(1, 200 * u)
        );
      });
    }
  }
  if (bar % 4 === 3)
    for (let r = 0; r < 3; r++)
      play(
        t + 1.625 + r * 0.125,
        0.18,
        0.2,
        0.18 - r * 0.15,
        (u) => Math.sin((1160 - r * 200) * u) * Math.exp(-19 * u),
      );
}
const enc = new Mp3Encoder(2, sr, 160),
  out = [];
function channel(a, b) {
  return Int16Array.from(a, (x, i) =>
    Math.round(
      30000 *
        Math.tanh(
          1.7 *
            (x + 0.12 * b[(i + n - 1223) % n] + 0.08 * b[(i + n - 2903) % n]),
        ),
    ),
  );
}
const left = channel(L, R),
  right = channel(R, L);
for (let i = 0; i < n; i += 1152)
  out.push(
    Buffer.from(
      enc.encodeBuffer(left.subarray(i, i + 1152), right.subarray(i, i + 1152)),
    ),
  );
out.push(Buffer.from(enc.flush()));
writeFileSync("public/saturday-grill.mp3", Buffer.concat(out));
