# Chess Arena ♟️

A mobile-friendly chess prototype packaged as an Android APK using GitHub Actions.

## Features
- Legal chess moves powered by chess.js
- Time controls: 2+1, 3+2, 5+0 and 10+0
- Local two-player game on one device
- Board flip, undo and move history
- Automatic APK build in GitHub Actions

## Build the APK
1. Open the **Actions** tab in the repository.
2. Select **Build Android APK**.
3. Press **Run workflow**, or open the run started by the first push.
4. Download the `chess-arena-debug-apk` artifact.
5. Extract the ZIP and install `app-debug.apk` on your Android device.

This is an early local-play prototype. Online multiplayer, accounts and server-backed Elo ratings are not included yet.
