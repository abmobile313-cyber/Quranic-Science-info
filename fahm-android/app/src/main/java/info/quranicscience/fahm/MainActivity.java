package info.quranicscience.fahm;

import android.Manifest;
import android.app.Activity;
import android.content.pm.PackageManager;
import android.os.Build;
import android.os.Looper;
import android.speech.RecognitionListener;
import android.speech.RecognizerIntent;
import android.speech.SpeechRecognizer;
import android.speech.tts.TextToSpeech;
import android.speech.tts.UtteranceProgressListener;
import java.util.Locale;
import android.webkit.JavascriptInterface;
import org.json.JSONObject;
import java.util.ArrayList;
import android.content.Intent;
import android.net.Uri;
import android.os.Bundle;
import android.view.View;
import android.view.ViewGroup;
import android.webkit.WebChromeClient;
import android.webkit.WebResourceRequest;
import android.webkit.WebResourceResponse;
import android.webkit.WebSettings;
import android.webkit.WebView;
import android.webkit.WebViewClient;

import androidx.annotation.NonNull;
import androidx.annotation.Nullable;
import androidx.webkit.WebViewAssetLoader;

import java.io.IOException;
import java.io.InputStream;
import java.util.HashMap;
import java.util.Map;

/** Fahm: the whole web app is bundled inside the APK (assets/fahm) and runs offline; audio streams online. */
public class MainActivity extends Activity {
    private static final String HOST = "appassets.androidplatform.net";
    private static final String START = "https://" + HOST + "/assets/fahm/index.html";
    private WebView web;
    private SpeechRecognizer sr;
    private String pendingLang = "ar-SA";
    private boolean bgPlay = false;
    private final android.os.Handler ui = new android.os.Handler(Looper.getMainLooper());

