# Menyiapkan karakter baru

`kecilkan.mjs` mengecilkan GLB dari VNXY 3D Studio (sekitar 20 MB jadi di bawah 1 MB) dan memanggil `reweight.mjs`,
yang menghitung ulang bobot tulang lengan dan kepala supaya kulit tidak melar saat lengan diangkat.

1. `npm i @gltf-transform/core @gltf-transform/extensions @gltf-transform/functions meshoptimizer sharp` di folder ini (ESM).
2. Taruh `<id>-rigged.glb` (27 tulang `mixamorig`) di `masukan/`, lalu tambahkan `<id>` dan ukurannya di `C`.
   - `rU`/`rF`/`rH`: jari-jari lengan atas / lengan bawah / tangan. `gx`: batas |x| antara tangan dan kaki bila keduanya menempel.
   - Jumlah titik lengan kiri dan kanan yang dicetak harus hampir sama. Bila jauh berbeda, naikkan `gx`.
3. `node kecilkan.mjs`
