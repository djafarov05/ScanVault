# Bob Rate

Expo React Native app for saving, scanning, and managing QR codes and barcodes.

The app supports local/offline use and online mode with Supabase sync. It also includes document/image import, AI-assisted labeling, Google sign-in, and email/password authentication.

## Requirements

Install these tools before running the project:

- Node.js
- Bun
- Expo CLI
- Android Studio for Android builds
- Xcode for iOS builds
- Supabase CLI if you need to deploy Edge Functions

## Install

Install project dependencies:

```bash
bun install
```

## Environment variables

Create a `.env` file in the project root.

Required client variables:

```bash
EXPO_PUBLIC_SUPABASE_URL=trst
EXPO_PUBLIC_SUPABASE_PUBLISHABLE_KEY=tets
```

Server variables for Supabase Edge Functions are configured in Supabase, not in the mobile app.

Common server variables:

```bash
SERVER_SECRET_KEY=ssk
PROJECT_PUBLISHABLE_KEY=ppk
OPENAI_OCR_API_KEY=ooak
OPENAI_OCR_MODEL=oom
```

`OPENAI_OCR_MODEL` is optional.

## Start the app

Start Expo dev server:

```bash
bun run dev
```

Start with cleared cache:

```bash
bun run clean
```

Run Android:

```bash
bun run android
```

Run iOS:

```bash
bun run ios
```

## Native prebuild

Rebuild native iOS project:

```bash
bun run prebuild:ios
```

Rebuild native Android project:

```bash
bun run prebuild:android
```

Use prebuild when native config, plugins, permissions, or Expo native dependencies were changed.

## Local Android build

Run the app on a connected Android device:

```bash
bun run local-build-android
```

## Checks

Run lint:

```bash
bun run lint
```

Run TypeScript check:

```bash
bun run typecheck
```

Check formatting:

```bash
bun run format:check
```

Run all checks:

```bash
bun run check
```

Format files:

```bash
bun run format
```

Auto-fix lint issues:

```bash
bun run lint:fix
```
# ScanVault
# ScanVault
