package com.sezanstudio.anka;
import java.util.regex.Matcher;
import java.util.regex.Pattern;
/** Site adresini uygulamanın içindeki dosyaya çevirir. */
final class Dosya {
  static final String SITE = "https://selimkar5334.github.io/Anka/";
  private Dosya() {}
  /** Adres oyuna aitse içerideki yol, değilse null. */
  static String yol(String adres) {
    if (adres == null || !adres.startsWith(SITE)) return null;
    String y = adres.substring(SITE.length()); int k = y.length();
    for (int i = 0; i < y.length(); i++) if (y.charAt(i) == '?' || y.charAt(i) == '#') { k = i; break; }
    y = y.substring(0, k); if (y.isEmpty()) y = "index.html";
    return y.contains("..") || y.contains("%") ? null : y;
  }
  static String tur(String y) {
    String u = y.substring(y.lastIndexOf('.') + 1);
    if (u.equals("html")) return "text/html"; if (u.equals("js")) return "text/javascript"; if (u.equals("css")) return "text/css"; if (u.equals("json")) return "application/json";
    if (u.equals("webp")) return "image/webp"; if (u.equals("png")) return "image/png"; if (u.equals("jpg")) return "image/jpeg"; if (u.equals("svg")) return "image/svg+xml"; if (u.equals("m4a")) return "audio/mp4"; if (u.equals("woff2")) return "font/woff2";
    return "application/octet-stream";
  }
  static int surum(String html) { Matcher m = Pattern.compile("style\\.css\\?v=(\\d+)").matcher(html == null ? "" : html); return m.find() ? Integer.parseInt(m.group(1)) : 0; }
  /** Yalnız oyunun kendi sayfası uygulamada açılır; davet kodu varsa korunur. */
  static String ac(String gelen) { if (yol(gelen) == null) return SITE; Matcher m = Pattern.compile("[?&]oda=([A-Za-z0-9]{1,12})").matcher(gelen); return m.find() ? SITE + "?oda=" + m.group(1) : SITE; }
}
