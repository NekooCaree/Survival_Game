# Ekspedisi Rimba: Survival IPA

Game edukasi IPA SMP berbahasa Indonesia, dibuat dengan React, TypeScript, Tailwind CSS, dan Vite. Seluruh aset visual dan font disajikan secara lokal.

## Menjalankan

```sh
npm install
npm run dev
```

Buka alamat yang dicetak Vite, biasanya http://localhost:5173. Untuk HP di jaringan Wi-Fi yang sama, gunakan alamat Network yang dicetak Vite dan putar layar ke landscape. Area game mempertahankan rasio 16:9. Portrait menampilkan petunjuk rotasi interaktif.

```sh
npx tsc --noEmit
npm test
npm run build
npm run preview
```

Hasil produksi berada di `dist/`. Proyek ini tidak membutuhkan backend atau layanan eksternal. Lockfile disertakan; gunakan `npm ci` untuk memasang versi dependency yang sama.

## Cara bermain

1. Isi username 2–20 karakter dan pilih kelas 7, 8, atau 9. Username baru langsung terdaftar; nama lama (tidak membedakan huruf besar/kecil) masuk ke profil yang sama.
2. Di setiap pos, ketuk objek pengamatan atau Cari Perbekalan. Tiga soal tersedia per pos sebelum puncak; setiap soal dapat dijawab sekali per ekspedisi.
3. Jawaban benar: +100 poin dan satu item. Jawaban salah: −10 stamina. Baca pembahasan lalu lanjutkan.
4. Buka Tas Survival untuk memakai ransum atau P3K. Item konsumsi berkurang satu; perlengkapan tetap tersedia setelah menghadapi event. Item konsumsi tidak dapat dihabiskan jika seluruh status yang dipulihkannya sudah penuh.
5. Berpindah pos memberi +50 poin, mengurangi 18 stamina dan 5 kehangatan, lalu memunculkan kejadian acak dari daftar pos tujuan. Soal di pos lama tidak dapat dikunjungi ulang.
6. Lewati kejadian dengan item solusi, atau terima penalti jika tidak memilikinya. Di kawah, solusi selalu mencakup menjauh menuju udara bersih.
7. Salah satu status mencapai 0%: game over. Mencapai puncak setelah menyelesaikan event terakhir: victory, dengan bonus sebesar jumlah sisa HP + stamina + suhu. Main Lagi memulai ekspedisi bersih.

Suhu ditampilkan sebagai indikator kehangatan 0–100% dalam permainan, bukan angka suhu tubuh medis. Ransum memberi +40 stamina, +10 HP, +5 kehangatan; P3K memberi +35 HP. Semua status selalu dibatasi 0–100.

## Akun dan penyimpanan

- `edugame_students`: daftar profil, skor terbaik, jumlah ekspedisi selesai, jumlah kemenangan, dan 20 riwayat terakhir.
- `edugame_current_student`: username yang terakhir digunakan.
- `edugame_muted`: preferensi suara.

Papan peringkat dapat difilter per kelas dan hanya menampilkan siswa yang menyelesaikan permainan di browser/perangkat ini. Game over juga dicatat. Hasil disimpan sekali berdasarkan ID ekspedisi. Akun ini tidak memakai password dan bukan sistem autentikasi server; gunakan username unik. Akun/skor bertahan setelah reload, tetapi perjalanan yang sedang berlangsung dimulai ulang. Data rusak ditangani dengan aman; bila storage diblokir, permainan tetap berjalan dengan data sesi.

## Aset dan audio

Lihat `ASSET_AUDIT.md` untuk inventaris awal beserta ejaan dan ekstensi asli. `scripts/audit-assets.mjs` memindai aset sebelum dev/build; hasilnya ada di `src/data/assets.json`.

Audio asli belum disediakan. Hook audio telah mendukung dua BGM dan sembilan SFX sesuai spesifikasi, membuka pemutaran pada interaksi pertama, volume BGM 0,25, loop, pergantian musik saat bahaya, serta mute. Tanpa berkas audio, permainan berjalan senyap tanpa request berkas yang tidak ada. Tambahkan MP3 dengan nama di `ASSET_AUDIT.md`, lalu jalankan ulang dev/build. Penolakan autoplay atau kegagalan pemuatan ditangani tanpa membuat aplikasi crash.

