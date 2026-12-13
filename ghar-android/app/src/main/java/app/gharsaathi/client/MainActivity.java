package app.gharsaathi.client;

import android.app.Activity;
import android.content.ContentValues;
import android.content.Intent;
import android.net.Uri;
import android.os.Build;
import android.os.Bundle;
import android.os.Environment;
import android.os.Looper;
import android.provider.MediaStore;
import android.util.Base64;
import android.view.View;
import android.view.WindowInsets;
import android.webkit.JavascriptInterface;
import android.webkit.WebChromeClient;
import android.webkit.WebResourceError;
import android.webkit.WebResourceRequest;
import android.webkit.WebSettings;
import android.webkit.WebView;
import android.webkit.WebViewClient;
import android.widget.FrameLayout;
import android.widget.Toast;

import java.io.File;
import java.io.FileOutputStream;
import java.io.OutputStream;

/** Ghar Saathi: opens the live web app (always the latest version) inside a full-screen WebView. */
public class MainActivity extends Activity {
    private static final String HOST = "quranicscience.info";
    private static final String START = "https://" + HOST + "/ghar/";
    private static final int PEARL = 0xFFE8EDF7, NIGHT = 0xFF0B1020;
    private WebView web;
    private FrameLayout root;
    private final android.os.Handler ui = new android.os.Handler(Looper.getMainLooper());
    private OutputStream saveOut = null; private Uri saveUri = null; private String saveName = null, saveMime = null;

    private class Bridge {
        @JavascriptInterface public boolean isApp() { return true; }
        @JavascriptInterface public void bars(final boolean dark) {
            ui.post(new Runnable() { @Override public void run() { setBars(dark); } });
        }
        @JavascriptInterface public void openUrl(final String url) {
            ui.post(new Runnable() { @Override public void run() { try { startActivity(new Intent(Intent.ACTION_VIEW, Uri.parse(url))); } catch (Exception ignored) { } } });
        }
        @JavascriptInterface public boolean saveBegin(String name, String mime) {
            try {
                closeSave(); saveName = name; saveMime = mime;
                if (Build.VERSION.SDK_INT >= 29) {
                    ContentValues v = new ContentValues();
                    v.put(MediaStore.MediaColumns.DISPLAY_NAME, name);
                    v.put(MediaStore.MediaColumns.MIME_TYPE, mime);
                    v.put(MediaStore.MediaColumns.RELATIVE_PATH, Environment.DIRECTORY_DOWNLOADS);
                    saveUri = getContentResolver().insert(MediaStore.Downloads.EXTERNAL_CONTENT_URI, v);
                    saveOut = getContentResolver().openOutputStream(saveUri);
                } else {
                    File dir = getExternalFilesDir(Environment.DIRECTORY_DOWNLOADS); if (dir != null) dir.mkdirs();
                    File f = new File(dir, name); saveOut = new FileOutputStream(f);
                    saveUri = null;
                }
                return saveOut != null;
            } catch (Exception e) { return false; }
        }
        @JavascriptInterface public boolean saveChunk(String b64) {
            try { if (saveOut == null) return false; saveOut.write(Base64.decode(b64, Base64.DEFAULT)); return true; } catch (Exception e) { return false; }
        }
        @JavascriptInterface public void saveEnd() {
            final Uri u = saveUri; final String n = saveName, m = saveMime;
            try { if (saveOut != null) saveOut.close(); } catch (Exception ignored) { }
            saveOut = null;
            ui.post(new Runnable() { @Override public void run() {
                Toast.makeText(MainActivity.this, "Downloads: " + n, Toast.LENGTH_LONG).show();
                if (u != null) {
                    try {
                        Intent s = new Intent(Intent.ACTION_SEND); s.setType(m); s.putExtra(Intent.EXTRA_STREAM, u);
                        s.addFlags(Intent.FLAG_GRANT_READ_URI_PERMISSION);
                        startActivity(Intent.createChooser(s, "Share"));
                    } catch (Exception ignored) { }
                }
            } });
        }
    }
    private void closeSave() { try { if (saveOut != null) saveOut.close(); } catch (Exception ignored) { } saveOut = null; saveUri = null; }

    private void setBars(boolean dark) {
        int bg = dark ? NIGHT : PEARL;
        root.setBackgroundColor(bg); web.setBackgroundColor(bg);
        if (Build.VERSION.SDK_INT >= 30) {
            android.view.WindowInsetsController c = getWindow().getInsetsController();
            if (c != null) {
                int m = android.view.WindowInsetsController.APPEARANCE_LIGHT_STATUS_BARS | android.view.WindowInsetsController.APPEARANCE_LIGHT_NAVIGATION_BARS;
                c.setSystemBarsAppearance(dark ? 0 : m, m);
            }
        } else if (Build.VERSION.SDK_INT >= 23) {
            int f = getWindow().getDecorView().getSystemUiVisibility();
            f = dark ? (f & ~View.SYSTEM_UI_FLAG_LIGHT_STATUS_BAR) : (f | View.SYSTEM_UI_FLAG_LIGHT_STATUS_BAR);
            getWindow().getDecorView().setSystemUiVisibility(f);
        }
    }

