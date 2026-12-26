#!/bin/bash
# Fabrique Sang-du-Fjord.apk (Git Bash). Outils : E:\JM\Outils\Android ; clé de signature : E:\JM\Outils\Android\cle\sangdufjord.jks (à sauvegarder, jamais dans le dépôt).
# Avant une nouvelle version : augmenter V (nombre entier).
set -e
V=5; O=/e/JM/Outils/Android; cd "$(dirname "$0")"; Z=$(cd .. && pwd); T=construction; F="index.html manifest.webmanifest sw.js donnees icones moteur"
JH=$(echo $O/jdk/*/); export JAVA_HOME=$(cygpath -m "$JH"); export PATH="${JH}bin:$PATH"
BT=$(echo $O/build-tools/*/); AJ=$(cygpath -m "$(echo $O/platform/*/android.jar)")
rm -rf $T; mkdir -p $T/assets/jeu $T/classes $T/dex $T/gen
(cd "$Z" && cp -r $F "$Z/android/$T/assets/jeu/")
# Empreintes des fichiers contenus dans l'APK : elles évitent de retélécharger ce qui n'a pas changé.
(cd "$Z" && for f in $(find $F -type f); do echo "$(git hash-object --no-filters "$f") $f"; done) > $T/assets/empreintes.txt; grep -q ' index.html$' $T/assets/empreintes.txt
"${BT}aapt2" compile --dir res -o $T/res.zip
"${BT}aapt2" link -o $T/base.apk -I "$AJ" --manifest AndroidManifest.xml --java $T/gen --min-sdk-version 26 --target-sdk-version 34 --version-code $V --version-name 1.$V $T/res.zip
javac -encoding UTF-8 -Xlint:-options -source 8 -target 8 -classpath "$AJ" -d $T/classes $(find src $T/gen -name '*.java')
java -cp "$(cygpath -m "${BT}lib/d8.jar")" com.android.tools.r8.D8 --release --min-api 26 --lib "$AJ" --output $T/dex $(find $T/classes -name '*.class')
# Fichiers ajoutés avec jar et non aapt2, qui écrit des « \ » dans les chemins sous Windows (illisibles sur Android)
(cd $T && "${JH}bin/jar" u0f base.apk -C dex classes.dex assets)
if "${JH}bin/jar" tf $T/base.apk | grep -q '\\'; then echo "chemins incorrects"; exit 1; fi
"${BT}zipalign" -f 4 $T/base.apk $T/aligne.apk
K=$O/cle; mkdir -p $K; [ -f $K/motdepasse.txt ] || (umask 077; head -c 24 /dev/urandom | base64 | tr -d '/+=\n' > $K/motdepasse.txt)
P="file:$(cygpath -m $K/motdepasse.txt)"
[ -f $K/sangdufjord.jks ] || keytool -genkeypair -keystore "$(cygpath -m $K/sangdufjord.jks)" -alias sangdufjord -keyalg RSA -keysize 3072 -validity 12000 -dname "CN=Sang du Fjord" -storepass:file "$(cygpath -m $K/motdepasse.txt)"
java -jar "$(cygpath -m "${BT}lib/apksigner.jar")" sign --ks "$(cygpath -m $K/sangdufjord.jks)" --ks-pass "$P" --out ../Sang-du-Fjord.apk $T/aligne.apk
rm -f ../Sang-du-Fjord.apk.idsig; ls -la ../Sang-du-Fjord.apk
java -jar "$(cygpath -m "${BT}lib/apksigner.jar")" verify --verbose --print-certs ../Sang-du-Fjord.apk | grep -E "Verif|v2 scheme|SHA-256"
"${BT}aapt2" dump badging ../Sang-du-Fjord.apk | grep -E "^package|sdkVersion|targetSdk|label:|permission|launchable"
