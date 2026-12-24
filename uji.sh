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
ketuk "Profil"; sleep 3; ketuk "Ubah nama"; sleep 5; shot 2_keyboard
adb shell input text ab; sleep 1; echo "KETUK ime: $(adb shell dumpsys input_method | grep -oE 'mInputShown=[a-z]+' | head -1)"; adb shell input keyevent 4; sleep 4; shot 3_keyboard_ditutup
echo "KETUK ime: $(adb shell dumpsys input_method | grep -oE 'mInputShown=[a-z]+' | head -1)"
adb shell dumpsys window | grep -iE "navigationbar.*(visible|mHasSurface)|mSystemUiVisibility|mLastSystemUiFlags" | head -5
adb shell am force-stop $P; buka; sleep 30
ketuk "Update"; sleep 1; lain; sleep 45; atas "unduh di latar"; buka; sleep 8; atas "kembali ke game"; shot 4_kembali_setelah_unduh_di_latar
lain; sleep 3; buka; sleep 5; atas "buka lagi"; shot 5_buka_lagi
ketuk "Pasang|Coba lagi|Update|Install"; sleep 25; atas "setelah ketuk"; shot 6_layar_pasang
ketuk "Update|Install"; sleep 30; shot 7_hasil; ver akhir
buka; sleep 25; shot 8_game_baru
adb logcat -d | grep -E "AndroidRuntime|Background activity (start|launch)" | tail -8
true
