# Idea Bubbles

![Screenshot](docs/screenshot.png)

A tiny web app that shows ideas as bubbles grouped by topic, so they don't get forgotten.
Ideas live in `ideas.json` in this folder. No database, no dependencies.

## Run

```sh
node server.js        # then open http://localhost:4321
```

- Type an idea in the top bar and press Enter to add it to the chosen topic.
- Click a bubble to edit its notes, move it to another topic, or delete it.
- Click a topic's name to rename it or change its colour. "+ Topic" adds a new one.

Every save is committed to git automatically (only `ideas.json`), so the repo keeps the history.
Options: `AUTO_COMMIT=0` to skip committing, `AUTO_PUSH=1` to also push after each save, `PORT=8080` to change the port.

You can also edit `ideas.json` by hand (or on GitHub) and reload the page.

## Android app

The `android/` folder wraps the same page in an Android app.

- **Install:** on your phone, open the [Android app release](https://github.com/benjaminhabeggerbh/justideas/releases/tag/android-latest) and tap `IdeaBubbles.apk`.
  Android asks once to allow installs from your browser. Each push to `main` that touches `public/` or `android/` builds a new APK there,
  and it installs as an update over the old one.
- **Where ideas live:** on the phone. Tap **Sync** to also keep them in `ideas.json` on GitHub: enter the repo and a
  [fine-grained token](https://github.com/settings/personal-access-tokens/new) for this repo with *Contents: Read and write*.
  Then every change on the phone is a commit, just like the desktop app, and the phone loads the latest ideas each time you open it.
  If the phone is offline, changes are kept and pushed on the next sync. When both sides changed, the phone's latest save wins.
- **Share to app:** share text from any app (browser, notes, chat) to *Idea Bubbles* to turn it into a new idea.
- **Build yourself:** `cd android && ./gradlew assembleDebug` (needs the Android SDK), APK in `android/app/build/outputs/apk/debug/`.

The APK is signed with `android/app/idea-bubbles.keystore`, which is committed on purpose so every build can update the installed app.
It's not a secret key: only install Idea Bubbles APKs from this repo's releases.
