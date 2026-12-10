package com.xflora.planner;

import android.app.Activity;
import android.content.Context;
import android.content.Intent;
import android.os.Bundle;
import android.os.CancellationSignal;
import android.os.ParcelFileDescriptor;
import android.print.PageRange;
import android.print.PrintAttributes;
import android.print.PrintDocumentAdapter;
import android.print.PrintManager;
import androidx.activity.result.ActivityResult;
import com.getcapacitor.PluginCall;
import com.getcapacitor.JSObject;
import com.getcapacitor.Plugin;
import com.getcapacitor.PluginMethod;
import com.getcapacitor.annotation.ActivityCallback;
import com.getcapacitor.annotation.CapacitorPlugin;
import java.io.OutputStream;
import java.nio.charset.StandardCharsets;

/** Things a browser does that Android's WebView does not: saving a file and printing the page. */
@CapacitorPlugin(name = "XFloraNative")
public class XFloraNativePlugin extends Plugin {

    /** Tells the app about a back press. Returns false when no screen is listening. */
    boolean sendBack(String edge) {
        if (!hasListeners("back")) return false;
        notifyListeners("back", new JSObject().put("edge", edge));
        return true;
    }

    @PluginMethod
    public void leaveApp(PluginCall call) {
        getActivity().moveTaskToBack(true);
        call.resolve();
    }

    /** Asks where to save, then writes { name, type, text }. Resolves { saved: boolean }. */
    @PluginMethod
    public void saveFile(PluginCall call) {
        Intent intent = new Intent(Intent.ACTION_CREATE_DOCUMENT)
            .addCategory(Intent.CATEGORY_OPENABLE)
            .setType(call.getString("type", "application/octet-stream"))
            .putExtra(Intent.EXTRA_TITLE, call.getString("name", "xflora.txt"));
        try {
            startActivityForResult(call, intent, "fileChosen");
        } catch (Exception e) {
            call.reject("No app can save files on this device", e);
        }
    }

    @ActivityCallback
    private void fileChosen(PluginCall call, ActivityResult result) {
        if (call == null) return;
        Intent data = result.getData();
        if (result.getResultCode() != Activity.RESULT_OK || data == null || data.getData() == null) {
            call.resolve(new JSObject().put("saved", false));
            return;
        }
        try (OutputStream out = getContext().getContentResolver().openOutputStream(data.getData(), "w")) {
            out.write(call.getString("text", "").getBytes(StandardCharsets.UTF_8));
            out.flush();
        } catch (Exception e) {
            call.reject("Could not save the file", e);
            return;
        }
        call.resolve(new JSObject().put("saved", true));
    }

    /** Opens Android's print dialog (printer or PDF). Resolves once the dialog is closed. */
    @PluginMethod
    public void print(PluginCall call) {
        getActivity().runOnUiThread(() -> {
            PrintManager manager = (PrintManager) getActivity().getSystemService(Context.PRINT_SERVICE);
            if (manager == null) {
                call.reject("Printing is not available on this device");
                return;
            }
            String name = call.getString("name", "XFlora");
            PrintDocumentAdapter page = getBridge().getWebView().createPrintDocumentAdapter(name);
            try {
                manager.print(name, new PrintDocumentAdapter() {
                    @Override
                    public void onStart() { page.onStart(); }

                    @Override
                    public void onLayout(PrintAttributes before, PrintAttributes after, CancellationSignal cancel, LayoutResultCallback callback, Bundle extras) {
                        page.onLayout(before, after, cancel, callback, extras);
                    }

                    @Override
                    public void onWrite(PageRange[] pages, ParcelFileDescriptor out, CancellationSignal cancel, WriteResultCallback callback) {
                        page.onWrite(pages, out, cancel, callback);
                    }

                    @Override
                    public void onFinish() {
                        page.onFinish();
                        call.resolve();
                    }
                }, new PrintAttributes.Builder().build());
            } catch (Exception e) {
                call.reject("Printing is not available on this device", e);
            }
        });
    }
}
