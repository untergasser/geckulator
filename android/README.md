# Geckulator for Android (trial)

A small Android app that shows the web app of the folder above in a WebView. The page comes
from files inside the APK: the app works without the internet and asks for no permission of the
system.

The app is written in Kotlin. All of its code is one file,
`app/src/main/kotlin/com/geckulator/app/MainActivity.kt`; the build files (`*.gradle.kts`) are
Kotlin too.

No web file is stored in this folder. Every build copies `index.html`, `style.css`,
`manifest.webmanifest`, `js/`, `lib/`, `icons/` and `legal/` from the folder above into
`app/build/`, takes the logo of the launcher icon and the colour around it from
`icons/icon-512.png` and the version name from `package.json`. `service-worker.js` is not
copied.

## Build

Needed:

- the Android SDK with platform 36 and build tools 36.0.0. Its folder stands in the file
  `local.properties` (not in Git): `sdk.dir=/path/to/Android/Sdk`
- a JDK 21 in `JAVA_HOME`

Gradle 9.5.0 comes through the wrapper (`gradlew`). The first build downloads the Android
Gradle Plugin 9.3.2, the Kotlin compiler 2.2.10 that belongs to it (65 MB) and the libraries
androidx.webkit 1.18.0 and androidx.core 1.18.0.

On a computer that does other work at the same time, give everything that a build starts a
common memory limit:

```sh
cd android
systemd-run --user --scope -q --expand-environment=no -p MemoryMax=2G -p MemorySwapMax=0 -- \
  env JAVA_HOME="$HOME/.gradle/jdks/jetbrains_s_r_o_-21-amd64-linux.2" \
  ./gradlew --no-daemon assembleDebug
```

Without a limit, the last two lines are enough. `gradle.properties` keeps Gradle itself at
768 MB, without a background process, and lets the Kotlin compiler work inside Gradle.
Measured under this limit: the very first build took 42 seconds and 1.9 GiB with the file
cache, a later build from scratch (`clean assembleDebug`) 11 seconds and 1.3 GiB, of which the
programs alone needed 1.1 GiB.

The APK is `app/build/outputs/apk/debug/app-debug.apk`, signed with the debug key of the
computer that built it.

## Install

With a phone that is connected by USB and has USB debugging switched on:

```sh
"$HOME/Android/Sdk/platform-tools/adb" install -r app/build/outputs/apk/debug/app-debug.apk
```

The page needs the WebView of the phone ("Android System WebView" or Chrome) in version 108 or
newer. The Play Store keeps it up to date; with an older one the screen can stay empty.

## What is different inside the app

- **Address.** The page runs as `https://appassets.androidplatform.net/assets/www/index.html`.
  No request goes to that server: androidx.webkit answers each one from the APK. The page
  knows by this address that it runs inside the app (`js/ui/install.js`).
- **No internet.** There is no service worker and no search for a new version: a new version
  comes as a new APK. What the calculator stores belongs to the app, not to a browser, and
  Android does not copy it into a backup (`allowBackup="false"`). The WebView sends no usage
  statistics and does not check addresses with Google.
- **Permissions.** The APK lists two things that the source does not: a permission of the app's
  own, `…DYNAMIC_RECEIVER_NOT_EXPORTED_PERMISSION`, which androidx.core adds and only the app
  itself can have, and a receiver of androidx.profileinstaller, which only the system can call.
  Neither asks the user anything.
- **Font size.** The font size of the system does not change the page (`textZoom`): the keys keep
  their size and would cut off larger labels.
- **Links.** Pages of the APK (the calculator, `legal/*.html`) open in the app. Web and mail
  addresses open in the browser or mail app of the phone. Other addresses do nothing.
- **Back.** The app gives the page the object `geckulatorApp`. The page calls
  `geckulatorApp.postMessage('view-open')` when one of its views opens and
  `geckulatorApp.postMessage('view-closed')` when it closes (`js/ui/views.js`). "Back" then
  does the first that applies:
  1. A view is open: the app sends the page the key Escape, which closes the view:
     `document.body.dispatchEvent(new KeyboardEvent('keydown', {key: 'Escape', bubbles: true}))`
     The page lets an Escape that no key has typed only close a view, so that a late "back"
     never deletes the input (`js/ui/keyboard.js`).
  2. The WebView has a page before this one, as on a legal page: it goes back to it. The
     link to the calculator below a legal page goes back in the same way.
  3. Otherwise the app is left.
- **Edges of the screen.** The app keeps the page clear of the status bar, the navigation bar
  and a camera cutout. For the page, `env(safe-area-inset-*)` is 0.
- **Light and dark.** `prefers-color-scheme` follows the system. When the system changes,
  Android builds the screen again and the page is loaded again. Turning the phone does not
  load it again. When the process that draws the page ends, the app does the same.

## Not done yet

- Tests on phones: so far the app was only built, not run.
- Signing for release: the debug key is only good for trials. A store needs an own key, and
  every later version must be signed with the same one and have a higher `versionCode`.
- A release build with smaller code (R8).
- The licence notices of the Android libraries inside the APK (AndroidX and Kotlin, both
  Apache 2.0): the app shows only the licences of the web app.
- The store listing: texts, screenshots, the form about data safety.
