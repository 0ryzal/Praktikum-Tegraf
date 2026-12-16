"use strict";

const el = id => document.getElementById(id);
let rute = [];
let tertutup = false;
let kunjungan = 64;
let timer = null;

function buatPapan() {
  for (let k = 0; k < 8; k++) {
    el("ranks").append(Object.assign(document.createElement("span"), {textContent: 8 - k}));
    el("files").append(Object.assign(document.createElement("span"), {textContent: "abcdefgh"[k]}));
  }
  for (let i = 0; i < 64; i++) {
    const petak = document.createElement("button");
    if ((Math.floor(i / 8) + i) % 2) petak.className = "dark";
    petak.title = koordinat(i);
    petak.onclick = () => pilihAwal(i);
    petak.onkeydown = e => {
      const perubahan = {ArrowLeft: -1, ArrowRight: 1, ArrowUp: -8, ArrowDown: 8};
      const delta = perubahan[e.key];
      if (!delta) return;
      e.preventDefault();
      const j = i + delta;
      if (j < 0 || j > 63 || Math.abs(i % 8 - j % 8) > 1) return;
      el("squares").children[j].focus();
    };
    el("squares").append(petak);
    el("start").add(new Option(koordinat(i), i));
  }
}

function pilihAwal(awal) {
  jeda();
  el("start").value = awal;
  tertutup = document.querySelector('input[name="mode"]:checked').value === "closed";
  rute = cariTur(awal, tertutup);
  el("description").textContent = tertutup
    ? "Dari petak terakhir, kuda bisa kembali ke awal dalam satu lompatan."
    : "Dari petak terakhir, kuda tidak bisa langsung kembali ke awal.";
  el("valid").innerHTML = '<svg aria-hidden="true"><use href="#check"/></svg>Rute valid';
  el("endpoints").textContent = koordinat(awal) + " → " + koordinat(rute[63]);
  el("list").replaceChildren();
  rute.forEach((petak, indeks) => {
    const tombol = el("squares").children[petak];
    tombol.tabIndex = petak === awal ? 0 : -1;
    tombol.setAttribute("aria-pressed", petak === awal);
    tombol.setAttribute("aria-label", `${koordinat(petak)}, kunjungan ${indeks + 1}`);
    const item = document.createElement("button");
    item.innerHTML = `<small>${indeks + 1}.</small> ${koordinat(petak)}`;
    item.onclick = () => lompat(indeks + 1);
    el("list").append(item);
  });
  tampilkan(64);
}

// Semua titik berada di pusat petak pada bidang SVG 800 × 800.
const x = i => 50 + (i % 8) * 100;
const y = i => 50 + Math.floor(i / 8) * 100;
const titik = i => x(i) + "," + y(i);

function gambar() {
  const jejak = rute.slice(0, kunjungan);
  const kini = jejak.at(-1);
  const angka = el("numbers").checked;
  const penutup = tertutup && kunjungan === 64 && el("lines").checked;
  el("closure").hidden = !penutup;
  const bentuk = [];
  if (el("lines").checked) {
    bentuk.push(`<polyline class="track" points="${jejak.map(titik).join(" ")}"/>`);
    if (penutup) bentuk.push(`<polyline class="closing" points="${titik(kini)} ${titik(rute[0])}"/>`);
  }
  jejak.forEach((i, k) => {
    const kelas = i === kini ? "horse" : k === 0 ? "dot origin" : "dot";
    const radius = angka ? 25 : i === kini ? 35 : k === 0 ? 17 : 8;
    bentuk.push(`<circle class="${kelas}" cx="${x(i)}" cy="${y(i)}" r="${radius}"/>`);
    if (angka) bentuk.push(`<text x="${x(i)}" y="${y(i)}" dy=".35em">${k + 1}</text>`);
  });
  if (!angka) {
    bentuk.push(`<use href="#knight" width="49" height="49" x="${x(kini) - 24}" y="${y(kini) - 24}"/>`);
  }
  el("route").innerHTML = bentuk.join("");
}

