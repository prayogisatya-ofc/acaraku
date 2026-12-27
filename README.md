<img src="src-tauri/icons/128x128.png" width="72" alt="" />

# Acaraku

Kendali layar acara, dari pembukaan sampai penutup. Operator menyiapkan tampilan berikutnya di **Preview**, lalu menayangkannya ke proyektor atau LED dengan satu tombol **TAKE**.

![Tampilan Acaraku](docs/screenshot.png)

## Fitur

- Rundown berisi speaker, title, media (gambar atau video), dan countdown, lengkap dengan drag and drop serta import dari Excel
- Output size bebas: 16:9, 4:3, LED wall, square, portrait, atau ukuran sendiri
- Transition fade, slide, wipe, cut, dan logo stinger
- Font, ukuran, dan warna per teks, termasuk upload font sendiri
- Entrance music dan exit music, running text, logo, dan blackout
- Semua kontrol utama punya hotkey, termasuk tombol clicker presentasi
- Berjalan tanpa internet, dan satu acara disimpan dalam satu file `.acara`

## Unduh

Ambil installer terbaru di halaman **Releases**.

| Sistem | File |
| --- | --- |
| Windows 10/11 | `Acaraku_x.y.z_x64-setup.exe` |
| Ubuntu, Zorin, Mint, Debian | `Acaraku_x.y.z_amd64.deb` |

## Hotkey

| Tombol | Fungsi |
| --- | --- |
| `Space` | TAKE cue di Preview ke Program |
| `↑` `↓` | Pilih cue di Rundown |
| `PgDn` `PgUp` | Langsung TAKE cue berikutnya atau sebelumnya |
| `B` | Blackout |
| `1` `2` `0` | Entrance music, exit music, stop audio |

## Pengembangan

Perlu [Node.js](https://nodejs.org) dan, untuk aplikasi desktop, [Rust beserta prasyarat Tauri](https://v2.tauri.app/start/prerequisites/).

```sh
npm install
npm run dev         # versi browser di http://localhost:5173
npm run app         # aplikasi desktop
npm run build       # dist/index.html, satu file yang bisa dibuka langsung di Chrome
npm run app:build -- --bundles deb    # installer Linux
npm run app:build -- --bundles nsis   # installer Windows (jalankan di Windows)
```

## Membuat rilis

```sh
npm version patch   # atau minor / major: menaikkan versi, commit, dan membuat tag
git push --follow-tags
```

GitHub Actions membangun installer Windows dan Linux, lalu membuat **draft** di halaman Releases. Periksa installernya, lalu klik **Publish release**.

## Lisensi

Kode Acaraku berlisensi [MIT](LICENSE). Yang tidak termasuk lisensi MIT:

- **Nama dan logo Acaraku.**
- **Musik bawaan** di `src/assets/music`, dibuat dengan [ElevenLabs Music](https://elevenlabs.io/music) dan tunduk pada ketentuan ElevenLabs. Kalau Anda membuat turunan, ganti dengan musik Anda sendiri.
- **Font bawaan:** Archivo, Montserrat, Oswald, Playfair Display, dan Great Vibes ([SIL OFL 1.1](licenses/fonts-OFL.txt)), serta Roboto Slab ([Apache 2.0](licenses/roboto-slab-Apache-2.0.txt)).
- **Foto dalam screenshot:** [Wayang Pandawa](https://commons.wikimedia.org/wiki/File:Wayang_Pandawa.jpg) oleh Gunawan Kartapranata dan [gong gamelan degung](https://commons.wikimedia.org/wiki/File:Closeup_of_a_gong_from_gamelan_degung.jpg) oleh Feureau, keduanya CC BY-SA 3.0.

Dibuat dengan [Vue](https://vuejs.org), [Tailwind CSS](https://tailwindcss.com), [Tauri](https://tauri.app), dan [Tabler Icons](https://tabler.io/icons).
