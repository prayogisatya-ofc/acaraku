# Berkontribusi ke Acaraku

Terima kasih sudah mau membantu. Laporan bug, ide, perbaikan dokumentasi, dan kode semuanya diterima. Issue dan pull request boleh ditulis dalam bahasa Indonesia atau Inggris.

## Melaporkan bug atau mengusulkan fitur

Buka [issue baru](https://github.com/prayogisatya-ofc/acaraku/issues/new/choose) dan isi formulirnya. Untuk celah keamanan, ikuti [SECURITY.md](SECURITY.md), jangan lewat issue publik.

## Mengirim kode

1. Untuk perubahan besar, buka issue dulu supaya arahnya bisa dibahas sebelum Anda mulai.
2. Fork repo ini, lalu buat branch dari `main`.
3. Siapkan proyek sesuai bagian [Pengembangan](README.md#pengembangan) di README.
4. Buat perubahan. Satu pull request untuk satu hal.
5. Pastikan `npm run build` berhasil, lalu coba perubahannya di aplikasi, termasuk di jendela Output.
6. Buka pull request dan jelaskan apa yang berubah serta cara mencobanya. Sertakan screenshot kalau tampilannya berubah.

Repo ini belum punya tes otomatis. CI hanya memastikan aplikasi bisa di-build di Windows dan Linux.

## Susunan kode

| Lokasi | Isi |
| --- | --- |
| `src/` | Antarmuka (Vue) dan logika tayangan |
| `src-tauri/` | Aplikasi desktop (Tauri, Rust) |
| `docs/` | Landing page |
| `licenses/` | Lisensi font dan library yang disertakan |

## Menambah dependensi atau aset

- Setelah dependensi berubah, jalankan `npm run licenses` dan commit hasilnya. Library npm baru yang ikut di hasil build perlu ditambahkan ke daftar `NPM` di `scripts/licenses.mjs`. Kalau skrip melaporkan paket tanpa teks lisensi, tambahkan teks dari sumber aslinya ke `scripts/license-texts`.
- Acaraku harus tetap berjalan tanpa internet, jadi jangan memuat font, skrip, atau media dari CDN.
- Font, gambar, dan musik harus boleh disebarluaskan. Cantumkan sumber dan lisensinya di pull request.

## Lisensi kontribusi

Dengan mengirim kontribusi, Anda setuju kontribusi itu dirilis dengan [lisensi MIT](LICENSE).
