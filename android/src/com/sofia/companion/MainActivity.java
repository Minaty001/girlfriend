package com.sofia.companion;

import android.Manifest;
import android.app.Activity;
import android.app.ActivityManager;
import android.content.Context;
import android.content.Intent;
import android.content.pm.PackageManager;
import android.content.res.AssetManager;
import android.graphics.Bitmap;
import android.graphics.BitmapFactory;
import android.graphics.BitmapShader;
import android.graphics.Canvas;
import android.graphics.Paint;
import android.graphics.RectF;
import android.graphics.Shader;
import android.net.Uri;
import android.os.Bundle;
import android.os.Handler;
import android.os.Looper;
import android.speech.RecognitionListener;
import android.speech.RecognizerIntent;
import android.speech.SpeechRecognizer;
import android.speech.tts.TextToSpeech;
import android.speech.tts.UtteranceProgressListener;
import android.util.Base64;
import android.view.WindowManager;
import android.webkit.JavascriptInterface;
import android.webkit.PermissionRequest;
import android.webkit.ValueCallback;
import android.webkit.WebChromeClient;
import android.webkit.WebResourceRequest;
import android.webkit.WebResourceResponse;
import android.webkit.WebSettings;
import android.webkit.WebView;
import android.webkit.WebViewClient;

import org.json.JSONObject;

import java.io.ByteArrayInputStream;
import java.io.IOException;
import java.io.InputStream;
import java.util.ArrayList;
import java.util.HashMap;
import java.util.List;
import java.util.Locale;
import java.util.Map;

public class MainActivity extends Activity {
    private static final String APP_HOST = "appassets.androidplatform.net";
    private static final String APP_ORIGIN = "https://" + APP_HOST;
    private static final int FILE_CHOOSER_REQ = 1001;
    private static final int PERMISSION_REQ = 1002;
    private static final int AUDIO_PERMISSION_REQ = 1003;

    private WebView webView;
    private ValueCallback<Uri[]> filePathCallback;
    private PermissionRequest pendingWebPermission;
    private TextToSpeech nativeTts;
    private boolean nativeTtsReady = false;
    private SpeechRecognizer speechRecognizer;
    private boolean speechResetNeeded = false;
    private final Handler mainHandler = new Handler(Looper.getMainLooper());
    private volatile long listenSessionCounter = 0;

