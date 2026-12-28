package app.axolotalk;

import android.app.Activity;
import android.content.Intent;
import android.content.pm.PackageManager;
import android.os.Handler;
import android.os.Looper;
import android.speech.tts.TextToSpeech;
import android.webkit.JavascriptInterface;

import java.util.Locale;

/** The phone's built-in text to speech, called from the games as window.LoloVoice. */
public class Voice {
    private static final String GOOGLE = "com.google.android.tts";
    private static final Locale[] SPANISH = {
            new Locale("es", "MX"), new Locale("es", "US"), new Locale("es", "ES"), new Locale("es")};

    private final Activity activity;
    private final Handler main = new Handler(Looper.getMainLooper());
    private boolean closed;
    private TextToSpeech tts;
    private boolean ready, failed;
    private Locale spanish, current;
    private Object[] waiting; // something the games asked for before the voice had started

    Voice(Activity activity) {
        this.activity = activity;
        start(hasGoogle() ? GOOGLE : null);
    }

    private boolean hasGoogle() {
        try {
            activity.getPackageManager().getPackageInfo(GOOGLE, 0);
            return true;
        } catch (PackageManager.NameNotFoundException e) {
            return false;
        }
    }

    private void start(final String engine) {
        tts = new TextToSpeech(activity.getApplicationContext(), new TextToSpeech.OnInitListener() {
            @Override
            public void onInit(final int status) {
                // Can fire inside the constructor when it fails, so let "tts" be assigned first.
                main.post(new Runnable() {
                    @Override
                    public void run() {
                        started(engine, status);
                    }
                });
            }
        }, engine);
    }

    private synchronized void started(String engine, int status) {
        if (closed) return;
        if (status != TextToSpeech.SUCCESS) {
            if (engine != null) start(null); // try whichever voice the phone uses by default
            else failed = true;
            return;
        }
        ready = true;
        refresh();
        if (waiting != null) {
            Object[] w = waiting;
            waiting = null;
            speak((String) w[0], (String) w[1], (Double) w[2], false);
        }
    }

    synchronized void refresh() {
        if (!ready) return;
        spanish = null;
        current = null;
        for (Locale l : SPANISH) {
            int found = tts.isLanguageAvailable(l);
            boolean match = l.getCountry().isEmpty()
                    ? found >= TextToSpeech.LANG_AVAILABLE : found >= TextToSpeech.LANG_COUNTRY_AVAILABLE;
            if (match) {
                spanish = l;
                return;
            }
        }
    }

    @JavascriptInterface
    public synchronized void speak(String text, String lang, double rate, boolean queue) {
        if (!ready) {
            waiting = new Object[]{text, lang, rate};
            return;
        }
        Locale l = "es".equals(lang) ? spanish : Locale.US;
        if (l == null) return; // better silent than Spanish words in an English voice
        if (!l.equals(current)) {
            if (tts.setLanguage(l) < TextToSpeech.LANG_AVAILABLE) return;
            current = l;
        }
        tts.setSpeechRate((float) rate);
        tts.speak(text, queue ? TextToSpeech.QUEUE_ADD : TextToSpeech.QUEUE_FLUSH, null, "lolo");
    }

    @JavascriptInterface
    public synchronized void stop() {
        waiting = null;
        if (ready) tts.stop();
    }

    @JavascriptInterface
    public synchronized String state() {
        return failed ? "missing" : !ready ? "loading" : spanish != null ? "ok" : "missing";
    }

    /** Opens the phone's own screen for adding voices. */
    @JavascriptInterface
    public void install() {
        activity.runOnUiThread(new Runnable() {
            @Override
            public void run() {
                Intent data = new Intent(TextToSpeech.Engine.ACTION_INSTALL_TTS_DATA);
                if (hasGoogle()) data.setPackage(GOOGLE);
                if (!open(data)) open(new Intent("com.android.settings.TTS_SETTINGS"));
            }
        });
    }

    private boolean open(Intent i) {
        try {
            activity.startActivity(i);
            return true;
        } catch (RuntimeException e) {
            return false;
        }
    }

    synchronized void close() {
        closed = true;
        ready = false;
        tts.shutdown();
    }
}
