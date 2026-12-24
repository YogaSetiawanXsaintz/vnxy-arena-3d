# VNXY Arena 3D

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
| `public/music/` | Musik latar, dibuat dari kode oleh `tools/musik/buat.py` |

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

## Aplikasi Android

Folder `android/` membungkus hasil `npm run build` menjadi APK. APK dibuat oleh GitHub Actions (`.github/workflows/apk.yml`), tidak perlu Android Studio.

- **APK TEST** ("VNXY Arena TEST"): terbit otomatis setiap push ke `main` sebagai prerelease `uji-<versi>.<nomor>`. Terpasang berdampingan dengan versi resmi dan progresnya terpisah.
- **APK resmi**: terbit sebagai `v<versi>.<nomor>` bila isi `android/rilis.txt` sama dengan `version` di `package.json`. Perlu Secrets `SIGNING_KEYSTORE_BASE64` dan `SIGNING_PASSWORD`.
- Update: game membaca `uji.json` / `resmi.json` di cabang `info` (ditulis otomatis oleh Actions) saat dibuka (atau lewat Pengaturan > Cek update), mengunduh, lalu membuka layar pasang Android. Progres tetap ada.
- Jangan pernah mengubah `applicationId`, kunci tanda tangan, atau `HOST` di `MainActivity.java`: update jadi gagal atau progres hilang.
- Kunci resmi tidak boleh masuk repo. `android/app/kunci-uji.bin` memang publik dan hanya untuk versi TEST.
- Koin dan diamond tanpa batas (`npm run build:uji`) hanya ada di preview web dan APK TEST, tidak pernah di APK resmi.

## Rencana
- [x] Tahap 1: semua menu, Adventure, battle melawan AI
- [x] Tahap 2: APK Android dengan kunci tetap dan update di dalam aplikasi
- [ ] Tahap 3: main online lewat kode room

## Profil dan kosmetik

Semua isi halaman Profil ada di `src/cosmetics.ts` (`ACHIEVEMENTS`, `FRAMES`, `TITLES`) dan `src/data.ts` (`PETS`, `LOBBIES`). Tambah satu baris data, layar Profil dan Shop ikut sendiri. Avatar dan karakter favorit diambil dari `PETS`, banner dari `LOBBIES` (satu gambar untuk latar lobby dan banner).

Layar "Memuat Pertandingan" (`src/screens/Versus.tsx`) juga mengikuti data: warna dari hero, pemandangan dari `EL_SCENE`, tips dari skill.