    @Override
    protected void onCreate(Bundle savedInstanceState) {
        super.onCreate(savedInstanceState);
        getWindow().addFlags(WindowManager.LayoutParams.FLAG_DRAWS_SYSTEM_BAR_BACKGROUNDS);

        webView = new WebView(this);
        setContentView(webView);

        WebSettings settings = webView.getSettings();
        settings.setJavaScriptEnabled(true);
        settings.setDomStorageEnabled(true);
        settings.setDatabaseEnabled(true);
        settings.setAllowFileAccess(false);
        settings.setAllowContentAccess(true);
        settings.setMediaPlaybackRequiresUserGesture(false);
        settings.setMixedContentMode(WebSettings.MIXED_CONTENT_COMPATIBILITY_MODE);
        settings.setLoadWithOverviewMode(true);
        settings.setUseWideViewPort(true);

        webView.addJavascriptInterface(new SofiaBridge(), "SofiaAndroid");

        nativeTts = new TextToSpeech(this, new TextToSpeech.OnInitListener() {
            @Override
            public void onInit(int status) {
                if (status == TextToSpeech.SUCCESS) {
                    Locale inLocale = Locale.forLanguageTag("en-IN");
                    int avail = nativeTts.isLanguageAvailable(inLocale);
                    nativeTts.setLanguage(avail >= TextToSpeech.LANG_AVAILABLE ? inLocale : Locale.ENGLISH);
                    nativeTts.setPitch(1.12f);
                    nativeTts.setSpeechRate(1.03f);
                    nativeTtsReady = true;
                    nativeTts.setOnUtteranceProgressListener(new UtteranceProgressListener() {
                        @Override
                        public void onStart(String utteranceId) {}

                        @Override
                        public void onDone(String utteranceId) {
                            dispatchJs("window.__onNativeTtsDone && window.__onNativeTtsDone();");
                        }

                        @Override
                        public void onError(String utteranceId) {
                            dispatchJs("window.__onNativeTtsDone && window.__onNativeTtsDone();");
                        }
                    });
                }
            }
        });

        webView.setWebViewClient(new WebViewClient() {
            @Override
            public void onPageStarted(WebView view, String url, android.graphics.Bitmap favicon) {
                super.onPageStarted(view, url, favicon);
                view.evaluateJavascript("window.SOFIA_APK = true;", null);
            }

            @Override
            public WebResourceResponse shouldInterceptRequest(WebView view, WebResourceRequest request) {
                Uri uri = request.getUrl();
                if (uri != null && APP_HOST.equals(uri.getHost())) {
                    return serveLocalAsset(uri.getPath());
                }
                return super.shouldInterceptRequest(view, request);
            }

            @Override
            public boolean shouldOverrideUrlLoading(WebView view, String url) {
                if (url != null && !url.equals(APP_ORIGIN) && !url.startsWith(APP_ORIGIN + "/")) {
                    try {
                        Intent intent = new Intent(Intent.ACTION_VIEW, Uri.parse(url));
                        startActivity(intent);
                    } catch (Exception ignored) {}
                    return true;
                }
                return false;
            }
        });

        webView.setWebChromeClient(new WebChromeClient() {
            @Override
            public boolean onShowFileChooser(WebView view, ValueCallback<Uri[]> callback, FileChooserParams params) {
                if (filePathCallback != null) {
                    try { filePathCallback.onReceiveValue(null); } catch (Exception ignored) {}
                }
                filePathCallback = callback;
                try {
                    Intent intent = params != null ? params.createIntent() : new Intent(Intent.ACTION_GET_CONTENT);
                    if (intent.getAction() == null) intent.setAction(Intent.ACTION_GET_CONTENT);
                    intent.addCategory(Intent.CATEGORY_OPENABLE);
                    String[] acceptTypes = params != null ? params.getAcceptTypes() : null;
                    boolean forceWildcard = intent.getType() == null || intent.getType().isEmpty();
                    if (!forceWildcard && acceptTypes != null) {
                        for (String t : acceptTypes) {
                            if (t != null && (t.contains(".gguf") || t.equals("*") || t.equals("*/*") || t.equals("application/octet-stream"))) {
                                forceWildcard = true;
                                break;
                            }
                        }
                    }
                    if (forceWildcard) {
                        intent.setType("*/*");
                    }
                    startActivityForResult(Intent.createChooser(intent, "Select File"), FILE_CHOOSER_REQ);
                    return true;
                } catch (Exception e) {
                    if (filePathCallback != null) {
                        try { filePathCallback.onReceiveValue(null); } catch (Exception ignored) {}
                        filePathCallback = null;
                    }
                    return false;
                }
            }

            @Override
            public void onPermissionRequest(final PermissionRequest request) {
                runOnUiThread(new Runnable() {
                    @Override
                    public void run() {
                        String[] resources = request.getResources();
                        List<String> toRequest = new ArrayList<>();
                        for (String r : resources) {
                            if (PermissionRequest.RESOURCE_VIDEO_CAPTURE.equals(r)
                                    && checkSelfPermission(Manifest.permission.CAMERA) != PackageManager.PERMISSION_GRANTED) {
                                toRequest.add(Manifest.permission.CAMERA);
                            }
                            if (PermissionRequest.RESOURCE_AUDIO_CAPTURE.equals(r)
                                    && checkSelfPermission(Manifest.permission.RECORD_AUDIO) != PackageManager.PERMISSION_GRANTED) {
                                toRequest.add(Manifest.permission.RECORD_AUDIO);
                            }
                        }
                        if (!toRequest.isEmpty()) {
                            if (pendingWebPermission != null) {
                                try { pendingWebPermission.deny(); } catch (Exception ignored) {}
                            }
                            pendingWebPermission = request;
                            requestPermissions(toRequest.toArray(new String[0]), PERMISSION_REQ);
                        } else {
                            request.grant(resources);
                        }
                    }
                });
            }
        });

        webView.loadUrl(APP_ORIGIN + "/index.html");
    }

