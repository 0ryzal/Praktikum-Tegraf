"use strict";
const el = id => document.getElementById(id);
const contoh = "8, 2, 6, 3, 9, 5, 7, 12, 10, 14";
let deret, hasil, urutanNilai, lebar, langkah, jalur;
let tabelAktif = false;

function hitung() {
  el("sample").hidden = el("numbers").value !== contoh;
  el("error").textContent = "";
  el("notice").textContent = "";
  try {
    deret = bacaDeret(el("numbers").value);
  } catch (error) {
    el("results").hidden = true;
    el("error").textContent = error.message;
    el("numbers").setAttribute("aria-invalid", "true");
    el("numbers").focus();
    return;
  }
  el("numbers").removeAttribute("aria-invalid");
  hasil = hitungLIS(deret, el("rule").value === "equal");
  const nilai = [...new Set(deret)].sort((a, b) => a - b);
  urutanNilai = new Map(nilai.map((v, i) => [v, i]));
  lebar = Math.max(44, ...nilai.map(v => String(v).length * 12 + 20));
  el("results").hidden = false;
  el("step").max = deret.length;
  el("step").disabled = deret.length === 1;
  el("diagram").scrollLeft = 0;
  tampilkan(deret.length);
}

function tampilkan(k) {
  langkah = k;
  jalur = hasil.jalur(k);
  const akhir = k === deret.length;
  const angka = jalur.map(i => deret[i]);
  el("count").textContent = jalur.length;
  el("total").textContent = `dari ${k} angka`;
  el("answerTitle").textContent = akhir ? "Subsekuens terpanjang" : "Subsekuens terpanjang sementara";
  // Hanya angka hasil validasi yang disisipkan ke markup.
  el("sequence").innerHTML = angka.join(' <span>→</span> ');
  el("positions").textContent = "Posisi " + jalur.map(i => i + 1).join(", ");
  el("step").value = k;
  el("stepText").textContent = `Langkah ${k} dari ${deret.length}`;
  el("prev").disabled = k === 1;
  el("forward").disabled = akhir;
  el("future").hidden = akhir;
  el("results").setAttribute("aria-label", akhir ? "Hasil akhir" : "Hasil sementara");
  const jawaban = el("answer");
  jawaban.tabIndex = jawaban.scrollHeight > jawaban.clientHeight ? 0 : -1;
  jawaban.scrollTop = 0;
  if (tabelAktif) gambarTabel();
  else gambarGraf();
}

function gambarGraf() {
  const area = el("diagram");
  el("swipe").hidden = (lebar + 32) * deret.length <= area.clientWidth;
  const jarak = Math.max(lebar + 32, area.clientWidth / deret.length);
  const terpilih = new Set(jalur);
  // Peringkat menjaga urutan vertikal meski selisih nilai sangat besar.
  const titik = deret.map((v, i) => ({
    x: (i + 0.5) * jarak,
    y: urutanNilai.size === 1 ? 110 : 185 - 150 * urutanNilai.get(v) / (urutanNilai.size - 1)
  }));
  const garis = jalur.map(i => titik[i].x + "," + titik[i].y).join(" ");
  const simpul = titik.map(({x, y}, i) => {
    const status = terpilih.has(i) ? "selected" : i >= langkah ? "pending" : "";
    return `<g>
      <rect class="node ${status}" x="${x - lebar / 2}" y="${y - 22}" width="${lebar}" height="44" rx="22"/>
      <text x="${x}" y="${y}" dy=".35em">${deret[i]}</text>
      <text class="pos" x="${x}" y="238">#${i + 1}</text>
    </g>`;
  }).join("");
  const panduan = titik.map(({x,y}) => `<line x1="${x}" x2="${x}" y1="${y}" y2="218"/>`).join("");
  area.innerHTML = `<svg style="min-width:${jarak * deret.length}px" role="img" aria-label="Deret ${deret.join(", ")}. ${el("positions").textContent} terpilih.">
    ${panduan}<polyline points="${garis}"/>${simpul}</svg>`;
}

function gambarTabel() {
  const terpilih = new Set(jalur);
  el("rows").innerHTML = deret.slice(0, langkah).map((nilai, i) => {
    const sebelum = hasil.pendahulu[i];
    return `<tr class="${terpilih.has(i) ? "selected" : ""}">
      <td>${i + 1}</td><td>${nilai}</td><td>${hasil.panjang[i]}</td>
      <td>${sebelum === -1 ? "—" : sebelum + 1}</td></tr>`;
  }).join("");
}

function ubahLangkah(k) {
  tampilkan(k);
  if (tabelAktif) {
    const area = el("rows").closest(".scroll");
    area.scrollTop = area.scrollHeight;
  } else {
    const area = el("diagram");
    const x = (k - 0.5) * area.scrollWidth / deret.length;
    area.scrollLeft = x - area.clientWidth / 2;
  }
}

function pilihTampilan(tabel) {
  tabelAktif = tabel;
  el("chart").setAttribute("aria-pressed", !tabel);
  el("table").setAttribute("aria-pressed", tabel);
  el("graphView").hidden = tabel;
  el("tableView").hidden = !tabel;
  if (tabel) gambarTabel();
  else gambarGraf();
}

function unduh() {
  const isi = [
    "Praktikum 1 — Jejak LIS",
    "Aturan: " + el("rule").selectedOptions[0].textContent,
    el("stepText").textContent,
    "Deret yang diproses: " + deret.slice(0, langkah).join(", "),
    "Panjang: " + jalur.length,
    "Subsekuens: " + jalur.map(i => deret[i]).join(", "),
    "Posisi (mulai dari 1): " + jalur.map(i => i + 1).join(", ")
  ];
  const tautan = document.createElement("a");
  tautan.href = URL.createObjectURL(new Blob([isi.join("\n")], {type: "text/plain;charset=utf-8"}));
  tautan.download = "hasil-lis.txt";
  tautan.click();
  setTimeout(() => URL.revokeObjectURL(tautan.href), 1000);
}

el("form").onsubmit = e => { e.preventDefault(); hitung(); };
el("numbers").oninput = () => {
  el("results").hidden = true;
  el("numbers").removeAttribute("aria-invalid");
  el("sample").hidden = el("numbers").value !== contoh;
  el("error").textContent = "";
  el("notice").textContent = "Tekan Hitung untuk melihat hasil deret baru.";
};
el("rule").onchange = hitung;
el("example").onclick = () => { el("numbers").value = contoh; hitung(); };
el("random").onclick = () => {
  el("numbers").value = Array.from({length: 10}, () => Math.floor(Math.random() * 30)).join(", ");
  hitung();
};
el("prev").onclick = () => ubahLangkah(langkah - 1);
el("forward").onclick = () => ubahLangkah(langkah + 1);
el("step").oninput = e => ubahLangkah(Number(e.target.value));
el("chart").onclick = () => pilihTampilan(false);
el("table").onclick = () => pilihTampilan(true);
el("help").onclick = () => el("guide").showModal();
el("save").onclick = unduh;
new ResizeObserver(() => {
  if (!el("results").hidden && !tabelAktif) gambarGraf();
}).observe(el("diagram"));

el("numbers").value = contoh;
hitung();
