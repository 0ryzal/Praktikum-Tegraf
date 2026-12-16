# Praktikum 1 — Jejak LIS

Program ini menyelesaikan *Largest Monotonically Increasing Subsequence* (LIS). Tujuannya adalah memilih sebanyak mungkin angka dalam urutan naik. Posisi boleh dilompati, tetapi urutan asli harus dipertahankan.

## Cara menggunakan

1. Buka `index.html` di browser. Semua berkas harus berada di folder yang sama. Program berjalan tanpa internet atau server.
2. Ketik 1–1.000 angka, masing-masing maksimal 15 digit. Pisahkan dengan spasi, koma, atau titik koma. Gunakan titik untuk desimal, misalnya `-2.5, 0, 3`. Tombol **Gunakan contoh** dan **Acak** langsung menghitung deret baru.
3. Pilih **Naik ketat** (`<`, bawaan) atau **Boleh sama** (`≤`, tidak menurun). Tekan **Hitung** atau Enter.
4. Baca panjang, satu subsekuens terpanjang, dan posisi aslinya. Posisi dihitung dari 1. Jika ada beberapa jawaban, program mempertahankan yang ditemukan lebih dahulu.
5. Geser **Langkah** untuk melihat hasil dari k angka pertama. **Graf** menghubungkan angka terpilih. **Tabel** menampilkan panjang terbaik dan posisi pendahulu tiap angka. **Unduh hasil** menyimpan langkah aktif sebagai `hasil-lis.txt`.

## Contoh masukan dan keluaran

| Masukan | Aturan | Panjang | Subsekuens | Posisi |
| --- | --- | --- | --- | --- |
| 8, 2, 6, 3, 9, 5, 7, 12, 10, 14 | < | 6 | 2, 3, 5, 7, 12, 14 | 2, 4, 6, 7, 8, 10 |
| 2, 2, 5 | < | 2 | 2, 5 | 1, 3 |
| 2, 2, 5 | ≤ | 3 | 2, 2, 5 | 1, 2, 3 |

## Algoritma dan kaitan dengan teori graf

Setiap posisi adalah simpul. Ada sisi dari j ke i jika j < i dan nilai di j lebih kecil daripada nilai di i (atau sama saat diizinkan). Karena setiap sisi menuju posisi yang lebih besar, graf berarah ini tidak memiliki siklus (DAG). Setiap jalur mewakili subsekuens yang sah, dan setiap subsekuens yang sah membentuk jalur.

Program menghitung jalur terpanjang dalam jumlah simpul dengan pemrograman dinamis. Setiap simpul i dapat berdiri sendiri sehingga panjang awalnya 1. Untuk setiap pendahulu j yang sah, perbarui `panjang[i] = max(panjang[i], panjang[j] + 1)`. Saat panjang bertambah, simpan j. Semua pendahulu sudah selesai dihitung saat i diperiksa. Karena itu, nilai terbesar dari seluruh panjang memberikan solusi optimal.

Untuk demonstrasi, buka **Tabel** pada contoh pertama. Telusuri posisi 10 → 8 → 7 → 6 → 4 → 2, lalu balik urutannya untuk memperoleh jawaban. Program memeriksa pasangan posisi tanpa menyimpan semua sisi, sehingga memerlukan waktu O(n²) dan memori tambahan O(n).

## Pengujian

Jika Node.js 18 atau lebih baru tersedia, jalankan `node --test lis.test.js` dari folder ini. Tes memeriksa format masukan, kasus batas, rekonstruksi posisi, dan kecocokan hasil dengan pencarian menyeluruh untuk semua deret panjang 0–7 yang dibentuk dari −1, 0, dan 1.