    private WebResourceResponse serveLocalAsset(String rawPath) {
        String path = (rawPath == null || rawPath.equals("/") || rawPath.isEmpty()) ? "index.html" : rawPath;
        if (path.startsWith("/")) path = path.substring(1);
        int qIdx = path.indexOf('?');
        if (qIdx >= 0) path = path.substring(0, qIdx);

        AssetManager am = getAssets();
        try {
            InputStream is = am.open("www/" + path);
            String mime = guessMimeType(path);
            Map<String, String> headers = new HashMap<>();
            headers.put("Access-Control-Allow-Origin", "*");
            headers.put("Cache-Control", "no-cache");
            return new WebResourceResponse(mime, "UTF-8", 200, "OK", headers, is);
        } catch (IOException e) {
            return new WebResourceResponse(
                "text/plain",
                "UTF-8",
                404,
                "Not Found",
                null,
                new ByteArrayInputStream("Not found".getBytes())
            );
        }
    }

    private String guessMimeType(String path) {
        String lower = path.toLowerCase();
        if (lower.endsWith(".html")) return "text/html";
        if (lower.endsWith(".css")) return "text/css";
        if (lower.endsWith(".js") || lower.endsWith(".mjs")) return "application/javascript";
        if (lower.endsWith(".wasm")) return "application/wasm";
        if (lower.endsWith(".json")) return "application/json";
        if (lower.endsWith(".jpg") || lower.endsWith(".jpeg")) return "image/jpeg";
        if (lower.endsWith(".png")) return "image/png";
        if (lower.endsWith(".svg")) return "image/svg+xml";
        return "application/octet-stream";
    }

    @Override
    protected void onActivityResult(int requestCode, int resultCode, Intent data) {
        if (requestCode == FILE_CHOOSER_REQ) {
            if (filePathCallback != null) {
                Uri[] result = null;
                try {
                    if (resultCode == RESULT_OK && data != null) {
                        result = WebChromeClient.FileChooserParams.parseResult(resultCode, data);
                        if (result == null && data.getData() != null) {
                            result = new Uri[]{data.getData()};
                        }
                    }
                } catch (Exception ignored) {
                    result = null;
                }
                filePathCallback.onReceiveValue(result);
                filePathCallback = null;
            }
            return;
        }
        super.onActivityResult(requestCode, resultCode, data);
    }

    @Override
    public void onRequestPermissionsResult(int requestCode, String[] permissions, int[] grantResults) {
        if (requestCode == AUDIO_PERMISSION_REQ) {
            final boolean granted = grantResults.length > 0 && grantResults[0] == PackageManager.PERMISSION_GRANTED;
            dispatchJs("window.__onNativeAudioPermission && window.__onNativeAudioPermission(" + granted + ");");
            return;
        }
        if (requestCode == PERMISSION_REQ && pendingWebPermission != null) {
            boolean allGranted = grantResults.length > 0;
            for (int res : grantResults) {
                if (res != PackageManager.PERMISSION_GRANTED) {
                    allGranted = false;
                    break;
                }
            }
            if (allGranted) {
                pendingWebPermission.grant(pendingWebPermission.getResources());
            } else {
                pendingWebPermission.deny();
            }
            pendingWebPermission = null;
            return;
        }
        super.onRequestPermissionsResult(requestCode, permissions, grantResults);
    }

    @Override
    public void onBackPressed() {
        if (webView != null && webView.canGoBack()) {
            webView.goBack();
        } else {
            super.onBackPressed();
        }
    }

    @Override
    protected void onDestroy() {
        try {
            if (speechRecognizer != null) {
                speechRecognizer.destroy();
                speechRecognizer = null;
            }
            if (nativeTts != null) {
                nativeTts.stop();
                nativeTts.shutdown();
                nativeTts = null;
            }
        } catch (Exception ignored) {}
        super.onDestroy();
    }

    private void dispatchJs(final String js) {
        if (webView == null) return;
        runOnUiThread(new Runnable() {
            @Override
            public void run() {
                if (webView != null) {
                    webView.evaluateJavascript(js, null);
                }
            }
        });
    }

