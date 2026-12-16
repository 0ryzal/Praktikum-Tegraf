# Praktikum 2 — Knight’s Tour

Temukan satu rute kuda yang mengunjungi setiap petak papan catur 8 × 8 tepat satu kali. Buka `index.html` langsung di browser. Simpan `index.html`, `style.css`, `tour.js`, dan `app.js` dalam folder yang sama. Program berjalan tanpa server atau koneksi internet.

## Cara menggunakan

1. Pilih petak awal dengan mengeklik papan, memilih koordinat di menu **Petak awal**, atau menekan **Acak**. Papan memakai koordinat catur dengan a8 di kiri atas dan h1 di kanan bawah.
2. Pilih **Open tour** atau **Closed tour**. Program langsung menampilkan rute lengkap. Titik jingga menandai awal dan penanda biru tua menunjukkan posisi kuda.
3. Tekan **Putar** untuk mengikuti perjalanan. Gunakan **Jeda**, tombol panah, penggeser kunjungan, atau pilihan kecepatan untuk memeriksa setiap lompatan.
4. Aktifkan **Nomor urut** untuk membaca nomor kunjungan di papan. Buka **Urutan 64 petak** untuk melompat ke kunjungan tertentu.
5. Tekan **Unduh rute** untuk menyimpan seluruh urutan koordinat dan matriks nomor kunjungan sebagai berkas teks.

## Contoh masukan dan keluaran

| Petak awal | Jenis tur | Awal rute | Petak ke-64 | Bisa langsung kembali ke awal? |
| --- | --- | --- | --- | --- |
| a8 | Open tour | a8 → b6 → c8 → a7 → … | g3 | Tidak |
| a8 | Closed tour | a8 → b6 → c8 → a7 → … | c7 | Ya, c7 → a8 |

Setiap hasil memiliki 64 petak berbeda dan 63 lompatan antarpetak. Pada tur tertutup, garis putus-putus menunjukkan lompatan tambahan yang dapat menutup siklus. Petak awal tidak dihitung dua kali. Agar kedua mode mudah dibedakan, tur terbuka selalu memilih akhir yang tidak bertetangga dengan awal.

## Algoritma

Setiap petak adalah simpul graf. Dua simpul bertetangga jika selisih koordinatnya adalah 1 dan 2 atau sebaliknya. Tur terbuka membentuk lintasan Hamilton. Tur tertutup dapat dilengkapi menjadi siklus Hamilton.

Fungsi `cariTur` di `tour.js` memakai pencarian mendalam dengan aturan Warnsdorff. Program mendahulukan petak yang memiliki paling sedikit pilihan lanjutan. Jika buntu, program membatalkan langkah terakhir dan mencoba alternatif (*backtracking*). Untuk tur tertutup, setidaknya satu tetangga awal harus tersisa sampai kunjungan terakhir.

## Pengujian

Dengan Node.js 18 atau lebih baru, jalankan `node --test tour.test.js` dari folder ini. Tes memeriksa kedua jenis tur dari 64 posisi awal, keunikan semua petak, legalitas setiap lompatan, serta hubungan petak terakhir dengan petak awal.