    /** Hafiz mode: Android WebView has no Web Speech API, so we expose the system recogniser to the page. */
    private void js(final String type, final String text) {
        final String call = "window.__fahmSpeech&&window.__fahmSpeech('" + type + "'," + JSONObject.quote(text == null ? "" : text) + ")";
        ui.post(new Runnable() { @Override public void run() { if (web != null) web.evaluateJavascript(call, null); } });
    }
    private String first(android.os.Bundle b) {
        ArrayList<String> l = b == null ? null : b.getStringArrayList(SpeechRecognizer.RESULTS_RECOGNITION);
        return (l == null || l.isEmpty()) ? "" : l.get(0);
    }
    private void beginListen() {
        if (sr != null) { try { sr.destroy(); } catch (Exception ignored) { } sr = null; }
        sr = SpeechRecognizer.createSpeechRecognizer(this);
        sr.setRecognitionListener(new RecognitionListener() {
            @Override public void onReadyForSpeech(android.os.Bundle p) { }
            @Override public void onBeginningOfSpeech() { }
            @Override public void onRmsChanged(float v) { }
            @Override public void onBufferReceived(byte[] b) { }
            @Override public void onEndOfSpeech() { }
            @Override public void onEvent(int t, android.os.Bundle p) { }
            @Override public void onPartialResults(android.os.Bundle p) { String t = first(p); if (!t.isEmpty()) js("partial", t); }
            @Override public void onResults(android.os.Bundle r) { String t = first(r); if (!t.isEmpty()) js("final", t); js("end", ""); }
            @Override public void onError(int e) {
                if (e == SpeechRecognizer.ERROR_INSUFFICIENT_PERMISSIONS) js("error", "permission");
                else if (e == SpeechRecognizer.ERROR_NO_MATCH || e == SpeechRecognizer.ERROR_SPEECH_TIMEOUT || e == SpeechRecognizer.ERROR_CLIENT) js("end", "");
                else js("error", "code" + e);
            }
        });
        android.content.Intent i = new android.content.Intent(RecognizerIntent.ACTION_RECOGNIZE_SPEECH);
        i.putExtra(RecognizerIntent.EXTRA_LANGUAGE_MODEL, RecognizerIntent.LANGUAGE_MODEL_FREE_FORM);
        i.putExtra(RecognizerIntent.EXTRA_LANGUAGE, pendingLang);
        i.putExtra(RecognizerIntent.EXTRA_PARTIAL_RESULTS, true);
        i.putExtra(RecognizerIntent.EXTRA_MAX_RESULTS, 1);
        i.putExtra(RecognizerIntent.EXTRA_SPEECH_INPUT_COMPLETE_SILENCE_LENGTH_MILLIS, 3000L);
        i.putExtra(RecognizerIntent.EXTRA_SPEECH_INPUT_POSSIBLY_COMPLETE_SILENCE_LENGTH_MILLIS, 3000L);
        sr.startListening(i);
    }
    private TextToSpeech tts; private boolean ttsReady = false; private int ttsSeq = 0;
    private void ttsDone(boolean ok) { try { web.evaluateJavascript("window.__fahmSpoke&&window.__fahmSpoke(" + ok + ")", null); } catch (Exception ignored) { } }
    private void ttsSay(final String txt, final String lang, final float rate) {
        if (tts == null) {
            tts = new TextToSpeech(getApplicationContext(), new TextToSpeech.OnInitListener() { @Override public void onInit(int st) {
                ttsReady = st == TextToSpeech.SUCCESS;
                if (ttsReady) { tts.setOnUtteranceProgressListener(new UtteranceProgressListener() {
                    @Override public void onStart(String id) { }
                    @Override public void onDone(String id) { ui.post(new Runnable() { @Override public void run() { ttsDone(true); } }); }
                    @Override public void onError(String id) { ui.post(new Runnable() { @Override public void run() { ttsDone(false); } }); }
                }); }
                ttsSay(txt, lang, rate);
            } });
            return;
        }
        if (!ttsReady) { ttsDone(false); return; }
        try {
            String[] p = lang.split("-"); Locale loc = p.length > 1 ? new Locale(p[0], p[1]) : new Locale(p[0]);
            int r = tts.isLanguageAvailable(loc);
            if (r < TextToSpeech.LANG_AVAILABLE) { ttsDone(false); return; }
            tts.setLanguage(loc); tts.setSpeechRate(rate > 0 ? rate : 1.2f); tts.setPitch(1.05f);
            Bundle pa = new Bundle(); pa.putInt(TextToSpeech.Engine.KEY_PARAM_STREAM, android.media.AudioManager.STREAM_MUSIC);
            tts.speak(txt, TextToSpeech.QUEUE_FLUSH, pa, "w" + (++ttsSeq));
        } catch (Exception e) { ttsDone(false); }
    }
    private class Bridge {
        @JavascriptInterface public boolean speechAvailable() { return SpeechRecognizer.isRecognitionAvailable(MainActivity.this); }
        @JavascriptInterface public void startListen(final String lang) {
            pendingLang = (lang == null || lang.isEmpty()) ? "ar-SA" : lang;
            ui.post(new Runnable() { @Override public void run() {
                if (Build.VERSION.SDK_INT >= 23 && checkSelfPermission(Manifest.permission.RECORD_AUDIO) != PackageManager.PERMISSION_GRANTED) {
                    js("perm", ""); requestPermissions(new String[]{Manifest.permission.RECORD_AUDIO}, 77); return;
                }
                try { beginListen(); } catch (Exception e) { js("error", "start"); }
            } });
        }
        /** Background playback: keep audio running with the screen off / app minimised (foreground service). */
        @JavascriptInterface public void bg(final boolean on) {
            ui.post(new Runnable() { @Override public void run() {
                bgPlay = on;
                try {
                    Intent s = new Intent(MainActivity.this, PlayService.class);
                    if (on) {
                        if (Build.VERSION.SDK_INT >= 33 && checkSelfPermission(Manifest.permission.POST_NOTIFICATIONS) != PackageManager.PERMISSION_GRANTED) requestPermissions(new String[]{Manifest.permission.POST_NOTIFICATIONS}, 78);
                        if (Build.VERSION.SDK_INT >= 26) startForegroundService(s); else startService(s);
                    } else stopService(s);
                } catch (Exception ignored) { }
            } });
        }
        /** Fast spoken warning with the phone's own TTS engine (Hafiz mode). Returns "no" if no voice for the language. */
        @JavascriptInterface public String speak(final String txt, final String lang, final float rate) {
            ui.post(new Runnable() { @Override public void run() { ttsSay(txt, lang, rate); } });
            return "ok";
        }
        /** Update system: the app asks the site for the newest build and compares it with its own versionCode. */
        @JavascriptInterface public int appVersion() {
            try { return getPackageManager().getPackageInfo(getPackageName(), 0).versionCode; } catch (Exception e) { return 0; }
        }
        @JavascriptInterface public void notifyUpdate(final String title, final String text, final String url) {
            ui.post(new Runnable() { @Override public void run() { postUpdate(title, text, url); } });
        }
        @JavascriptInterface public void openUrl(final String url) {
            ui.post(new Runnable() { @Override public void run() { try { startActivity(new Intent(Intent.ACTION_VIEW, Uri.parse(url))); } catch (Exception ignored) { } } });
        }
        @JavascriptInterface public void stopListen() {
            ui.post(new Runnable() { @Override public void run() { if (sr != null) { try { sr.cancel(); sr.destroy(); } catch (Exception ignored) { } sr = null; } } });
        }
    }
    private String[] pendingNote = null;
    private void postUpdate(String title, String text, String url) {
        try {
            if (Build.VERSION.SDK_INT >= 33 && checkSelfPermission("android.permission.POST_NOTIFICATIONS") != PackageManager.PERMISSION_GRANTED) {
                pendingNote = new String[]{title, text, url}; requestPermissions(new String[]{"android.permission.POST_NOTIFICATIONS"}, 78); return;
            }
            android.app.NotificationManager nm = (android.app.NotificationManager) getSystemService(NOTIFICATION_SERVICE);
            android.app.Notification.Builder nb;
            if (Build.VERSION.SDK_INT >= 26) {
                nm.createNotificationChannel(new android.app.NotificationChannel("fahm_upd", "App updates", android.app.NotificationManager.IMPORTANCE_DEFAULT));
                nb = new android.app.Notification.Builder(this, "fahm_upd");
            } else nb = new android.app.Notification.Builder(this);
            int fl = Build.VERSION.SDK_INT >= 23 ? android.app.PendingIntent.FLAG_IMMUTABLE : 0;
            android.app.PendingIntent pi = android.app.PendingIntent.getActivity(this, 5, new Intent(Intent.ACTION_VIEW, Uri.parse(url)), fl | android.app.PendingIntent.FLAG_UPDATE_CURRENT);
            nb.setSmallIcon(getApplicationInfo().icon).setContentTitle(title).setContentText(text).setAutoCancel(true).setContentIntent(pi);
            nm.notify(4242, nb.build());
        } catch (Exception ignored) { }
    }
    @Override public void onRequestPermissionsResult(int code, String[] p, int[] g) {
        super.onRequestPermissionsResult(code, p, g);
        if (code == 78) { if (g.length > 0 && g[0] == PackageManager.PERMISSION_GRANTED && pendingNote != null) postUpdate(pendingNote[0], pendingNote[1], pendingNote[2]); pendingNote = null; return; }
        if (code == 77) js(g.length > 0 && g[0] == PackageManager.PERMISSION_GRANTED ? "permok" : "permno", "");
        if (code == 7701 && pendingMic != null) {
            if (g.length > 0 && g[0] == PackageManager.PERMISSION_GRANTED) pendingMic.grant(new String[]{android.webkit.PermissionRequest.RESOURCE_AUDIO_CAPTURE}); else pendingMic.deny();
            pendingMic = null;
        }
    }
    @Override protected void onDestroy() { try { if (tts != null) { tts.stop(); tts.shutdown(); } } catch (Exception ignored) { } try { stopService(new Intent(this, PlayService.class)); } catch (Exception ignored) { } if (sr != null) { try { sr.destroy(); } catch (Exception ignored) { } } super.onDestroy(); }

