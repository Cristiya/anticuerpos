package com.cristiya.anticuerpos;

import android.os.Bundle;
import com.getcapacitor.BridgeActivity;

public class MainActivity extends BridgeActivity {
    @Override
    public void onCreate(Bundle savedInstanceState) {
        registerPlugin(GameUpdatesPlugin.class);
        super.onCreate(savedInstanceState);
    }
}
