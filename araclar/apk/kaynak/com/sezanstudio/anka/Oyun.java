package com.sezanstudio.anka;
import android.app.Activity;
import android.app.AlertDialog;
import android.content.DialogInterface;
import android.content.Intent;
import android.graphics.Color;
import android.net.Uri;
import android.os.Build;
import android.os.Bundle;
import android.view.View;
import android.view.WindowManager;
import android.webkit.JavascriptInterface;
import android.webkit.RenderProcessGoneDetail;
import android.webkit.WebChromeClient;
import android.webkit.WebResourceError;
import android.webkit.WebResourceRequest;
import android.webkit.WebResourceResponse;
import android.webkit.WebSettings;
import android.webkit.WebView;
import android.webkit.WebViewClient;
import java.io.ByteArrayOutputStream;
import java.io.IOException;
import java.io.InputStream;
import java.net.HttpURLConnection;
import java.net.URL;
import java.util.HashMap;
import java.util.Map;
/** ANKA: oyunun kopyası uygulamanın içindedir. Sitede daha yeni sürüm varsa o açılır, internet yoksa içerideki. */
public class Oyun extends Activity {
  private WebView w; private volatile boolean icerden = true;
  @Override protected void onCreate(Bundle b) {
    super.onCreate(b);
    getWindow().addFlags(WindowManager.LayoutParams.FLAG_KEEP_SCREEN_ON);
    if (Build.VERSION.SDK_INT >= 28) { WindowManager.LayoutParams p = getWindow().getAttributes(); try { WindowManager.LayoutParams.class.getField("layoutInDisplayCutoutMode").setInt(p, 1); getWindow().setAttributes(p); } catch (Exception e) { } /* çentiğin yanını da kullan */ }
    kur(); tamEkran(); final String adres = Dosya.ac(getIntent().getDataString());
    new Thread(new Runnable() { public void run() {
      final boolean yeni = sitedeki() > icteki();
      runOnUiThread(new Runnable() { public void run() { if (isDestroyed()) return; icerden = !yeni; w.loadUrl(adres); } });
    } }).start();
  }
  private void kur() {
    w = new WebView(this); w.setBackgroundColor(Color.TRANSPARENT); w.setOverScrollMode(View.OVER_SCROLL_NEVER); w.setVerticalScrollBarEnabled(false); w.setHorizontalScrollBarEnabled(false); w.setLongClickable(false);
    w.setOnLongClickListener(new View.OnLongClickListener() { public boolean onLongClick(View v) { return w.getHitTestResult().getType() != WebView.HitTestResult.EDIT_TEXT_TYPE; } });
    WebSettings s = w.getSettings(); s.setJavaScriptEnabled(true); s.setDomStorageEnabled(true); s.setMediaPlaybackRequiresUserGesture(false); s.setAllowFileAccess(false); s.setAllowContentAccess(false); s.setSupportZoom(false); s.setTextZoom(100); s.setUseWideViewPort(true); s.setLoadWithOverviewMode(true);
    w.addJavascriptInterface(new Kopru(), "AnkaUygulama"); w.setWebChromeClient(new WebChromeClient()); w.setWebViewClient(new Istemci()); setContentView(w);
  }
  private final class Istemci extends WebViewClient {
    @Override public WebResourceResponse shouldInterceptRequest(WebView v, WebResourceRequest r) {
      String y = Dosya.yol(r.getUrl().toString()); if (!icerden || y == null || !"GET".equals(r.getMethod())) return null;
      try { String t = Dosya.tur(y); WebResourceResponse c = new WebResourceResponse(t, t.startsWith("text/") || t.endsWith("json") ? "utf-8" : null, getAssets().open("site/" + y)); Map<String, String> h = new HashMap<String, String>(); h.put("Cache-Control", "no-store"); c.setResponseHeaders(h); return c; }
      catch (IOException e) { return null; }
    }
    /* Android 7+ */ public boolean shouldOverrideUrlLoading(WebView v, WebResourceRequest r) {
      if (Dosya.yol(r.getUrl().toString()) != null) return false; // başka siteler tarayıcıda açılır
      String s = r.getUrl().getScheme(); if ("https".equals(s) || "http".equals(s)) try { startActivity(new Intent(Intent.ACTION_VIEW, r.getUrl())); } catch (RuntimeException e) { }
      return true;
    }
    @Override public void onReceivedError(WebView v, WebResourceRequest r, WebResourceError e) { if (r.isForMainFrame() && !icerden) { icerden = true; v.loadUrl(Dosya.ac(r.getUrl().toString())); } }
    @Override public void onPageFinished(WebView v, String u) { v.evaluateJavascript("if(!navigator.share)navigator.share=function(d){AnkaUygulama.paylas([d.text,d.url].filter(Boolean).join('\\n'));return Promise.resolve()}", null); }
    /* Android 8+: tarayıcı motoru çökerse oyun yeniden açılır */ public boolean onRenderProcessGone(WebView v, RenderProcessGoneDetail d) { recreate(); return true; }
  }
  private final class Kopru { @JavascriptInterface public void paylas(final String m) { runOnUiThread(new Runnable() { public void run() { Intent i = new Intent(Intent.ACTION_SEND); i.setType("text/plain"); i.putExtra(Intent.EXTRA_TEXT, m); startActivity(Intent.createChooser(i, "Arkadaşını çağır")); } }); } }
  private static String oku(InputStream g) throws IOException { try { ByteArrayOutputStream c = new ByteArrayOutputStream(); byte[] b = new byte[8192]; int n; while ((n = g.read(b)) > 0 && c.size() < 1000000) c.write(b, 0, n); return c.toString("UTF-8"); } finally { g.close(); } }
  private int icteki() { try { return Dosya.surum(oku(getAssets().open("site/index.html"))); } catch (IOException e) { return 0; } }
  private int sitedeki() { HttpURLConnection c = null; try { c = (HttpURLConnection) new URL(Dosya.SITE + "index.html?t=" + System.currentTimeMillis()).openConnection(); c.setConnectTimeout(3000); c.setReadTimeout(3000); c.setUseCaches(false); return c.getResponseCode() == 200 ? Dosya.surum(oku(c.getInputStream())) : 0; } catch (Exception e) { return 0; } finally { if (c != null) c.disconnect(); } }
  @SuppressWarnings("deprecation") private void tamEkran() { getWindow().getDecorView().setSystemUiVisibility(View.SYSTEM_UI_FLAG_IMMERSIVE_STICKY | View.SYSTEM_UI_FLAG_FULLSCREEN | View.SYSTEM_UI_FLAG_HIDE_NAVIGATION | View.SYSTEM_UI_FLAG_LAYOUT_STABLE | View.SYSTEM_UI_FLAG_LAYOUT_FULLSCREEN | View.SYSTEM_UI_FLAG_LAYOUT_HIDE_NAVIGATION); }
  @Override public void onWindowFocusChanged(boolean o) { super.onWindowFocusChanged(o); if (o) tamEkran(); }
  @Override protected void onNewIntent(Intent i) { super.onNewIntent(i); if (i.getDataString() != null) w.loadUrl(Dosya.ac(i.getDataString())); }
  @Override protected void onPause() { w.onPause(); super.onPause(); }
  @Override protected void onResume() { super.onResume(); w.onResume(); }
  @Override protected void onDestroy() { w.destroy(); super.onDestroy(); }
  @Override public void onBackPressed() { new AlertDialog.Builder(this).setMessage("Oyundan çıkmak istiyor musun?").setPositiveButton("Çık", new DialogInterface.OnClickListener() { public void onClick(DialogInterface d, int k) { finish(); } }).setNegativeButton("Oyna", null).show(); }
}
