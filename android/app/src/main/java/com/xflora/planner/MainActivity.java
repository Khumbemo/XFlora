package com.xflora.planner;

import android.os.Bundle;
import android.os.SystemClock;
import android.provider.Settings;
import android.view.MotionEvent;
import androidx.activity.OnBackPressedCallback;
import androidx.activity.EdgeToEdge;
import com.getcapacitor.BridgeActivity;

public class MainActivity extends BridgeActivity {

    private float touchX;
    private long touchAt;

    @Override
    protected void onCreate(Bundle savedInstanceState) {
        registerPlugin(XFloraNativePlugin.class);
        super.onCreate(savedInstanceState);
        EdgeToEdge.enable(this);
        // Going back must not close the app: the app itself decides (swipe = change tab).
        getOnBackPressedDispatcher().addCallback(this, new OnBackPressedCallback(true) {
            @Override
            public void handleOnBackPressed() {
                XFloraNativePlugin plugin = getBridge() == null ? null
                    : (XFloraNativePlugin) getBridge().getPlugin("XFloraNative").getInstance();
                if (plugin == null || !plugin.sendBack(swipeEdge())) moveTaskToBack(true);
            }
        });
    }

    @Override
    public boolean dispatchTouchEvent(MotionEvent event) {
        if (event.getActionMasked() == MotionEvent.ACTION_DOWN) {
            touchX = event.getX();
            touchAt = SystemClock.uptimeMillis();
        }
        return super.dispatchTouchEvent(event);
    }

    /** Which edge a back swipe started from; "" when the phone has a back button instead of gestures. */
    private String swipeEdge() {
        boolean gestures = Settings.Secure.getInt(getContentResolver(), "navigation_mode", 0) == 2;
        float width = getResources().getDisplayMetrics().widthPixels;
        boolean atEdge = touchX < width * 0.12f || touchX > width * 0.88f;
        if (!gestures || !atEdge || SystemClock.uptimeMillis() - touchAt > 3000) return "";
        return touchX < width / 2 ? "left" : "right";
    }
}