Background gagal dimuat → gradien alam. Karakter gagal dimuat → ilustrasi ikon. Gambar item gagal dimuat → ikon Lucide. Nama `bg_tittle.webp` dan nama karakter yang mengandung spasi dipertahankan sesuai disk.

Karakter gameplay memakai empat PNG transparan dengan tubuh utuh dari kepala sampai sepatu. Setelah tombol Lanjutkan menutup pembahasan, karakter merayakan jawaban benar atau memberi reaksi mencoba lagi untuk jawaban salah. Reaksi tetap dimulai meski pembahasan dibaca lama, lalu kembali ke kondisi normal/lelah/dingin setelah 4,5 detik. Lihat `docs/CHARACTER_ASSETS.md` untuk berkas dan prompt image_gen. Pemeriksaan khusus: `python scripts/check_character.py` (memerlukan Pillow selain Playwright).

## Struktur kode

| Lokasi | Fungsi |
| --- | --- |
| `src/data/` | 12 soal, 6 item, 5 event, 5 pos, manifest aset |
| `src/lib/gameEngine.ts` | Reducer murni, clamp, aturan hadiah, penalti, perpindahan, dan akhir permainan |
| `src/hooks/useGameState.ts` | Pengelolaan ekspedisi, pemilihan event, ekspresi karakter |
| `src/hooks/useAuth.ts` | Validasi akun, pemulihan storage, pencatatan hasil |
| `src/hooks/useAudio.ts` | BGM/SFX dan preferensi suara |
| `src/components/game/` | Scene, HUD, rute, tas, tombol aksi |
| `src/components/game/ExplorerCharacter.tsx` | Karakter utuh transparan, empat ekspresi, dan animasi reaksi |
| `src/components/modals/` | Kuis, kejadian alam, panduan, papan peringkat |
| `src/components/screens/` | Layar awal, victory, game over |
| `src/components/ui/` | Gambar fallback, ikon item, modal dengan focus trap |

Modal permainan memakai satu discriminated union; input reducer memeriksa fase aktif dan modal agar klik ganda tidak menggandakan hadiah, konsumsi, atau bonus. Kuis menampilkan empat pilihan, lalu menampilkan jawaban yang dipilih dan jawaban benar bersama pembahasan. Transisi dan efek cuaca menghormati preferensi reduced motion.

## Pengujian browser

Jalankan dev server terlebih dahulu. Pengujian memakai Python Playwright + Chromium headless:

```sh
python -m pip install playwright
python -m playwright install chromium
python scripts/test_browser.py
```

Skenario mencakup kemenangan dengan 12 jawaban benar, kekalahan dengan jawaban salah, hadiah dan pemakaian item, akun baru/lama, username tanpa pembedaan kapital, login ulang, penyimpanan skor, filter/ranking kelas, replay, mute, focus trap, portrait, dan fallback gambar/storage. Pemeriksaan layout kuis dilakukan pada HP 667×375; screenshot desktop dan mobile disimpan di `test-results/` (diabaikan Git). Pengujian unit memeriksa 19 kasus termasuk relasi JSON, batas status, duplikasi aksi, dan penalti.

## Ketepatan materi keselamatan

Materi menegaskan bahwa masker kain maupun N95 tidak menyaring gas SO₂; pemain menjauhi kawah. Masker hanya dikaitkan dengan sebagian debu. Reflektor senter mengarahkan cahaya, sementara kabut tetap menghamburkannya. Tumbuhan liar tidak boleh dinilai aman hanya berdasarkan warna atau karena dimakan hewan.

Rujukan untuk penjelasan tersebut:

- [Hawaiʻi Department of Health — Kīlauea vog FAQ](https://health.hawaii.gov/cab/files/2015/02/kilauea_vog_faq-january-2015b.pdf)
- [Oregon Poison Center — Plants & Mushrooms](https://www.ohsu.edu/oregon-poison-center/plants-mushrooms)

Gunung dan rute di game merupakan latar pembelajaran fiktif.
# Survival_Game
