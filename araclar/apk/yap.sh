#!/bin/bash
# ANKA.apk üretir:  ANAHTAR=<keystore> SIFRE=<şifre> bash yap.sh <çıktı.apk>
# Gerekenler: aapt, zipalign, apksigner, dalvik-exchange, libandroid-23-java, javac (hepsi Ubuntu paketlerinde). İmza anahtarı depoya KONMAZ.
set -e; ANDROID_JAR=${ANDROID_JAR:-/usr/lib/android-sdk/platforms/android-23/android.jar}
B=$(cd "$(dirname "$0")" && pwd); K=$(cd "$B/../.." && pwd); C=$(realpath -m "$1"); W=$(mktemp -d); mkdir -p $W/sinif $W/ham/site $W/java
(cd $K && cp -r index.html style.css manifest.json *.js doku img karakter ses $W/ham/site/)
aapt package -f -m -J $W/java -M $B/AndroidManifest.xml -S $B/res -I $ANDROID_JAR
mkdir -p $W/taslak/android/webkit; echo 'package android.webkit; public abstract class RenderProcessGoneDetail {}' > $W/taslak/android/webkit/RenderProcessGoneDetail.java # Android 6 kitaplığında yok, yalnız derleme için
javac -nowarn -encoding UTF-8 -source 8 -target 8 -bootclasspath $ANDROID_JAR -sourcepath $W/taslak -implicit:none -d $W/sinif $W/java/com/sezanstudio/anka/R.java $B/kaynak/com/sezanstudio/anka/*.java 2>&1 | grep -v "warning\|Note\|Picked" || true
dalvik-exchange --dex --min-sdk-version=24 --output=$W/classes.dex $W/sinif
aapt package -f -M $B/AndroidManifest.xml -S $B/res -A $W/ham -I $ANDROID_JAR -F $W/a.apk
(cd $W && aapt add a.apk classes.dex >/dev/null); zipalign -f -p 4 $W/a.apk $W/b.apk
apksigner sign --ks $ANAHTAR --ks-pass env:SIFRE --out $C $W/b.apk; rm -rf $W $C.idsig; ls -la $C
