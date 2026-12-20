# FieldLog

FieldLog is built with React Native and currently targets Android. Field agents can log shop visits even when they have no signal.

A visit is saved once SQLite commits the write. **Pending** means the visit is on the phone. **Synced** means the local stub has accepted it. The stub stores a separate copy on the same device, so it provides no off-device backup.

## Android screenshots

| Today’s visits while offline | Log a visit |
| :---: | :---: |
| <img src="docs/screenshots/today-visits.png" width="300" alt="Offline visit list with one synced visit and one pending visit" /> | <img src="docs/screenshots/log-visit.png" width="300" alt="Visit form with a shop name, four outcome choices and an optional note" /> |

## Set up and run on Android

### 1. Prepare the development environment

Install Git, Node.js 22.13 or later in the 22.x series (with npm), JDK 17 and Android Studio. The repository includes the Gradle wrapper.

In Android Studio, open **Tools → SDK Manager**. Enable **Show Package Details** to select the versions used by this project.

| Tab | Packages |
| --- | --- |
| SDK Platforms | Android SDK Platform 37 |
| SDK Tools | Android SDK Build-Tools 37.0.0, Android SDK Platform-Tools, Android SDK Command-line Tools |
| SDK Tools | NDK (Side by side) 28.2.13676358 and CMake 3.22.1 |
| SDK Tools | Android Emulator if you plan to use a virtual device |

Set `JAVA_HOME` to your JDK folder and `ANDROID_HOME` to the Android SDK Location shown in SDK Manager. Add the SDK’s `platform-tools` and `emulator` folders to your `PATH`. On Windows, the SDK usually lives under `%LOCALAPPDATA%\Android\Sdk`. Open a new terminal after changing environment variables.

### 2. Install the project

Clone the repository and install the dependencies. If you already have the project open, run just `npm ci` from the folder containing `package.json`.

```sh
git clone https://github.com/NikhilKumarMahto/FieldLog.git
cd FieldLog
npm ci
```

Keep your development computer online for the first build so npm and Gradle can download dependencies. SQLite and the sync stub run inside the app. No API keys or backend setup are required.

### 3. Start a device

In Android Studio, open **Tools → Device Manager**, create a virtual phone with an Android 15 (API 35) system image and start it. Alternatively, connect an Android phone with USB debugging enabled and accept the debugging prompt.

Wait for the home screen, then run `adb devices`. Your emulator or phone should appear with the status `device`.

### 4. Launch FieldLog

From the project root, run this command for each development session.

```sh
npm run android
```

The command starts Metro, builds the debug app and opens **Today’s visits**. Keep Metro running while using the debug app.

If another project occupies port 8081, use `npm run android -- --port 8082`. If installation fails with `Can't find service: package`, wait for Android to finish booting. Run `adb shell service check package` and retry once it reports `Service package: found`.

## Check the offline flow

1. Open the app, turn off Wi-Fi and cellular data on the emulator and wait for **Offline**. Keep the host connection to Metro available.
2. Log a shop name and outcome. The note is optional. Confirm the visit appears as **Pending**.
3. Force-stop FieldLog and reopen it while offline. Confirm the visit is still listed.
4. Restore connectivity with FieldLog open. Confirm the status changes to **Synced**.
5. While online, log a shop named exactly **Retry Demo**. The stub rejects the first attempt for that visit. It should stay pending for about five seconds, then sync automatically.

## Automated tests

Run `npm test -- --runInBand` from the project root. No emulator is needed.

- [Jest unit tests](__tests__/sync.test.ts) check reconnects, overlapping requests, retry delays across worker restarts, the one-minute backoff cap and queue progress after a failure.
- [React Native Testing Library tests](__tests__/visits.test.tsx) exercise both screens, validation and recovery from a failed local write. The offline flow saves a visit, reconnects, checks that the first failed send leaves it pending, then advances the clock and verifies the synced badge.

The component tests use the app’s provider, sync worker and local stub with an in-memory store, simulated connectivity and a navigation stand-in. The device steps above cover native SQLite persistence across app restarts.


- [Sync](src/sync.ts) processes pending rows across all dates, one at a time. Failed attempts persist a retry time with exponential delays from 5 to 60 seconds. Other ready visits can proceed. The stub accepts each visit ID once, so a crash between acceptance and acknowledgement is safe to retry.
- [Navigation](src/navigation/RootNavigator.tsx) connects the visit list and form through a typed native stack. Both screens share a [visit provider](src/providers/VisitsProvider.tsx).
- [Visit lifecycle](src/hooks/useVisitLog.ts) wakes sync on save, launch, reconnect and foregrounding. The worker pauses when the app leaves the foreground. The form keeps entries on a failed local write and guards against double submission.

## What I’d do next

I’d replace the local stub with an authenticated service so agents can recover synced visits if a phone is lost. The service would use the existing visit ID to prevent duplicates and acknowledge a visit only after storing it durably. I’d test this by dropping the connection after the server saves a visit but before the phone receives the acknowledgement, then checking that the retry leaves exactly one copy on the server.
## Design

- [Storage](src/visits.ts) uses a single insert for both the visit and its initial pending state. A nullable acknowledgement time identifies pending rows. Today's list uses local midnight boundaries and shows the newest visits first.
