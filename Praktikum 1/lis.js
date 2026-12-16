"use strict";

// Koma memisahkan elemen. Gunakan titik untuk pecahan.
function bacaDeret(teks) {
  const isi = teks.trim();
  if (!isi) throw new Error("Masukkan setidaknya satu angka.");
  const bagian = isi.split(/\s*[,;]\s*|\s+/);
  if (bagian.length > 1000) throw new Error("Masukkan paling banyak 1.000 angka.");
  return bagian.map((token, i) => {
    if (!/^[+-]?(?:\d+(?:\.\d+)?|\.\d+)$/.test(token)) {
      throw new Error(`Periksa angka ke-${i + 1}. Gunakan titik untuk desimal dan jangan sisakan elemen kosong.`);
    }
    // Batasi presisi agar nilai yang berbeda tidak dibulatkan menjadi sama.
    if (token.replace(/\D/g, "").length > 15) {
      throw new Error(`Angka ke-${i + 1} melebihi batas 15 digit.`);
    }
    return Number(token);
  });
}

// Setiap posisi adalah simpul. Sisi j -> i hanya mungkin bila j < i,
// sehingga urutan masukan sudah merupakan urutan topologis graf.
function hitungLIS(angka, bolehSama = false) {
  const panjang = Array(angka.length).fill(1);
  const pendahulu = Array(angka.length).fill(-1);
  const akhirTerbaik = [];

  for (let i = 0; i < angka.length; i++) {
    for (let j = 0; j < i; j++) {
      const cocok = bolehSama ? angka[j] <= angka[i] : angka[j] < angka[i];
      if (cocok && panjang[j] + 1 > panjang[i]) {
        panjang[i] = panjang[j] + 1;
        pendahulu[i] = j;
      }
    }
    // Jika seri, pertahankan solusi yang ditemukan lebih dahulu.
    const sebelumnya = akhirTerbaik[i - 1];
    akhirTerbaik[i] = i === 0 || panjang[i] > panjang[sebelumnya] ? i : sebelumnya;
  }

  function jalur(jumlah = angka.length) {
    if (jumlah === 0) return [];
    const indeks = [];
    for (let i = akhirTerbaik[jumlah - 1]; i !== -1; i = pendahulu[i]) {
      indeks.push(i);
    }
    return indeks.reverse();
  }

  return { panjang, pendahulu, jalur };
}

if (typeof module !== "undefined") module.exports = { bacaDeret, hitungLIS };
