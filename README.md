# react-native-screens: screens with a Compose header view leak on Android

A native-stack screen with a Jetpack Compose view in its header stays in memory after it is popped.

```bash
bun install
bunx expo prebuild -p android
(cd android && ./gradlew assembleRelease)
./measure.sh android/app/build/outputs/apk/release/app-release.apk
```

`measure.sh` opens and closes the screen 20 times per variant, forces a GC and prints the views that are
still alive. It needs an emulator with a `google_apis` image, because it uses `adb root`.

| Header | 4.31.0 | with `keep-unchanged-subviews.patch` |
| --- | ---: | ---: |
| `compose`: Compose button, title changes while open | 368 | 26 |
| `compose-static`: Compose button, header never changes | 386 | 26 |
| `plain`: React Native `Text`, title changes | 26 | 26 |

Measured on an Android 16 emulator (arm64) with React Native 0.88.2, Expo SDK 58 and `@expo/ui` 58.2.1.

To test the patch, apply it before the Gradle build:

```bash
patch -p1 -d node_modules/react-native-screens < keep-unchanged-subviews.patch
```