function tampilkan(n) {
  kunjungan = n;
  const kini = koordinat(rute[n - 1]);
  const awal = koordinat(rute[0]);
  el("count").textContent = n + " / 64";
  el("move").textContent = n === 1 ? kini : koordinat(rute[n - 2]) + " → " + kini;
  el("step").value = n;
  el("step").setAttribute("aria-valuetext", `${n} dari 64, petak ${kini}`);
  el("reset").disabled = el("prev").disabled = n === 1;
  el("forward").disabled = n === 64;
  el("list").querySelector("[aria-current]")?.removeAttribute("aria-current");
  el("list").children[n - 1].setAttribute("aria-current", "true");
  el("status").textContent = n === 64
    ? `63 lompatan dari ${awal} ke ${kini}. ` + (tertutup ? `Kuda bisa kembali ke ${awal}.` : "Semua petak telah dikunjungi.")
    : `Posisi kuda di ${kini}. Berikutnya ke ${koordinat(rute[n])}.`;
  gambar();
}

function jeda() {
  clearTimeout(timer);
  timer = null;
  el("play").innerHTML = '<svg><use href="#play-icon"/></svg><span>Putar</span>';
}

function lompat(n) {
  jeda();
  tampilkan(n);
}

function putar() {
  timer = setTimeout(() => {
    tampilkan(kunjungan + 1);
    if (kunjungan === 64) jeda();
    else putar();
  }, 500 / Number(el("speed").value));
}

function unduh() {
  const matriks = Array(64);
  rute.forEach((petak, i) => { matriks[petak] = String(i + 1).padStart(2); });
  const isi = [
    "Knight’s Tour — " + (tertutup ? "Closed tour" : "Open tour"),
    "Awal: " + koordinat(rute[0]), "Akhir: " + koordinat(rute[63]),
    "64 petak berbeda, 63 lompatan", "",
    rute.map(koordinat).join(" → "),
    tertutup ? `Lompatan penutup: ${koordinat(rute[63])} → ${koordinat(rute[0])}` : "Tidak ada lompatan penutup.",
    "", "Matriks kunjungan", "    a  b  c  d  e  f  g  h"
  ];
  for (let baris = 0; baris < 8; baris++) {
    isi.push((8 - baris) + "  " + matriks.slice(8 * baris, 8 * baris + 8).join(" "));
  }
  const tautan = document.createElement("a");
  tautan.href = URL.createObjectURL(new Blob([isi.join("\n")], {type:"text/plain;charset=utf-8"}));
  tautan.download = `tur-${tertutup ? "tertutup" : "terbuka"}-${koordinat(rute[0])}.txt`;
  tautan.click();
  setTimeout(() => URL.revokeObjectURL(tautan.href), 1000);
}

buatPapan();
el("start").onchange = e => pilihAwal(Number(e.target.value));
el("random").onclick = () => pilihAwal((rute[0] + 1 + Math.floor(Math.random() * 63)) % 64);
document.querySelectorAll('input[name="mode"]').forEach(input => {
  input.onchange = () => pilihAwal(rute[0]);
});
el("lines").onchange = el("numbers").onchange = gambar;
el("step").oninput = e => lompat(Number(e.target.value));
el("reset").onclick = () => lompat(1);
el("prev").onclick = () => lompat(kunjungan - 1);
el("forward").onclick = () => lompat(kunjungan + 1);
el("play").onclick = () => {
  if (timer !== null) return jeda();
  if (kunjungan === 64) tampilkan(1);
  el("play").innerHTML = '<svg><use href="#pause"/></svg><span>Jeda</span>';
  putar();
};
el("download").onclick = unduh;
el("help").onclick = () => { jeda(); el("guide").showModal(); };
pilihAwal(0);
