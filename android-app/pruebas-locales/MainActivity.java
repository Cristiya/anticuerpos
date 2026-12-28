package com.cristiya.anticuerpos.pruebas.local;

import android.app.Activity;
import android.app.AlertDialog;
import android.os.Bundle;
import android.net.Uri;
import android.graphics.Color;
import android.webkit.*;
import android.widget.FrameLayout;
import java.io.*;
import java.util.*;
import java.util.regex.*;

/**
 * Standalone offline playtest harness, NOT the production Capacitor app.
 * Only bundled game assets are served, under a fixed HTTPS origin.
 */
public final class MainActivity extends Activity {
    private static final String ORIGIN = "https://localhost/";
    private WebView web;

    @Override public void onCreate(Bundle state) {
        super.onCreate(state);
        FrameLayout root = new FrameLayout(this);
        root.setBackgroundColor(Color.rgb(3,42,17));
        root.setOnApplyWindowInsetsListener((view, inset) -> {
            view.setPadding(inset.getSystemWindowInsetLeft(), inset.getSystemWindowInsetTop(),
                inset.getSystemWindowInsetRight(), inset.getSystemWindowInsetBottom());
            return inset;
        });
        web = new WebView(this);
        web.setBackgroundColor(Color.WHITE);
        WebSettings settings = web.getSettings();
        settings.setJavaScriptEnabled(true);
        settings.setDomStorageEnabled(true);
        settings.setAllowFileAccess(false);
        settings.setAllowContentAccess(false);
        settings.setMixedContentMode(WebSettings.MIXED_CONTENT_NEVER_ALLOW);
        settings.setMediaPlaybackRequiresUserGesture(true);
        settings.setSupportMultipleWindows(false);
        web.setWebChromeClient(new WebChromeClient());
        web.setWebViewClient(new WebViewClient() {
            @Override public boolean shouldOverrideUrlLoading(WebView view, WebResourceRequest request) {
                return !local(request.getUrl());
            }
            @Override public WebResourceResponse shouldInterceptRequest(WebView view, WebResourceRequest request) {
                return asset(request);
            }
        });
        root.addView(web, new FrameLayout.LayoutParams(-1,-1));
        setContentView(root);
        root.requestApplyInsets();
        web.loadUrl(ORIGIN);
    }

    private boolean local(Uri u) {
        return "https".equals(u.getScheme()) && "localhost".equals(u.getHost())
            && (u.getPort() == -1 || u.getPort() == 443) && u.getUserInfo() == null;
    }

    private WebResourceResponse error(int code, String message) {
        return new WebResourceResponse("text/plain","UTF-8",code,message,
            Collections.emptyMap(),new ByteArrayInputStream(new byte[0]));
    }

    private String mime(String path) {
        if (path.endsWith(".html")) return "text/html";
        if (path.endsWith(".js")) return "application/javascript";
        if (path.endsWith(".css")) return "text/css";
        if (path.endsWith(".png")) return "image/png";
        if (path.endsWith(".svg")) return "image/svg+xml";
        if (path.endsWith(".mp3")) return "audio/mpeg";
        if (path.endsWith(".webmanifest")) return "application/manifest+json";
        return "application/octet-stream";
    }

    private WebResourceResponse asset(WebResourceRequest request) {
        if (!local(request.getUrl())) return error(403,"Forbidden");
        if (!"GET".equals(request.getMethod()) && !"HEAD".equals(request.getMethod()))
            return error(405,"Method Not Allowed");
        String path = request.getUrl().getPath();
        if (path == null || "/".equals(path)) path = "/index.html";
        if (!path.matches("/[A-Za-z0-9_./-]+") || path.contains("..")) return error(403,"Forbidden");
        try (InputStream in = getAssets().open("public" + path);
             ByteArrayOutputStream bytes = new ByteArrayOutputStream()) {
            byte[] chunk = new byte[16384];
            int n;
            while ((n = in.read(chunk)) != -1) bytes.write(chunk,0,n);
            byte[] data = bytes.toByteArray();
            String type = mime(path);
            String charset = type.startsWith("text/") || type.contains("javascript") || type.contains("json") || type.contains("svg") ? "UTF-8" : null;
            HashMap<String,String> headers = new HashMap<>();
            headers.put("Cache-Control","no-store");
            headers.put("X-Content-Type-Options","nosniff");
            int start=0,end=data.length-1, status=200;
            if ("audio/mpeg".equals(type)) {
                headers.put("Accept-Ranges","bytes");
                String range=null;
                for(Map.Entry<String,String> entry:request.getRequestHeaders().entrySet())
                    if("Range".equalsIgnoreCase(entry.getKey())) range=entry.getValue();
                if(range!=null) {
                    Matcher m=Pattern.compile("^bytes=(\\d*)-(\\d*)$").matcher(range);
                    try {
                        if(!m.matches() || (m.group(1).isEmpty() && m.group(2).isEmpty())) throw new IllegalArgumentException();
                        if(m.group(1).isEmpty()) {
                            long suffix=Long.parseLong(m.group(2));
                            if(suffix<=0) throw new IllegalArgumentException();
                            start=(int)Math.max(0,data.length-suffix);
                        } else {
                            long first=Long.parseLong(m.group(1)),last=m.group(2).isEmpty()?end:Long.parseLong(m.group(2));
                            if(first<0 || first>=data.length || last<first) throw new IllegalArgumentException();
                            start=(int)first;end=(int)Math.min(end,last);
                        }
                        status=206;
                        headers.put("Content-Range","bytes "+start+"-"+end+"/"+data.length);
                    } catch(IllegalArgumentException ex) {
                        headers.put("Content-Range","bytes */"+data.length);
                        return new WebResourceResponse(type,null,416,"Range Not Satisfiable",headers,new ByteArrayInputStream(new byte[0]));
                    }
                }
            }
            int length=end-start+1;
            headers.put("Content-Length",Integer.toString(length));
            InputStream response = "HEAD".equals(request.getMethod()) ? new ByteArrayInputStream(new byte[0])
                : new ByteArrayInputStream(data,start,length);
            return new WebResourceResponse(type,charset,status,status==206?"Partial Content":"OK",headers,response);
        } catch(IOException ex) { return error(404,"Not Found"); }
    }

    @Override protected void onPause() { if(web!=null) web.onPause(); super.onPause(); }
    @Override protected void onResume() { super.onResume(); if(web!=null) web.onResume(); }
    @Override protected void onDestroy() { if(web!=null){web.destroy();web=null;}super.onDestroy(); }
    @Override public void onBackPressed() {
        new AlertDialog.Builder(this).setTitle("Anticuerpos Pruebas")
            .setMessage("¿Quieres cerrar el juego?")
            .setNegativeButton(android.R.string.cancel,null)
            .setPositiveButton(android.R.string.ok,(d,w)->finish()).show();
    }
}
