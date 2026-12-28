#!/usr/bin/env python3
"""Build a standalone offline gameplay-test APK with Android SDK 36 + JDK 21.
No Gradle, Capacitor, upload key, production Firebase, or internet permission.
"""
import argparse
import os
from pathlib import Path
import shutil
import subprocess
import tempfile
import zipfile

HERE = Path(__file__).resolve().parent
REPO = HERE.parents[1]
PACKAGE = "com.cristiya.anticuerpos.pruebas.local"
NAME = "Anticuerpos-Pruebas-Locales.apk"

def run(*args, capture=False):
    return subprocess.run([str(x) for x in args], check=True, text=True,
                          stdout=subprocess.PIPE if capture else None)

def cli(directory, name):
    suffix = (".bat" if name in ("d8", "apksigner") else ".exe") if os.name == "nt" else ""
    p = directory / (name + suffix)
    if not p.is_file():
        raise FileNotFoundError(p)
    return p

def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--sdk", type=Path, default=os.environ.get("ANDROID_HOME") or os.environ.get("ANDROID_SDK_ROOT"))
    parser.add_argument("--out", type=Path, default=REPO / "android-app" / "salida")
    ns = parser.parse_args()
    if ns.sdk is None:
        parser.error("Indica --sdk con platforms/android-36 y build-tools/36.0.0")
    sdk = ns.sdk.resolve()
    android = sdk / "platforms" / "android-36" / "android.jar"
    if not android.is_file():
        raise FileNotFoundError(android)
    tools = sdk / "build-tools" / "36.0.0"
    aapt2,d8,zipalign,apksigner,aapt = (cli(tools,n) for n in ("aapt2","d8","zipalign","apksigner","aapt"))
    # Always use a different local test key; never read the Play upload key.
    key = Path.home() / ".android" / "anticuerpos-pruebas-locales.jks"
    key.parent.mkdir(parents=True, exist_ok=True)
    if not key.exists():
        run("keytool","-genkeypair","-keystore",key,"-storetype","PKCS12","-alias","anticuerpos-local-test",
            "-storepass","android","-keypass","android","-keyalg","RSA","-keysize","2048",
            "-validity","10000","-dname","CN=Anticuerpos Local Test")
    ns.out.mkdir(parents=True,exist_ok=True)
    out = ns.out.resolve() / NAME
    with tempfile.TemporaryDirectory(prefix="ac-local-test-") as temp:
        w=Path(temp)
        public=w/"assets"/"public";public.mkdir(parents=True)
        for f in ("index.html","app.js","updates.js","i18n.js","styles.css","interface.css","manifest.webmanifest"):
            shutil.copyfile(REPO/f,public/f)
        for d in ("audio","vendor","icons"):
            shutil.copytree(REPO/d,public/d)
        debug_config=REPO/"android-app/android/app/src/debug/assets/public/firebase-config.js"
        shutil.copyfile(debug_config,public/"firebase-config.js")
        res=w/"res"/"drawable-nodpi";res.mkdir(parents=True)
        shutil.copyfile(REPO/"icons/icon-512.png",res/"icon.png")
        run(aapt2,"compile","--dir",w/"res","-o",w/"resources.zip")
        run(aapt2,"link","-I",android,"--manifest",HERE/"AndroidManifest.xml",
            "-A",w/"assets","-o",w/"unsigned.apk",w/"resources.zip")
        classes=w/"classes";classes.mkdir()
        run("javac","--release","8","-classpath",android,"-d",classes,HERE/"MainActivity.java")
        dex=w/"dex";dex.mkdir()
        run(d8,"--min-api","24","--lib",android,"--output",dex,*sorted(classes.rglob("*.class")))
        with zipfile.ZipFile(w/"unsigned.apk","a",compression=zipfile.ZIP_DEFLATED) as z:
            for f in sorted(dex.glob("classes*.dex")):
                z.write(f,f.name)
        run(zipalign,"-f","4",w/"unsigned.apk",w/"aligned.apk")
        run(apksigner,"sign","--ks",key,"--ks-key-alias","anticuerpos-local-test",
            "--ks-pass","pass:android","--key-pass","pass:android","--out",w/"signed.apk",w/"aligned.apk")
        run(apksigner,"verify","--verbose","--print-certs",w/"signed.apk")
        badging=run(aapt,"dump","badging",w/"signed.apk",capture=True).stdout
        assert f"package: name='{PACKAGE}'" in badging, badging
        assert "sdkVersion:'24'" in badging and "targetSdkVersion:'36'" in badging
        assert "android.permission.INTERNET" not in badging
        assert "Anticuerpos Pruebas" in badging
        with zipfile.ZipFile(w/"signed.apk") as z:
            assert "classes.dex" in z.namelist()
            for f in public.rglob("*"):
                if f.is_file():
                    assert z.read("assets/public/"+f.relative_to(public).as_posix())==f.read_bytes(),f
            assert b"window.FIREBASE_CONFIG = null" in z.read("assets/public/firebase-config.js")
        shutil.copyfile(w/"signed.apk",out)
    print(f"APK validado: {out} ({out.stat().st_size} bytes)")
if __name__=="__main__":
    main()
