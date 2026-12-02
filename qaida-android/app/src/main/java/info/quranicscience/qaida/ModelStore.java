package info.quranicscience.qaida;

import android.content.Context;
import android.webkit.WebResourceResponse;

import androidx.annotation.NonNull;
import androidx.annotation.Nullable;
import androidx.webkit.WebViewAssetLoader;

import java.io.File;
import java.io.FileInputStream;
import java.io.FileOutputStream;
import java.io.IOException;
import java.io.InputStream;
import java.io.OutputStream;
import java.net.HttpURLConnection;
import java.net.URL;
import java.util.HashMap;
import java.util.Map;
import java.util.Set;
import java.util.concurrent.ConcurrentHashMap;

/** Offline speech-model files: downloaded once into the app's private storage and served to the page at /models/. */
final class ModelStore {
    interface Listener { void on(String name, double pct, String state); }
    private static final Set<String> RUNNING = ConcurrentHashMap.newKeySet();
    private ModelStore() { }

    static File dir(Context c) { File d = new File(c.getFilesDir(), "models"); if (!d.exists()) d.mkdirs(); return d; }
    /** name may contain sub-folders (wbase/onnx/x.onnx) but never "..". */
    static File file(Context c, String name) {
        String n = name.replace("\\", "/").replace("..", "");
        while (n.startsWith("/")) n = n.substring(1);
        return new File(dir(c), n);
    }
    static String state(Context c, String name, long size) {
        File f = file(c, name);
        if (f.isFile() && (size <= 0 || f.length() == size)) return "ready";
        return RUNNING.contains(name) ? "downloading" : "none";
    }
    static void download(final Context c, final String url, final String name, final long size, final Listener l) {
        if (!RUNNING.add(name)) return;
        new Thread(new Runnable() { @Override public void run() {
            File dst = file(c, name), part = new File(dst.getPath() + ".part");
            File pd = dst.getParentFile(); if (pd != null && !pd.exists()) pd.mkdirs();
            try {
                String u = url; HttpURLConnection con = null; int code = 0;
                for (int hop = 0; hop < 8; hop++) {
                    con = (HttpURLConnection) new URL(u).openConnection();
                    con.setInstanceFollowRedirects(false); con.setConnectTimeout(20000); con.setReadTimeout(40000);
                    long have = part.exists() ? part.length() : 0;
                    if (have > 0) con.setRequestProperty("Range", "bytes=" + have + "-");
                    code = con.getResponseCode();
                    if (code >= 300 && code < 400) { u = new URL(new URL(u), con.getHeaderField("Location")).toString(); con.disconnect(); continue; }
                    break;
                }
                if (code == 416) { part.delete(); throw new IOException("range"); }
                if (code != 200 && code != 206) throw new IOException("http " + code);
                boolean append = code == 206;
                long done = append ? part.length() : 0;
                long total = size > 0 ? size : done + con.getContentLength();
                InputStream in = con.getInputStream(); OutputStream out = new FileOutputStream(part, append);
                byte[] buf = new byte[1 << 16]; int n; long lastT = 0;
                while ((n = in.read(buf)) > 0) {
                    out.write(buf, 0, n); done += n;
                    long t = System.currentTimeMillis();
                    if (t - lastT > 350) { lastT = t; l.on(name, total > 0 ? done * 100.0 / total : 0, "run"); }
                }
                out.close(); in.close(); con.disconnect();
                if (size > 0 && part.length() != size) { part.delete(); throw new IOException("size"); }
                if (dst.exists()) dst.delete();
                if (!part.renameTo(dst)) throw new IOException("rename");
                RUNNING.remove(name); l.on(name, 100, "done");
            } catch (Exception e) { RUNNING.remove(name); l.on(name, 0, "error"); }
        } }).start();
    }
    static WebViewAssetLoader.PathHandler handler(final Context c) {
        return new WebViewAssetLoader.PathHandler() {
            @Nullable @Override public WebResourceResponse handle(@NonNull String path) {
                try {
                    File f = file(c, path);
                    if (!f.isFile()) return null;
                    String mime = path.endsWith(".json") ? "application/json" : path.endsWith(".txt") ? "text/plain" : "application/octet-stream";
                    WebResourceResponse r = new WebResourceResponse(mime, null, new FileInputStream(f));
                    Map<String, String> h = new HashMap<>();
                    h.put("Access-Control-Allow-Origin", "*"); h.put("Cross-Origin-Resource-Policy", "cross-origin");
                    h.put("Content-Length", String.valueOf(f.length())); h.put("Cache-Control", "no-store");
                    r.setResponseHeaders(h); return r;
                } catch (Exception e) { return null; }
            }
        };
    }
}
