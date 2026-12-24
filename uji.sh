P=com.vnxy.petarena.test
shot(){ adb exec-out screencap -p > s.png; convert s.png -resize 700x -quality 60 s.jpg; echo "@@IMG $1"; base64 -w0 s.jpg; echo; echo "@@END"; }
ver(){ echo "VERSI $1: $(adb shell dumpsys package $P | grep -m1 -oE 'versionCode=[0-9]+')"; }
buka(){ adb shell monkey -p $P -c android.intent.category.LAUNCHER 1 >/dev/null 2>&1; }
lain(){ adb shell am start -a android.settings.SETTINGS >/dev/null; }
atas(){ echo "DEPAN $1: $(adb shell dumpsys activity activities | grep -m1 -E 'mResumedActivity|topResumedActivity|ResumedActivity')"; }
ketuk(){ for i in 1 2 3; do adb shell uiautomator dump /sdcard/u.xml >/dev/null 2>&1; adb shell cat /sdcard/u.xml | grep -qiE "(text|content-desc)=\"($1)\"" && break; sleep 3; done; adb shell cat /sdcard/u.xml | tr '>' '\n' > u.txt; L=$(grep -iE "(text|content-desc)=\"($1)\"" u.txt | tail -1)
  XY=$(echo "$L" | sed -nE 's/.*bounds="\[([0-9]+),([0-9]+)\]\[([0-9]+),([0-9]+)\]".*/\1 \2 \3 \4/p' | awk '{print int(($1+$3)/2), int(($2+$4)/2)}'); echo "KETUK $1 -> ${XY:-tidak ada}"; if [ -n "$XY" ]; then adb shell input tap $XY; else grep -oE 'text="[^"]+"' u.txt | head -20; fi; }
sudo apt-get install -y -q imagemagick >/dev/null 2>&1
adb shell settings put secure immersive_mode_confirmations confirmed; adb shell settings put global hide_error_dialogs 1
adb shell settings put secure show_ime_with_hard_keyboard 1
sleep 30; for l in com.google.android.apps.nexuslauncher com.android.launcher3; do adb shell pm disable-user --user 0 $l; done; sleep 5; adb shell input keyevent 4
adb install -r PetArena-TEST.apk; ver awal; adb shell appops set $P REQUEST_INSTALL_PACKAGES allow
buka; sleep 40; shot 1_buka
adb shell input keyevent 4; sleep 2; adb shell input keyevent 4; sleep 2
isi(){ adb shell uiautomator dump /sdcard/u.xml >/dev/null 2>&1; XY=$(adb shell cat /sdcard/u.xml | tr '>' '\n' | grep 'EditText' | tail -1 | sed -nE 's/.*bounds="\[([0-9]+),([0-9]+)\]\[([0-9]+),([0-9]+)\]".*/\1 \2 \3 \4/p' | awk '{print int(($1+$3)/2), int(($2+$4)/2)}'); echo "KETUK kolom $XY"; adb shell input tap $XY; }
ime(){ echo "KETUK ime $1: $(adb shell dumpsys input_method | grep -oE 'mInputShown=[a-z]+' | head -1) nav: $(adb shell dumpsys window | grep -E 'InsetsSource.*(navigationBars|NAVIGATION_BAR)|type=ITYPE_NAVIGATION_BAR|mSystemUiVisibility=|mLastSystemUiFlags' | head -2 | tr -s ' ' | tr '\n' ' ')"; }
ketuk "Profil"; sleep 3; ketuk "Ubah nama"; sleep 4; isi; sleep 5; ime terbuka; shot 2_keyboard
adb shell input text ab; sleep 1; adb shell input keyevent 4; sleep 4; ime "ditutup tombol kembali"; shot 3_ditutup_kembali
isi; sleep 5; ime "terbuka lagi"; ketuk "OK"; sleep 4; ime "setelah OK"; shot 4_setelah_OK
adb logcat -d | grep -E "AndroidRuntime|Background activity (start|launch)" | tail -8
true
