# Shrimpy Studio mobile: install and run

JavaScript only (no TypeScript). Navigation is Expo Router, built from `_layout.jsx` files.

## 1. Install

Requires Node 22.13 or newer (22.x, 24.3+ or 26+; odd versions like 23 and 25 are not supported by Expo SDK 58).

From the `mobile/` folder:

```bash
npm install
npx expo install --fix
npx expo-doctor@latest
```

`package.json` already lists every package the app imports, pinned to the SDK 58 versions from Expo's docs and bundled-versions list.
`npx expo install --fix` corrects any version that has drifted from what your installed SDK expects.
Commit the lockfile after this first install.

## 2. Point the app at your server

```bash
cp .env.example .env
```

Set `EXPO_PUBLIC_API_URL`. Emulator: `http://10.0.2.2:4000`. Real phone: `http://<your-computer-LAN-IP>:4000`.
Start the server first (see `../server/README.md`).

## 3. Run

```bash
npx expo start --android
```

SDK 58 needs the matching Expo Go (it was announced as arriving a few weeks after the October 2026 release). If Expo Go on your phone does not yet support SDK 58, build a development app instead: `npx expo run:android` (needs Android Studio) or EAS Build. For a standalone APK use EAS Build.

## 4. Checks

```bash
npm run lint:syntax   # parses every .js/.jsx file
npm test              # JWT helper tests
```

## Notes

- The login token is stored with expo-secure-store only (never AsyncStorage).
- Uploads are resized to 1600 px wide JPEG (quality 0.8) on the phone before sending.
- Community Tutorials follow the phone's light/dark setting. Images are resized on the phone and uploaded one at a time with progress.
