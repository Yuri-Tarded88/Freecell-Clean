package com.freecell.offline;

import android.content.pm.ActivityInfo;
import com.getcapacitor.Plugin;
import com.getcapacitor.PluginCall;
import com.getcapacitor.PluginMethod;
import com.getcapacitor.annotation.CapacitorPlugin;

/**
 * Lets the web app choose how the screen rotates:
 * "auto" follows the phone's rotation setting, "portrait" and "landscape" lock it.
 * Landscape uses the sensor, so it works with the phone held either way round.
 */
@CapacitorPlugin(name = "FreeCellScreen")
public class FreeCellScreenPlugin extends Plugin {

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
}
