package info.quranicscience.qaida;

import android.app.Activity;
import android.os.Build;
import android.view.View;
import android.view.WindowInsets;
import android.widget.FrameLayout;

/** Android 15+ draws apps under the status and navigation bars; keep the page clear of them (and of the keyboard). */
final class EdgeToEdge {
    private EdgeToEdge() { }
    static FrameLayout wrap(final Activity a, View content, int bg) {
        final FrameLayout root = new FrameLayout(a);
        root.setBackgroundColor(bg);
        root.addView(content, new FrameLayout.LayoutParams(-1, -1));
        a.setContentView(root);
        if (Build.VERSION.SDK_INT >= 30) a.getWindow().setDecorFitsSystemWindows(false);
        else a.getWindow().getDecorView().setSystemUiVisibility(View.SYSTEM_UI_FLAG_LAYOUT_STABLE | View.SYSTEM_UI_FLAG_LAYOUT_FULLSCREEN | View.SYSTEM_UI_FLAG_LAYOUT_HIDE_NAVIGATION);
        if (Build.VERSION.SDK_INT >= 21) {
            a.getWindow().setStatusBarColor(0); a.getWindow().setNavigationBarColor(0);
        }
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
        /* Android 13+ "predictive back": route the back gesture to the activity's own back logic */
        if (Build.VERSION.SDK_INT >= 33) {
            a.getOnBackInvokedDispatcher().registerOnBackInvokedCallback(android.window.OnBackInvokedDispatcher.PRIORITY_DEFAULT,
                new android.window.OnBackInvokedCallback() { @Override public void onBackInvoked() { a.onBackPressed(); } });
        }
        return root;
    }
}