    // --- Dynamic Identity Bridge (Updates Android Recents Task Title & Circular Photo Icon) ---
    private Bitmap decodeAvatarBitmap(String avatarDataUrl) {
        Bitmap raw = null;
        try {
            if (avatarDataUrl != null && avatarDataUrl.startsWith("data:image")) {
                int commaIdx = avatarDataUrl.indexOf(',');
                if (commaIdx > 0) {
                    byte[] decoded = Base64.decode(avatarDataUrl.substring(commaIdx + 1), Base64.DEFAULT);
                    raw = BitmapFactory.decodeByteArray(decoded, 0, decoded.length);
                }
            }
            if (raw == null) {
                InputStream is = getAssets().open("www/sofia_avatar.jpg");
                raw = BitmapFactory.decodeStream(is);
                is.close();
            }
        } catch (Exception ignored) {}
        if (raw == null) return null;

        int size = 192;
        int minDim = Math.min(raw.getWidth(), raw.getHeight());
        int xOff = Math.max(0, (raw.getWidth() - minDim) / 2);
        int yOff = Math.max(0, (raw.getHeight() - minDim) / 2);
        Bitmap square = Bitmap.createBitmap(raw, xOff, yOff, minDim, minDim);
        Bitmap scaled = Bitmap.createScaledBitmap(square, size, size, true);
        Bitmap circle = Bitmap.createBitmap(size, size, Bitmap.Config.ARGB_8888);
        Canvas canvas = new Canvas(circle);
        Paint paint = new Paint(Paint.ANTI_ALIAS_FLAG);
        paint.setShader(new BitmapShader(scaled, Shader.TileMode.CLAMP, Shader.TileMode.CLAMP));
        canvas.drawOval(new RectF(0, 0, size, size), paint);
        return circle;
    }

    public class SofiaBridge {
        @JavascriptInterface
        public void updateTaskIdentity(final String customName, final String avatarDataUrl) {
            final String label = (customName == null || customName.trim().isEmpty()) ? "Sofia" : customName.trim();
            runOnUiThread(new Runnable() {
                @Override
                public void run() {
                    try {
                        Bitmap bmp = decodeAvatarBitmap(avatarDataUrl);
                        setTaskDescription(new ActivityManager.TaskDescription(label, bmp));
                    } catch (Exception ignored) {}
                }
            });
        }

        @JavascriptInterface
        public String getVoiceCapabilities() {
            boolean hasMic = checkSelfPermission(Manifest.permission.RECORD_AUDIO) == PackageManager.PERMISSION_GRANTED;
            boolean sttAvailable = SpeechRecognizer.isRecognitionAvailable(MainActivity.this);
            return "{\"micPermission\":" + hasMic + ",\"speechAvailable\":" + sttAvailable + ",\"ttsReady\":" + nativeTtsReady + "}";
        }

        @JavascriptInterface
        public boolean ensureMicPermission() {
            if (checkSelfPermission(Manifest.permission.RECORD_AUDIO) == PackageManager.PERMISSION_GRANTED) {
                return true;
            }
            runOnUiThread(new Runnable() {
                @Override
                public void run() {
                    requestPermissions(new String[]{Manifest.permission.RECORD_AUDIO}, AUDIO_PERMISSION_REQ);
                }
            });
            return false;
        }

        @JavascriptInterface
        public boolean speakNative(final String text) {
            return speakNative(text, 1.12f, "en-IN");
        }

