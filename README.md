# VNXY Pet Arena 3D

Game arena pet 3D: pilih karakter, jelajahi peta, upgrade, lalu bertarung giliran melawan AI.
Dibuat dengan React, Three.js, dan Vite.

## Menjalankan
```
npm install
npm run dev      # coba di komputer
npm run build    # hasil jadi di folder dist
npm run build:uji  # mode uji: koin & diamond tanpa batas
```
Cloudflare Pages: build command `npm run build`, output directory `dist`, variabel `NODE_VERSION` = `22`.

## Isi proyek
| Lokasi | Isi |
|---|---|
| `src/data.ts` | Statistik, skill, harga, realm, hadiah. Ubah angka di sini |
| `src/battle.ts` | Aturan battle dan AI |
| `src/store.ts` | Koin, level, bintang, quest (tersimpan di perangkat) |
| `src/three/` | Tampilan 3D, animasi, efek skill |
| `src/screens/` | Layar menu dan arena |
| `public/models/` | Karakter GLB (rig 27 tulang `mixamorig` dari VNXY 3D Studio) |
| `public/bg/` | Gambar latar |

## Aturan battle
- Elemen: Air > Api > Es > Alam > Petir > Air; Cahaya dan Gelap saling unggul (damage x1,25 / x0,8).
- Role: Tank, Fighter, Mage, Assassin, Support, masing-masing punya pasif (`ROLES` di `src/data.ts`).
- Tim 3 hero: satu maju, dua cadangan. Tukar hero CD 12 detik dan tidak memakai giliran.

## Menambah karakter
Isi juga `el` (elemen) dan `role` hero di `PETS`.

1. Simpan GLB ber-rig yang sudah dikecilkan ke `public/models/<id>.glb` dan gambarnya ke `public/art/<id>.webp`.
2. Tambahkan `<id>` di `PetId`, `PETS`, dan `PET_IDS` pada `src/data.ts`.
3. Pilih gerakannya di `CLIPS` (`src/three/stage.ts`) dan efek skill di `src/three/heroFx.ts` atau `mythicFx.ts`.

Cara menyiapkan GLB ada di `tools/karakter/README.md`.

## Rencana
- [x] Tahap 1: semua menu, Adventure, battle melawan AI
- [ ] Tahap 2: APK Android dengan kunci tetap dan update di dalam aplikasi
- [ ] Tahap 3: main online lewat kode room
