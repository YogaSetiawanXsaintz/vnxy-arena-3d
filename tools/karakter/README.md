# Menyiapkan karakter baru

`kecilkan.mjs` mengecilkan GLB dari VNXY 3D Studio (sekitar 20 MB jadi di bawah 1 MB) dan memanggil `reweight.mjs`,
yang menghitung ulang bobot tulang lengan dan kepala supaya kulit tidak melar saat lengan diangkat.

1. `npm i @gltf-transform/core @gltf-transform/extensions @gltf-transform/functions meshoptimizer sharp` di folder ini (ESM).
2. Taruh `<id>-rigged.glb` (27 tulang `mixamorig`) di `masukan/`, lalu tambahkan `<id>` dan ukurannya di `C`.
   - `rU`/`rF`/`rH`: jari-jari lengan atas / lengan bawah / tangan. `gx`: batas |x| antara tangan dan kaki bila keduanya menempel.
   - Jumlah titik lengan kiri dan kanan yang dicetak harus hampir sama. Bila jauh berbeda, naikkan `gx`.
   - `rc.t`: batas sisi depan/belakang yang tetap memakai tekstur. Naikkan bila tepinya masih belang.
3. `node kecilkan.mjs <id>`

`recolor.mjs` mengganti warna samping hasil proyeksi yang belang dengan warna halus dari sisi depan dan belakang (COLOR_0).

Pengaturan tambahan per karakter: `cut` = potong lengan yang menyatu dengan badan (9 = mati, 0.12 bila ada selaput), `hang` = rambut di bawah leher ikut kepala, `rc.vy`/`rc.it` = arah & kehalusan warna samping, `rc.snap` = kunci ke palet warna asli.

## warnai.py (GLB tanpa rig + gambar depan/belakang)

`python3 warnai.py <folder glb> <folder png> <folder hasil> [id ...]`

Memproyeksikan warna gambar depan/belakang ke model, mengisi sisi samping, dagu dan lipatan
dari warna terdekat, lalu memasang rig 27 tulang. Setelah itu jalankan `reweight.mjs`
(bobot pinggang/lengan) dan `kecilkan.mjs` (kompres untuk game).
