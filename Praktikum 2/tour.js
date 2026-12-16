"use strict";

// Indeks 0 = a8, 7 = h8, 56 = a1, 63 = h1.
const koordinat = i => "abcdefgh"[i % 8] + (8 - Math.floor(i / 8));
const tetangga = Array.from({ length: 64 }, (_, i) => {
  const langkah = [[1,2], [2,1], [2,-1], [1,-2], [-1,-2], [-2,-1], [-2,1], [-1,2]];
  const tujuan = [];
  for (const [dx, dy] of langkah) {
    const x = i % 8 + dx;
    const y = Math.floor(i / 8) + dy;
    if (x >= 0 && x < 8 && y >= 0 && y < 8) tujuan.push(y * 8 + x);
  }
  return tujuan;
});

function periksaTur(rute, awal, tertutup) {
  if (rute.length !== 64 || rute[0] !== awal || new Set(rute).size !== 64) return false;
  if (!rute.every(i => Number.isInteger(i) && i >= 0 && i < 64)) return false;
  for (let i = 1; i < 64; i++) {
    if (!tetangga[rute[i - 1]].includes(rute[i])) return false;
  }
  return tetangga[awal].includes(rute[63]) === tertutup;
}

function cariTur(awal, tertutup = false) {
  if (!Number.isInteger(awal) || awal < 0 || awal >= 64) {
    throw new RangeError("Petak awal harus berupa indeks 0 hingga 63.");
  }
  const rute = [awal];
  const dikunjungi = new Set(rute);
  const bebas = i => !dikunjungi.has(i);
  const derajat = i => tetangga[i].filter(bebas).length;

  function lanjut(i) {
    if (rute.length === 64) return tetangga[awal].includes(i) === tertutup;
    // Sisakan setidaknya satu petak yang bisa menjadi akhir tur tertutup.
    if (tertutup && !tetangga[awal].some(bebas)) return false;

    // Aturan Warnsdorff: coba petak dengan pilihan lanjutan tersedikit dahulu.
    const pilihan = tetangga[i].filter(bebas).sort((a, b) => derajat(a) - derajat(b));
    for (const j of pilihan) {
      dikunjungi.add(j);
      rute.push(j);
      if (lanjut(j)) return true;
      // Jalan buntu: batalkan langkah ini lalu coba cabang berikutnya.
      rute.pop();
      dikunjungi.delete(j);
    }
    return false;
  }

  if (!lanjut(awal) || !periksaTur(rute, awal, tertutup)) {
    throw new Error("Tidak ditemukan rute yang valid.");
  }
  return rute;
}

if (typeof module !== "undefined") module.exports = { cariTur, periksaTur, koordinat };
