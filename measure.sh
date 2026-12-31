#!/bin/bash
# usage: ./measure.sh <apk> [variant...]
# Opens and closes the screen 20 times per variant, forces a GC and prints the views still alive.
# Needs one connected emulator with a google_apis image (adb root), or ANDROID_SERIAL set.
set -u
app=com.example.rnscomposeheaderleak
apk=${1:?usage: ./measure.sh <apk> [variant...]}; shift
[ $# -eq 0 ] && set -- compose compose-static plain
adb install -r "$apk" >/dev/null || exit 1
adb root >/dev/null; adb wait-for-device; sleep 2
for variant in "$@"; do
  adb shell am force-stop $app; adb logcat -c
  adb shell am start -W -a android.intent.action.VIEW -d "repro://$variant" $app >/dev/null
  for _ in $(seq 90); do adb logcat -d | grep -q "REPRO done $variant" && break; sleep 1; done
  if ! adb logcat -d | grep -q "REPRO done $variant"; then echo "$variant: not finished"; continue; fi
  for _ in 1 2 3; do adb shell "kill -10 \$(pidof $app)"; sleep 1; done
  echo "$variant: $(adb shell dumpsys meminfo $app | grep -o 'Views: *[0-9]*' | head -1)"
done