        @JavascriptInterface
        public boolean speakNative(final String text, final float pitch, final String langTag) {
            if (!nativeTtsReady || nativeTts == null || text == null || text.trim().isEmpty()) return false;
            listenSessionCounter++;
            final float clampedPitch = Math.max(0.5f, Math.min(1.8f, pitch));
            final String resolvedTag = (langTag != null && !langTag.trim().isEmpty()) ? langTag.trim() : "en-IN";
            runOnUiThread(new Runnable() {
                @Override
                public void run() {
                    try {
                        if (speechRecognizer != null) {
                            speechRecognizer.cancel();
                        }
                        Locale target = Locale.forLanguageTag(resolvedTag);
                        int avail = nativeTts.isLanguageAvailable(target);
                        if (avail >= TextToSpeech.LANG_AVAILABLE) {
                            nativeTts.setLanguage(target);
                        } else {
                            Locale fallback = Locale.forLanguageTag("en-IN");
                            nativeTts.setLanguage(
                                nativeTts.isLanguageAvailable(fallback) >= TextToSpeech.LANG_AVAILABLE
                                    ? fallback
                                    : Locale.ENGLISH
                            );
                        }
                        nativeTts.setPitch(clampedPitch);
                        int res = nativeTts.speak(text, TextToSpeech.QUEUE_FLUSH, null, "sofia_call_" + System.currentTimeMillis());
                        if (res == TextToSpeech.ERROR) {
                            dispatchJs("window.__onNativeTtsDone && window.__onNativeTtsDone();");
                        }
                    } catch (Exception e) {
                        dispatchJs("window.__onNativeTtsDone && window.__onNativeTtsDone();");
                    }
                }
            });
            return true;
        }

        @JavascriptInterface
        public void stopSpeakNative() {
            runOnUiThread(new Runnable() {
                @Override
                public void run() {
                    try {
                        if (nativeTts != null) nativeTts.stop();
                    } catch (Exception ignored) {}
                }
            });
        }

        @JavascriptInterface
        public String startNativeListen() {
            return startNativeListen("en-IN");
        }