    private void edgeToEdge() {
        root = new FrameLayout(this);
        root.setBackgroundColor(PEARL);
        root.addView(web, new FrameLayout.LayoutParams(-1, -1));
        setContentView(root);
        if (Build.VERSION.SDK_INT >= 30) getWindow().setDecorFitsSystemWindows(false);
        else getWindow().getDecorView().setSystemUiVisibility(View.SYSTEM_UI_FLAG_LAYOUT_STABLE | View.SYSTEM_UI_FLAG_LAYOUT_FULLSCREEN | View.SYSTEM_UI_FLAG_LAYOUT_HIDE_NAVIGATION);
        getWindow().setStatusBarColor(0); getWindow().setNavigationBarColor(0);
        root.setOnApplyWindowInsetsListener(new View.OnApplyWindowInsetsListener() {
            @Override public WindowInsets onApplyWindowInsets(View v, WindowInsets ins) {
                int l, t, r, b;
                if (Build.VERSION.SDK_INT >= 30) {
                    android.graphics.Insets s = ins.getInsets(WindowInsets.Type.systemBars() | WindowInsets.Type.displayCutout());
                    android.graphics.Insets k = ins.getInsets(WindowInsets.Type.ime());
                    l = s.left; t = s.top; r = s.right; b = Math.max(s.bottom, k.bottom);
                } else {
                    l = ins.getSystemWindowInsetLeft(); t = ins.getSystemWindowInsetTop(); r = ins.getSystemWindowInsetRight(); b = ins.getSystemWindowInsetBottom();
                }
                v.setPadding(l, t, r, b);
                return Build.VERSION.SDK_INT >= 30 ? WindowInsets.CONSUMED : ins.consumeSystemWindowInsets();
            }
        });
        root.requestApplyInsets();
        setBars(false);
    }

    private static final String OFFLINE = "<html><head><meta name='viewport' content='width=device-width,initial-scale=1'></head>"
        + "<body style='margin:0;display:flex;min-height:100vh;align-items:center;justify-content:center;background:#e8edf7;font-family:sans-serif;color:#1c2540;text-align:center'>"
        + "<div style='padding:28px'><div style='font-size:54px'>&#128246;</div><h2>Internet nahi hai</h2>"
        + "<p style='opacity:.7'>Connection check karke dobara try karein.</p>"
        + "<a href='" + START + "' style='display:inline-block;margin-top:14px;padding:14px 30px;border-radius:30px;background:#4f6bed;color:#fff;text-decoration:none;font-weight:600'>Retry</a></div></body></html>";

    @Override
    protected void onCreate(Bundle b) {
        super.onCreate(b);
        web = new WebView(this);
        web.setBackgroundColor(PEARL);
        edgeToEdge();
        WebSettings s = web.getSettings();
        s.setJavaScriptEnabled(true);
        s.setDomStorageEnabled(true);
        s.setDatabaseEnabled(true);
        s.setMediaPlaybackRequiresUserGesture(false);
        s.setAllowFileAccess(false);
        s.setMixedContentMode(WebSettings.MIXED_CONTENT_NEVER_ALLOW);
        s.setUserAgentString(s.getUserAgentString() + " GharSaathiApp/1");
        web.addJavascriptInterface(new Bridge(), "GharAndroid");
        web.setWebChromeClient(new WebChromeClient());
        web.setWebViewClient(new WebViewClient() {
            @Override public boolean shouldOverrideUrlLoading(WebView v, WebResourceRequest r) {
                Uri u = r.getUrl();
                if ("https".equals(u.getScheme()) && HOST.equals(u.getHost())) return false;
                try { startActivity(new Intent(Intent.ACTION_VIEW, u)); } catch (Exception ignored) { }
                return true;
            }
            @Override public void onReceivedError(WebView v, WebResourceRequest r, WebResourceError e) {
                if (r.isForMainFrame()) v.loadDataWithBaseURL(START, OFFLINE, "text/html", "UTF-8", null);
            }
        });
        if (b != null) web.restoreState(b); else web.loadUrl(START);
    }

    @Override protected void onSaveInstanceState(Bundle o) { super.onSaveInstanceState(o); web.saveState(o); }
    @Override protected void onPause() { super.onPause(); web.onPause(); }
    @Override protected void onResume() { super.onResume(); web.onResume(); }
    @Override protected void onDestroy() { closeSave(); super.onDestroy(); }
    @Override public void onBackPressed() { if (web.canGoBack()) web.goBack(); else finish(); }
}