    /* ---- offline AI Ustad model (downloaded once, served at /models/) ---- */
    private void modelEvent(final String name, final double pct, final String st) {
        final String call = "window.__fahmModel&&window.__fahmModel(" + org.json.JSONObject.quote(name) + "," + pct + "," + org.json.JSONObject.quote(st) + ")";
        runOnUiThread(new Runnable() { @Override public void run() { if (web != null) web.evaluateJavascript(call, null); } });
    }
    class ModelBridge {
        @android.webkit.JavascriptInterface public String modelState(String name, long size) { return ModelStore.state(MainActivity.this, name, size); }
        @android.webkit.JavascriptInterface public void downloadModel(String url, String name, long size) {
            ModelStore.download(MainActivity.this, url, name, size, new ModelStore.Listener() { @Override public void on(String n, double p, String st) { modelEvent(n, p, st); } });
        }
        @android.webkit.JavascriptInterface public boolean isPlay() { return BuildConfig.PLAY; }
    }
    /* microphone for the page (AI Ustad listens through getUserMedia) */
    private android.webkit.PermissionRequest pendingMic = null;

    /** Serves files from assets with correct MIME types (woff2, json, webmanifest ...). */
    private class Handler implements WebViewAssetLoader.PathHandler {
        @Nullable @Override
        public WebResourceResponse handle(@NonNull String path) {
            try {
                if (path.isEmpty() || path.endsWith("/")) path += "index.html";
                InputStream in = getAssets().open(path);
                String ext = path.contains(".") ? path.substring(path.lastIndexOf('.') + 1).toLowerCase() : "";
                String mime;
                switch (ext) {
                    case "html": mime = "text/html"; break;
                    case "js": mime = "application/javascript"; break;
                    case "css": mime = "text/css"; break;
                    case "json": mime = "application/json"; break;
                    case "webmanifest": mime = "application/manifest+json"; break;
                    case "woff2": mime = "font/woff2"; break;
                    case "png": mime = "image/png"; break;
                    case "mp4": mime = "video/mp4"; break;
                    case "svg": mime = "image/svg+xml"; break;
                    case "mjs": mime = "application/javascript"; break;
                    case "wasm": mime = "application/wasm"; break;
                    case "webp": mime = "image/webp"; break;
                    case "mp3": mime = "audio/mpeg"; break;
                    default: mime = "application/octet-stream";
                }
                WebResourceResponse r = new WebResourceResponse(mime, "UTF-8", in);
                Map<String, String> h = new HashMap<>();
                h.put("Access-Control-Allow-Origin", "*");
                h.put("Cross-Origin-Resource-Policy", "cross-origin");
                r.setResponseHeaders(h);
                return r;
            } catch (IOException e) {
                return null;
            }
        }
    }