        @JavascriptInterface
        public String startNativeListen(final String langTag) {
            if (checkSelfPermission(Manifest.permission.RECORD_AUDIO) != PackageManager.PERMISSION_GRANTED) {
                dispatchJs("window.__onNativeSpeechStatus && window.__onNativeSpeechStatus('permission_needed');");
                runOnUiThread(new Runnable() {
                    @Override
                    public void run() {
                        requestPermissions(new String[]{Manifest.permission.RECORD_AUDIO}, AUDIO_PERMISSION_REQ);
                    }
                });
                return "permission_needed";
            }
            if (!SpeechRecognizer.isRecognitionAvailable(MainActivity.this)) {
                dispatchJs("window.__onNativeSpeechStatus && window.__onNativeSpeechStatus('unavailable');");
                return "unavailable";
            }
            final long mySession = ++listenSessionCounter;
            final String resolvedLang = (langTag != null && !langTag.trim().isEmpty()) ? langTag.trim() : "en-IN";
            runOnUiThread(new Runnable() {
                @Override
                public void run() {
                    if (mySession != listenSessionCounter) return;
                    long startDelayMs = 0L;
                    if (speechResetNeeded && speechRecognizer != null) {
                        try { speechRecognizer.destroy(); } catch (Exception ignored) {}
                        speechRecognizer = null;
                        speechResetNeeded = false;
                        startDelayMs = 160L;
                    } else if (speechRecognizer != null) {
                        try { speechRecognizer.cancel(); } catch (Exception ignored) {}
                    }

                    final Runnable beginListen = new Runnable() {
                        @Override
                        public void run() {
                            if (mySession != listenSessionCounter) return;
                            try {
                                if (speechRecognizer == null) {
                                    speechRecognizer = SpeechRecognizer.createSpeechRecognizer(MainActivity.this);
                                }
                                speechRecognizer.setRecognitionListener(new RecognitionListener() {
                                    private boolean delivered = false;

                                    @Override public void onReadyForSpeech(Bundle params) {
                                        if (mySession != listenSessionCounter) return;
                                        dispatchJs("window.__onNativeSpeechState && window.__onNativeSpeechState('listening');");
                                    }
                                    @Override public void onBeginningOfSpeech() {}
                                    @Override public void onRmsChanged(float rmsdB) {
                                        if (mySession != listenSessionCounter) return;
                                        int lvl = Math.max(0, Math.min(100, (int) ((rmsdB + 2f) * 8f)));
                                        dispatchJs("window.__onNativeMicLevel && window.__onNativeMicLevel(" + lvl + ");");
                                    }
                                    @Override public void onBufferReceived(byte[] buffer) {}
                                    @Override public void onEndOfSpeech() {
                                        if (mySession != listenSessionCounter) return;
                                        dispatchJs("window.__onNativeSpeechState && window.__onNativeSpeechState('processing');");
                                    }
                                    @Override public void onError(int error) {
                                        if (mySession != listenSessionCounter || delivered) return;
                                        if (error == SpeechRecognizer.ERROR_CLIENT || error == SpeechRecognizer.ERROR_RECOGNIZER_BUSY || error == SpeechRecognizer.ERROR_INSUFFICIENT_PERMISSIONS) {
                                            speechResetNeeded = true;
                                        }
                                        dispatchJs("window.__onNativeSpeechError && window.__onNativeSpeechError(" + error + ");");
                                    }
                                    @Override public void onResults(Bundle results) {
                                        if (mySession != listenSessionCounter || delivered) return;
                                        delivered = true;
                                        ArrayList<String> matches = results != null ? results.getStringArrayList(SpeechRecognizer.RESULTS_RECOGNITION) : null;
                                        if (matches != null && !matches.isEmpty() && matches.get(0) != null && !matches.get(0).trim().isEmpty()) {
                                            String safe = JSONObject.quote(matches.get(0).trim());
                                            dispatchJs("window.__onNativeSpeechResult && window.__onNativeSpeechResult(" + safe + ");");
                                        } else {
                                            dispatchJs("window.__onNativeSpeechError && window.__onNativeSpeechError(7);");
                                        }
                                    }
                                    @Override public void onPartialResults(Bundle partialResults) {
                                        if (mySession != listenSessionCounter || delivered) return;
                                        ArrayList<String> matches = partialResults != null ? partialResults.getStringArrayList(SpeechRecognizer.RESULTS_RECOGNITION) : null;
                                        if (matches != null && !matches.isEmpty() && matches.get(0) != null && !matches.get(0).trim().isEmpty()) {
                                            String safe = JSONObject.quote(matches.get(0).trim());
                                            dispatchJs("window.__onNativeSpeechPartial && window.__onNativeSpeechPartial(" + safe + ");");
                                        }
                                    }
                                    @Override public void onEvent(int eventType, Bundle params) {}
                                });
                                Intent intent = new Intent(RecognizerIntent.ACTION_RECOGNIZE_SPEECH);
                                intent.putExtra(RecognizerIntent.EXTRA_LANGUAGE_MODEL, RecognizerIntent.LANGUAGE_MODEL_FREE_FORM);
                                intent.putExtra(RecognizerIntent.EXTRA_CALLING_PACKAGE, getPackageName());
                                intent.putExtra(RecognizerIntent.EXTRA_LANGUAGE, resolvedLang);
                                intent.putExtra(RecognizerIntent.EXTRA_LANGUAGE_PREFERENCE, resolvedLang);
                                intent.putExtra(RecognizerIntent.EXTRA_PARTIAL_RESULTS, true);
                                intent.putExtra(RecognizerIntent.EXTRA_MAX_RESULTS, 1);
                                intent.putExtra(RecognizerIntent.EXTRA_SPEECH_INPUT_MINIMUM_LENGTH_MILLIS, 1200L);
                                intent.putExtra(RecognizerIntent.EXTRA_SPEECH_INPUT_COMPLETE_SILENCE_LENGTH_MILLIS, 2200L);
                                intent.putExtra(RecognizerIntent.EXTRA_SPEECH_INPUT_POSSIBLY_COMPLETE_SILENCE_LENGTH_MILLIS, 1600L);
                                speechRecognizer.startListening(intent);
                            } catch (Exception e) {
                                speechResetNeeded = true;
                                if (mySession == listenSessionCounter) {
                                    dispatchJs("window.__onNativeSpeechError && window.__onNativeSpeechError(-1);");
                                }
                            }
                        }
                    };

                    if (startDelayMs > 0L) {
                        mainHandler.postDelayed(beginListen, startDelayMs);
                    } else {
                        beginListen.run();
                    }
                }
            });
            return "started";
        }

        @JavascriptInterface
        public void stopNativeListen() {
            listenSessionCounter++;
            runOnUiThread(new Runnable() {
                @Override
                public void run() {
                    try {
                        if (speechRecognizer != null) {
                            speechRecognizer.cancel();
                        }
                    } catch (Exception ignored) {}
                }
            });
        }
    }
}
