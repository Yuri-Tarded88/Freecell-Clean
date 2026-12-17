package com.freecell.offline;

import android.app.Activity;
import android.content.pm.ActivityInfo;
import android.view.Window;
import androidx.core.view.WindowCompat;
import androidx.core.view.WindowInsetsCompat;
import androidx.core.view.WindowInsetsControllerCompat;
import com.getcapacitor.Plugin;
import com.getcapacitor.PluginCall;
import com.getcapacitor.PluginMethod;
import com.getcapacitor.annotation.CapacitorPlugin;

/**
 * Screen settings for the web app:
 *  - setMode: how the screen rotates. "auto" follows the phone's rotation setting, "portrait" and "landscape"
 *    lock it. Landscape uses the sensor, so it works with the phone held either way round.
 *  - setFullscreen: hides the status bar and navigation buttons; a swipe from the edge shows them briefly.
 */
@CapacitorPlugin(name = "FreeCellScreen")
public class FreeCellScreenPlugin extends Plugin {

    /** Remembered so MainActivity can hide the bars again whenever the window regains focus. */
    static volatile boolean fullscreen = false;

    @PluginMethod
    public void setMode(final PluginCall call) {
        final String mode = call.getString("mode", "auto");
        getActivity().runOnUiThread(new Runnable() {
            @Override
            public void run() {
                int orientation = ActivityInfo.SCREEN_ORIENTATION_UNSPECIFIED;
                if ("landscape".equals(mode)) {
                    orientation = ActivityInfo.SCREEN_ORIENTATION_SENSOR_LANDSCAPE;
                } else if ("portrait".equals(mode)) {
                    orientation = ActivityInfo.SCREEN_ORIENTATION_PORTRAIT;
                }
                getActivity().setRequestedOrientation(orientation);
                call.resolve();
            }
        });
    }

    @PluginMethod
    public void setFullscreen(final PluginCall call) {
        final boolean enabled = !Boolean.FALSE.equals(call.getBoolean("enabled", Boolean.TRUE));
        getActivity().runOnUiThread(new Runnable() {
            @Override
            public void run() {
                fullscreen = enabled;
                applyFullscreen(getActivity());
                call.resolve();
            }
        });
    }

    /** Hides or shows the system bars to match the current setting. Call on the UI thread. */
    static void applyFullscreen(Activity activity) {
        Window window = activity.getWindow();
        WindowInsetsControllerCompat controller = WindowCompat.getInsetsController(window, window.getDecorView());
        if (fullscreen) {
            controller.setSystemBarsBehavior(WindowInsetsControllerCompat.BEHAVIOR_SHOW_TRANSIENT_BARS_BY_SWIPE);
            controller.hide(WindowInsetsCompat.Type.systemBars());
        } else {
            controller.show(WindowInsetsCompat.Type.systemBars());
        }
    }
}
