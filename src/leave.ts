/** Penjaga pindah halaman: halaman dengan perubahan belum disimpan memasang fungsi ini. Hasil true = tahan dulu (halaman menampilkan konfirmasi). */
type Guard = (to: string) => boolean;
let guard: Guard | null = null;
export const setGuard = (g: Guard | null) => { guard = g; };
export const held = (to: string) => !!guard?.(to);
