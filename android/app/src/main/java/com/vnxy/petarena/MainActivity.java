package com.vnxy.petarena;

import android.app.Activity;
import android.content.Intent;
import android.graphics.Rect;
import android.net.Uri;
import android.os.Bundle;
import android.view.View;
import android.view.WindowManager;
import android.webkit.RenderProcessGoneDetail;
import android.webkit.WebResourceRequest;
import android.webkit.WebResourceResponse;
import android.webkit.WebSettings;
import android.webkit.WebView;
import android.webkit.WebViewClient;
import android.widget.Toast;

import java.io.ByteArrayInputStream;
import java.io.IOException;
import java.util.Collections;
import java.util.Map;

/** Menampilkan game (folder assets/www) layar penuh. Semua isi game ada di dalam APK, jadi bisa dibuka tanpa internet. */
public class MainActivity extends Activity {
    // JANGAN diubah: progres pemain tersimpan berdasarkan alamat ini
    private static final String HOST = "app.vnxy.local";
    private static final Map<String, String> MIME = Map.of(
            "html", "text/html", "js", "text/javascript", "css", "text/css", "json", "application/json",
            "webp", "image/webp", "png", "image/png", "svg", "image/svg+xml", "woff2", "font/woff2", "glb", "model/gltf-binary");

    private WebView web;
    private Updater updater;
    private long lastBack;

    @Override
    protected void onCreate(Bundle saved) {
        super.onCreate(saved);
        getWindow().addFlags(WindowManager.LayoutParams.FLAG_KEEP_SCREEN_ON);
        watchBars();
        start();
    }

    private void start() {
        web = new WebView(this);
        web.setBackgroundColor(0xFF071233);
        web.setOverScrollMode(View.OVER_SCROLL_NEVER);
        web.setLongClickable(false);
        WebSettings s = web.getSettings();
        s.setJavaScriptEnabled(true);
        s.setDomStorageEnabled(true);
        s.setMediaPlaybackRequiresUserGesture(false);
        s.setAllowFileAccess(false);
        s.setAllowContentAccess(false);
        s.setTextZoom(100); // ukuran huruf HP tidak merusak tata letak
        if (updater != null) updater.cancel();
        updater = new Updater(this, web);
        updater.front = true;
        web.addJavascriptInterface(updater, "VNXY");
        web.setWebViewClient(new WebViewClient() {
            @Override
            public WebResourceResponse shouldInterceptRequest(WebView v, WebResourceRequest r) {
                return HOST.equals(r.getUrl().getHost()) ? asset(r.getUrl().getPath()) : null;
            }

            @Override
            public boolean shouldOverrideUrlLoading(WebView v, WebResourceRequest r) {
                if (HOST.equals(r.getUrl().getHost())) return false;
                try { startActivity(new Intent(Intent.ACTION_VIEW, r.getUrl())); } catch (Exception ignored) { }
                return true;
            }

            @Override
            public boolean onRenderProcessGone(WebView v, RenderProcessGoneDetail d) {
                // memori HP habis: muat ulang game, bukan menutup aplikasi
                web.destroy();
                start();
                return true;
            }
        });
        setContentView(web);
        fullscreen();
        web.loadUrl("https://" + HOST + "/index.html");
    }

    private WebResourceResponse asset(String path) {
        String p = path == null || path.equals("/") ? "index.html" : path.substring(1);
        String mime = MIME.getOrDefault(p.substring(p.lastIndexOf('.') + 1), "application/octet-stream");
        try {
            return new WebResourceResponse(mime, mime.startsWith("text") ? "utf-8" : null, 200, "OK",
                    Collections.singletonMap("Cache-Control", "no-cache"), getAssets().open("www/" + p));
        } catch (IOException e) {
            return new WebResourceResponse("text/plain", "utf-8", 404, "Not Found", Collections.emptyMap(), new ByteArrayInputStream(new byte[0]));
        }
    }

    @SuppressWarnings("deprecation")
    private void fullscreen() {
        getWindow().getDecorView().setSystemUiVisibility(View.SYSTEM_UI_FLAG_IMMERSIVE_STICKY | View.SYSTEM_UI_FLAG_FULLSCREEN
                | View.SYSTEM_UI_FLAG_HIDE_NAVIGATION | View.SYSTEM_UI_FLAG_LAYOUT_STABLE
                | View.SYSTEM_UI_FLAG_LAYOUT_FULLSCREEN | View.SYSTEM_UI_FLAG_LAYOUT_HIDE_NAVIGATION);
    }

    private final Runnable hideBars = () -> { if (!keyboardOpen()) fullscreen(); };

    /** Keyboard memunculkan bar tombol HP dan Android tidak menyembunyikannya lagi. Pulihkan layar penuh setelah keyboard tertutup. */
    @SuppressWarnings("deprecation")
    private void watchBars() {
        View d = getWindow().getDecorView();
        d.setOnSystemUiVisibilityChangeListener(v -> { if ((v & View.SYSTEM_UI_FLAG_HIDE_NAVIGATION) == 0 || (v & View.SYSTEM_UI_FLAG_FULLSCREEN) == 0) hideSoon(); });
        d.getViewTreeObserver().addOnGlobalLayoutListener(() -> {
            boolean open = keyboardOpen();
            if (keyboard && !open) hideSoon();
            keyboard = open;
        });
    }

    private boolean keyboard;

    private boolean keyboardOpen() {
        View d = getWindow().getDecorView();
        Rect r = new Rect();
        d.getWindowVisibleDisplayFrame(r);
        return d.getHeight() - r.bottom > d.getHeight() / 4;
    }

    /** Sekali segera dan sekali lagi setelah animasi keyboard selesai. */
    void hideSoon() {
        View d = getWindow().getDecorView();
        d.removeCallbacks(hideBars);
        d.postDelayed(hideBars, 150);
        d.postDelayed(hideBars, 700);
    }

    @Override
    public void onWindowFocusChanged(boolean focus) {
        super.onWindowFocusChanged(focus);
        if (focus) fullscreen();
    }

    /** Tombol kembali: tutup jendela / jeda / ke Home; di Home tekan dua kali untuk keluar. */
    @Override
    @SuppressWarnings("deprecation")
    public void onBackPressed() {
        web.evaluateJavascript("!!(window.vnxyBack&&window.vnxyBack())", handled -> {
            if ("true".equals(handled)) return;
            long now = System.currentTimeMillis();
            if (now - lastBack < 2000) finish();
            else { lastBack = now; Toast.makeText(this, "Tekan sekali lagi untuk keluar", Toast.LENGTH_SHORT).show(); }
        });
    }

    @Override
    protected void onPause() {
        super.onPause();
        updater.front = false;
        web.onPause();
    }

    @Override
    protected void onResume() {
        super.onResume();
        web.onResume();
        fullscreen();
        updater.onResume();
    }

    @Override
    protected void onDestroy() {
        updater.cancel();
        web.destroy();
        super.onDestroy();
    }
}
