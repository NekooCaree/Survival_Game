# Aset karakter utuh — 3 Desember 2026

Dibuat dengan **built-in image_gen**, bukan CLI. PNG RGBA, 1024 × 1536 piksel; alpha asli dipertahankan. Sumber JPG tetap disimpan.

## Berkas final

- `public/assets/characters/char_normal_full.png` — berdiri normal.
- `public/assets/characters/char_happy_full.png` — senang, mengangkat kepalan tangan.
- `public/assets/characters/char_hurt_full.png` — lelah, tetap bersemangat.
- `public/assets/characters/char_cold_full.png` — kedinginan, memeluk tubuh.

`ExplorerCharacter.tsx` menampilkan seluruh gambar menggunakan `object-fit: contain`, tanpa bingkai, latar putih, zoom, atau pemotongan. Reaksi benar/salah dimulai saat Lanjutkan menutup pembahasan, berlangsung 4,5 detik, dan dapat muncul kembali pada soal berikutnya. Gerakan dikurangi sesuai prefers-reduced-motion.

## Prompt final

### Normal

Use case: background-extraction and identity-preserve. Asset type: transparent full-body character sprite for the existing Indonesian forest survival educational game Ekspedisi Rimba. Edit target: the supplied original boy hiker portrait. Preserve his recognizable face, youthful proportions, black knit beanie with small red leaf patch, short black hair, olive green and charcoal hiking jacket, red and black backpack, clean black ink outlines and warm cel-shaded anime illustration style. Extend the cropped lower body to create a COMPLETE STANDING CHARACTER from the very top of his beanie to the soles of BOTH hiking boots, including olive cargo hiking pants and dark brown trekking boots. Friendly neutral smile, both hands holding backpack straps, relaxed upright stance, body facing front with a slight three-quarter turn. Full body unobstructed, both legs, both feet fully visible. One character only, centered, entire silhouette occupies about 85% of a tall 2:3 canvas with small empty margins all around, soles aligned near bottom. TRUE TRANSPARENT ALPHA BACKGROUND, no white background, no checkerboard drawn into image, no ground, no frame, no circle, no UI, no scenery, no shadow rectangle, no text or watermark. Keep opaque clothing and natural eye whites intact. Output a clean production PNG cutout.

### happy

Use case: identity-preserve. Edit the supplied full-body transparent boy hiker sprite for the same game. Keep EXACTLY the same character identity, face design, black beanie with red leaf patch, olive and charcoal jacket, red-black backpack, olive cargo pants, brown boots, ink outlines, cel-shading style, age and proportions. Keep the same tall 2:3 composition and camera scale; WHOLE BODY head to both boot soles completely visible, centered, soles near bottom, with empty margins. Preserve a genuinely TRANSPARENT ALPHA background with crisp clean edges. All face, clothes, hair, backpack and boots must be fully opaque. Outside the silhouette alpha zero: no haze, no colored halo, no backdrop, no white rectangle, no checkerboard, no scenery, no circular frame, no ground, no written words. Change only the expression and pose as specified: Happy celebration after a correct quiz answer. A warm broad open-mouth grin, bright joyful eyes, one bent arm lifted in a modest triumphant fist pump at shoulder height, other hand holding backpack strap. Both boots grounded in a confident stance. Keep the full body and all limbs inside the canvas.

### hurt

Use case: identity-preserve. Edit the supplied full-body transparent boy hiker sprite for the same game. Keep EXACTLY the same character identity, face design, black beanie with red leaf patch, olive and charcoal jacket, red-black backpack, olive cargo pants, brown boots, ink outlines, cel-shading style, age and proportions. Keep the same tall 2:3 composition and camera scale; WHOLE BODY head to both boot soles completely visible, centered, soles near bottom, with empty margins. Preserve a genuinely TRANSPARENT ALPHA background with crisp clean edges. All face, clothes, hair, backpack and boots must be fully opaque. Outside the silhouette alpha zero: no haze, no colored halo, no backdrop, no white rectangle, no checkerboard, no scenery, no circular frame, no ground, no written words. Change only the expression and pose as specified: Mildly tired and disappointed but determined after a wrong quiz answer. Eyebrows worried, small closed-mouth tired expression, shoulders slightly slumped, one hand resting on backpack strap, the other arm relaxed. No wounds, no tears, no gore. Both boots grounded, whole body in frame.

### cold

Use case: identity-preserve. Edit the supplied full-body transparent boy hiker sprite for the same game. Keep EXACTLY the same character identity, face design, black beanie with red leaf patch, olive and charcoal jacket, red-black backpack, olive cargo pants, brown boots, ink outlines, cel-shading style, age and proportions. Keep the same tall 2:3 composition and camera scale; WHOLE BODY head to both boot soles completely visible, centered, soles near bottom, with empty margins. Preserve a genuinely TRANSPARENT ALPHA background with crisp clean edges. All face, clothes, hair, backpack and boots must be fully opaque. Outside the silhouette alpha zero: no haze, no colored halo, no backdrop, no white rectangle, no checkerboard, no scenery, no circular frame, no ground, no written words. Change only the expression and pose as specified: Feeling cold on the mountain: shoulders slightly hunched, arms crossed hugging upper arms, worried chilly face with a subtle cool tint and clenched teeth. Legs standing close together and both boots entirely visible. Keep the exact same outfit and do not add props or drawn movement lines; animation is done in the game.

