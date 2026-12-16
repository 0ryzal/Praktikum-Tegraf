"use strict";
const { test } = require("node:test");
const assert = require("node:assert/strict");
const { bacaDeret, hitungLIS } = require("./lis.js");

test("Membaca pemisah, tanda, dan pecahan", () => {
  assert.deepEqual(bacaDeret(" -4, 2.5; +3\n0\t.5 "), [-4, 2.5, 3, 0, 0.5]);
  for (const salah of ["", "1, ,2", ",3", "2;", "5x", "Infinity", "1234567890123456", "1 ".repeat(1001)]) {
    assert.throws(() => bacaDeret(salah));
  }
});

test("Posisi contoh, seri, duplikat, dan batas ukuran", () => {
  assert.deepEqual(hitungLIS([8, 2, 6, 3, 9, 5, 7, 12, 10, 14]).jalur(), [1, 3, 5, 6, 7, 9]);
  assert.deepEqual(hitungLIS([3, 2, 1]).jalur(), [0]);
  assert.deepEqual(hitungLIS([2, 2, 2]).jalur(), [0]);
  assert.deepEqual(hitungLIS([2, 2, 2], true).jalur(), [0, 1, 2]);
  assert.deepEqual(hitungLIS([-2.1, -3, 0, 4]).jalur(), [0, 2, 3]);
  assert.equal(hitungLIS(Array.from({length: 1000}, (_, i) => i)).jalur().length, 1000);
});

// Pembanding independen: coba setiap pilihan ambil/lewati.
function maksimum(a, sama, i = 0, lalu = -Infinity) {
  if (i === a.length) return 0;
  const lewati = maksimum(a, sama, i + 1, lalu);
  if (a[i] < lalu || (!sama && a[i] === lalu)) return lewati;
  return Math.max(lewati, 1 + maksimum(a, sama, i + 1, a[i]));
}

test("Semua deret panjang 0–7 dari {-1, 0, 1}, kedua aturan dan setiap langkah", () => {
  for (let n = 0; n <= 7; n++) {
    for (let kode = 0; kode < 3 ** n; kode++) {
      const a = Array.from({ length: n }, (_, i) => Math.floor(kode / 3 ** i) % 3 - 1);
      for (const sama of [false, true]) {
        const hasil = hitungLIS(a, sama);
        for (let k = 0; k <= n; k++) {
          const jalur = hasil.jalur(k);
          assert.equal(jalur.length, maksimum(a.slice(0, k), sama));
          jalur.forEach((i, urut) => {
            assert.ok(i >= 0 && i < k);
            if (urut === 0) return;
            const j = jalur[urut - 1];
            assert.ok(j < i && (sama ? a[j] <= a[i] : a[j] < a[i]));
          });
        }
      }
    }
  }
});
