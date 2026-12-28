package com.cristiya.anticuerpos;

import android.content.ActivityNotFoundException;
import android.content.Intent;
import android.net.Uri;
import com.getcapacitor.JSObject;
import com.getcapacitor.Plugin;
import com.getcapacitor.PluginCall;
import com.getcapacitor.PluginMethod;
import com.getcapacitor.annotation.CapacitorPlugin;
import com.google.android.play.core.appupdate.AppUpdateManagerFactory;
import com.google.android.play.core.install.model.UpdateAvailability;

/** Checks Play's actual eligibility for the installed production package. */
@CapacitorPlugin(name = "GameUpdates")
public class GameUpdatesPlugin extends Plugin {
    private static final String APP_ID = "com.cristiya.anticuerpos";

    private boolean production() {
        return APP_ID.equals(getContext().getPackageName());
    }

    private void unavailable(PluginCall call) {
        JSObject result = new JSObject();
        result.put("available", false);
        call.resolve(result);
    }

    @PluginMethod
    public void check(PluginCall call) {
        if (!production()) {
            unavailable(call);
            return;
        }
        try {
            AppUpdateManagerFactory.create(getContext()).getAppUpdateInfo()
                .addOnSuccessListener(info -> {
                    JSObject result = new JSObject();
                    boolean available = info.updateAvailability() == UpdateAvailability.UPDATE_AVAILABLE
                        && info.availableVersionCode() > 0;
                    result.put("available", available);
                    if (available) result.put("versionCode", info.availableVersionCode());
                    call.resolve(result);
                })
                .addOnFailureListener(error -> call.reject("Play update check unavailable", "CHECK_FAILED"));
        } catch (RuntimeException error) {
            call.reject("Play update check unavailable", "CHECK_FAILED");
        }
    }

    @PluginMethod
    public void openStore(PluginCall call) {
        if (!production()) {
            call.reject("Store unavailable for test package", "TEST_PACKAGE");
            return;
        }
        // Fixed URL/package: never accept a destination from JavaScript or a server.
        Intent market = new Intent(Intent.ACTION_VIEW, Uri.parse("market://details?id=" + APP_ID));
        market.setPackage("com.android.vending");
        market.addFlags(Intent.FLAG_ACTIVITY_NEW_TASK);
        try {
            getContext().startActivity(market);
            call.resolve();
        } catch (ActivityNotFoundException | SecurityException error) {
            Intent web = new Intent(Intent.ACTION_VIEW,
                Uri.parse("https://play.google.com/store/apps/details?id=" + APP_ID));
            web.addFlags(Intent.FLAG_ACTIVITY_NEW_TASK);
            try {
                getContext().startActivity(web);
                call.resolve();
            } catch (RuntimeException fallbackError) {
                call.reject("Could not open Google Play", "STORE_FAILED");
            }
        }
    }
}
