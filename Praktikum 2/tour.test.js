"use strict";
const { test } = require("node:test");
const assert = require("node:assert/strict");
const { cariTur, periksaTur, koordinat } = require("./tour.js");

// Pembanding independen dari daftar tetangga yang dipakai algoritma.
// Selisih koordinat bilangan bulat harus 1 dan 2, sehingga kuadrat jaraknya 5.
function gerakKuda(a, b) {
  const dx = a % 8 - b % 8;
  const dy = Math.floor(a / 8) - Math.floor(b / 8);
  return dx * dx + dy * dy === 5;
}

for (const tertutup of [false, true]) {
  test(`Tur ${tertutup ? "tertutup" : "terbuka"} dari semua 64 petak awal`, () => {
    for (let awal = 0; awal < 64; awal++) {
      const rute = cariTur(awal, tertutup);
      assert.equal(rute[0], awal);
      assert.equal(rute.length, 64);
      assert.deepEqual([...rute].sort((a, b) => a - b), Array.from({length:64}, (_, i) => i));
      for (let k = 1; k < 64; k++) {
        assert.ok(gerakKuda(rute[k - 1], rute[k]), `Dari ${koordinat(awal)}, lompatan ${k}`);
      }
      assert.equal(gerakKuda(rute[63], awal), tertutup);
      assert.equal(periksaTur(rute, awal, !tertutup), false);
    }
  });
}

test("Koordinat sudut dan validasi petak awal", () => {
  assert.deepEqual([0, 7, 56, 63].map(koordinat), ["a8", "h8", "a1", "h1"]);
  for (const i of [-1, 64, 0.5, "0", NaN]) assert.throws(() => cariTur(i), RangeError);
});

test("Tolak rute terpotong, berulang, salah awal, atau dengan lompatan ilegal", () => {
  const r = cariTur(0, true);
  assert.equal(periksaTur(r.slice(1), 0, true), false);
  assert.equal(periksaTur(r, 1, true), false);
  assert.equal(periksaTur([...r.slice(0, 63), 0], 0, true), false);
  [r[1], r[2]] = [r[2], r[1]];
  assert.equal(periksaTur(r, 0, true), false);
});
