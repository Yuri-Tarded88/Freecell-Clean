package com.freecell.offline;

import android.os.Bundle;
import com.getcapacitor.BridgeActivity;

public class MainActivity extends BridgeActivity {
    @Override
    public void onCreate(Bundle savedInstanceState) {
        registerPlugin(FreeCellScreenPlugin.class);
        super.onCreate(savedInstanceState);
    }

    /** After a dialog, the notification shade or another app, bring the bars back to their hidden state. */
    @Override
    public void onWindowFocusChanged(boolean hasFocus) {
        super.onWindowFocusChanged(hasFocus);
        if (hasFocus && FreeCellScreenPlugin.fullscreen) {
            FreeCellScreenPlugin.applyFullscreen(this);
        }
    }
}
