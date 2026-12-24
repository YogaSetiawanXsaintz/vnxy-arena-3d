package com.vnxy.petarena;

import android.app.Activity;
import android.content.Intent;
import android.content.pm.PackageInfo;
import android.net.Uri;
import android.os.Build;
import android.provider.Settings;
import android.webkit.JavascriptInterface;
import android.webkit.WebView;

import androidx.core.content.FileProvider;

import java.io.File;
import java.io.FileOutputStream;
import java.io.InputStream;
import java.io.OutputStream;
import java.net.HttpURLConnection;
import java.net.URL;

/**
 * Jembatan "window.VNXY" untuk game: info versi, unduh APK dari GitHub Releases, lalu buka layar pasang Android.
 * APK menimpa versi lama (nama paket & kunci sama), jadi progres pemain tetap ada.
 */
public class Updater {
    private static final String ALLOWED = "https://github.com/YogaSetiawanXsaintz/vnxy-arena-3d/releases/download/";
    private final Activity act;
    private final WebView web;
    private volatile boolean busy, stop;
    /** Game sedang tampil. Android menolak layar pasang yang dibuka dari latar belakang. */
    volatile boolean front;
    private File pending;

    Updater(Activity a, WebView w) { act = a; web = w; }

    @JavascriptInterface
    public String info() {
        return "{\"name\":\"" + BuildConfig.VERSION_NAME + "\",\"code\":" + BuildConfig.VERSION_CODE + ",\"test\":" + BuildConfig.UJI + "}";
    }

    @JavascriptInterface
    public void update(String url, double size) {
        if (busy || url == null || !url.startsWith(ALLOWED) || !url.endsWith(".apk")) return;
        busy = true; stop = false;
        new Thread(() -> download(url, (long) size)).start();
    }

    @JavascriptInterface
    public void cancel() { stop = true; }

    /** Dipanggil game setelah kolom tulisan ditutup. */
    @JavascriptInterface
    public void full() { act.runOnUiThread(() -> ((MainActivity) act).hideSoon()); }

    private void send(String state, int pct) {
        web.post(() -> web.evaluateJavascript("window.vnxyUpdate&&window.vnxyUpdate('" + state + "'," + pct + ")", null));
    }

    private void download(String url, long size) {
        File dir = new File(act.getCacheDir(), "updates");
        dir.mkdirs();
        // Nama file = nama rilis, contoh "uji-0.10.3.17_<waktu>.apk". Sudah pernah diunduh utuh: langsung pasang
        String[] seg = url.split("/");
        String tag = seg[seg.length - 2].replaceAll("[^A-Za-z0-9.-]", "");
        File[] old = dir.listFiles();
        if (old != null) for (File f : old) {
            if (f.getName().startsWith(tag + "_") && size > 0 && f.length() == size && valid(f)) { busy = false; ready(f); return; }
            f.delete();
        }
        File part = new File(dir, "update.part"), apk = new File(dir, tag + "_0.apk");
        HttpURLConnection c = null;
        try {
            c = (HttpURLConnection) new URL(url).openConnection();
            c.setConnectTimeout(15000);
            c.setReadTimeout(60000);
            c.setRequestProperty("User-Agent", "VNXY-Pet-Arena");
            if (c.getResponseCode() != 200) throw new Exception("HTTP " + c.getResponseCode());
            try (InputStream in = c.getInputStream(); OutputStream out = new FileOutputStream(part)) {
                byte[] b = new byte[65536];
                long done = 0;
                int n, last = -1;
                while ((n = in.read(b)) > 0) {
                    if (stop) throw new Exception("batal");
                    out.write(b, 0, n);
                    done += n;
                    int pct = size > 0 ? (int) Math.min(100, done * 100 / size) : 0;
                    if (pct != last) { last = pct; send("progress", pct); }
                }
            }
            // pastikan file utuh dan benar-benar aplikasi ini sebelum diserahkan ke Android
            if (size > 0 && part.length() != size) throw new Exception("ukuran beda");
            if (!part.renameTo(apk)) throw new Exception("simpan gagal");
            if (!valid(apk)) throw new Exception("paket beda");
            ready(apk);
        } catch (Exception e) {
            part.delete();
            apk.delete();
            send(stop ? "cancel" : "error", 0);
        } finally {
            if (c != null) c.disconnect();
            busy = false;
        }
    }

    private boolean valid(File f) {
        PackageInfo i = act.getPackageManager().getPackageArchiveInfo(f.getPath(), 0);
        return i != null && act.getPackageName().equals(i.packageName);
    }

    private void ready(File f) {
        send("ready", 100);
        act.runOnUiThread(() -> { if (front) install(f); else pending = f; }); // pemain sedang di aplikasi lain: pasang saat kembali
    }

    private void install(File src) {
        try {
            // Nama harus baru setiap kali: dengan nama yang sama, Android hanya memunculkan lagi layar pasang lama yang masih ada di daftar aplikasi
            File f = new File(src.getParentFile(), src.getName().replaceAll("_\\d+\\.apk$", "_" + System.currentTimeMillis() + ".apk"));
            if (!src.renameTo(f)) f = src;
            if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.O && !act.getPackageManager().canRequestPackageInstalls()) {
                pending = f;
                send("allow", 100);
                act.startActivity(new Intent(Settings.ACTION_MANAGE_UNKNOWN_APP_SOURCES, Uri.parse("package:" + act.getPackageName())));
                return;
            }
            pending = null;
            Uri u = FileProvider.getUriForFile(act, act.getPackageName() + ".fileprovider", f);
            act.startActivity(new Intent(Intent.ACTION_VIEW).setDataAndType(u, "application/vnd.android.package-archive")
                    .addFlags(Intent.FLAG_GRANT_READ_URI_PERMISSION | Intent.FLAG_ACTIVITY_NEW_TASK));
        } catch (Exception e) {
            pending = null;
            send("error", 0);
        }
    }

    /** Lanjut memasang setelah pemain memberi izin "Pasang aplikasi tak dikenal". */
    void onResume() {
        front = true;
        File f = pending;
        if (f == null) return;
        if (Build.VERSION.SDK_INT < Build.VERSION_CODES.O || act.getPackageManager().canRequestPackageInstalls()) {
            if (f.exists()) install(f); else pending = null;
        }
    }
}