    @Override
    protected void onCreate(Bundle b) {
        super.onCreate(b);
        final WebViewAssetLoader loader = new WebViewAssetLoader.Builder()
                .setDomain(HOST)
                .addPathHandler("/assets/", new Handler())
                .addPathHandler("/models/", ModelStore.handler(this))
                .build();
        web = new WebView(this);
        web.setBackgroundColor(0xFF0B0F1A);
        EdgeToEdge.wrap(this, web, 0xFF0B0F1A);
        WebSettings s = web.getSettings();
        s.setJavaScriptEnabled(true);
        s.setDomStorageEnabled(true);
        s.setMediaPlaybackRequiresUserGesture(false);
        s.setAllowFileAccess(false);
        s.setMixedContentMode(WebSettings.MIXED_CONTENT_NEVER_ALLOW);
        web.addJavascriptInterface(new Bridge(), "FahmAndroid");
        web.addJavascriptInterface(new ModelBridge(), "FahmModel");
        if (BuildConfig.PLAY) s.setUserAgentString(s.getUserAgentString() + " QSPlay/1");
        web.setWebChromeClient(new WebChromeClient() {
            @Override public void onPermissionRequest(final android.webkit.PermissionRequest req) {
                runOnUiThread(new Runnable() { @Override public void run() {
                    boolean mic = false; for (String r : req.getResources()) if (android.webkit.PermissionRequest.RESOURCE_AUDIO_CAPTURE.equals(r)) mic = true;
                    if (!mic) { req.deny(); return; }
                    if (android.os.Build.VERSION.SDK_INT >= 23 && checkSelfPermission(android.Manifest.permission.RECORD_AUDIO) != android.content.pm.PackageManager.PERMISSION_GRANTED) {
                        pendingMic = req; requestPermissions(new String[]{android.Manifest.permission.RECORD_AUDIO}, 7701); return;
                    }
                    req.grant(new String[]{android.webkit.PermissionRequest.RESOURCE_AUDIO_CAPTURE});
                } });
            }
        });
        web.setWebViewClient(new WebViewClient() {
            @Nullable @Override
            public WebResourceResponse shouldInterceptRequest(WebView v, WebResourceRequest r) {
                return loader.shouldInterceptRequest(r.getUrl());
            }
            @Override
            public boolean shouldOverrideUrlLoading(WebView v, WebResourceRequest r) {
                if (HOST.equals(r.getUrl().getHost())) return false;
                try { startActivity(new Intent(Intent.ACTION_VIEW, r.getUrl())); } catch (Exception ignored) { }
                return true;
            }
        });
        if (b != null) web.restoreState(b); else web.loadUrl(START);
    }

    @Override protected void onSaveInstanceState(Bundle o) { super.onSaveInstanceState(o); web.saveState(o); }
    @Override protected void onPause() { super.onPause(); if (!bgPlay) web.onPause(); }
    @Override protected void onResume() { super.onResume(); web.onResume(); }
    @Override public void onBackPressed() {
        // let the app handle back first (close reader/sheets, previous ayah); exit only when it says so
        web.evaluateJavascript("(function(){try{return window.__fahmBack?String(window.__fahmBack()):'false'}catch(e){return 'false'}})()", new android.webkit.ValueCallback<String>() {
            @Override public void onReceiveValue(String v) { if (v == null || !v.contains("true")) finish(); }
        });
    }
}
