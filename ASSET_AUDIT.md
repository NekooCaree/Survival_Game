# Audit aset awal

Audit dilakukan sebelum implementasi. Seluruh 10 file awal di `src/` kosong; belum ada package.json, entry point, atau konfigurasi build. Tidak ditemukan AGENTS.md di proyek.

## File asli (ejaan dipertahankan)

| Folder | Nama file |
| --- | --- |
| backgrounds | bg_tittle.webp, bg_basecamp.webp, bg_hutan.webp, bg_sungai.webp, bg_sabana.webp, bg_puncak.webp, bg_gameover.webp |
| characters | orang berangkat.jpg, orang bahagia.jpg, orang kedinginan.jpg, orang kelelahan.jpg, orang membawa peta.jpg |
| icons | bekal.jpg, jaket.jpg, kompas.jpg, p3k.jpg, senter.jpg, tenda.jpg |
| audio | Belum ada berkas audio |

`bg_tittle.webp` memang memakai dua huruf t. Karakter normal → orang berangkat.jpg; happy → orang bahagia.jpg; cold → orang kedinginan.jpg; hurt → orang kelelahan.jpg. Ikon ponco dan masker memakai Lucide karena tidak ada gambar yang sesuai.

`scripts/audit-assets.mjs` memindai kembali berkas sebelum dev/build dan menulis `src/data/assets.json`. Gambar memakai komponen SafeImage dengan fallback; latar memakai gradien alam di bawah gambar. Audio hanya diminta jika nama berkas ditemukan dalam manifest, sehingga berkas yang belum tersedia tidak menghasilkan request 404.

Tambahkan audio opsional ke `public/assets/audio/` lalu mulai ulang dev server: bgm_explore.mp3, bgm_danger.mp3, sfx_click.mp3, sfx_quiz_open.mp3, sfx_correct.mp3, sfx_wrong.mp3, sfx_backpack.mp3, sfx_use_item.mp3, sfx_footsteps.mp3, sfx_victory.mp3, sfx_gameover.mp3.

## Pembaruan karakter utuh

Karakter gameplay sekarang menggunakan empat PNG transparan: `char_normal_full.png`, `char_happy_full.png`, `char_hurt_full.png`, dan `char_cold_full.png`. Seluruhnya utuh dari kepala sampai sepatu, dibuat dengan built-in image_gen dari referensi karakter lama. JPG asli dipertahankan. Pemetaan potret JPG di audit awal di atas hanya menjelaskan aset sebelum pembaruan ini.

Daftar berkas, perilaku animasi, dan prompt final tersimpan di `docs/CHARACTER_ASSETS.md`.
