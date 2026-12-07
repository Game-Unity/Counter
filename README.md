# Counter Android App

Counter is a Capacitor app that uses only local files from `www`. Fonts, styles, JavaScript, and HTML are bundled in the APK, so no internet connection is required at runtime.

## Build the debug APK

Before the first build, install JDK 21 and Android SDK 37 with Build Tools 37.0.0. Then run this command from the project folder:

```powershell
npm run apk:debug
```

The command synchronizes the current files from `www` to Android and builds the debug APK. The generated file is located at:

```text
android\app\build\outputs\apk\debug\app-debug.apk
```

## GitHub

Push changes to `main` with Git:

```powershell
git add .
git commit -m "Describe the change"
git push
```

Every push to `main` starts GitHub Actions and creates a debug APK as a workflow artifact.

To publish a GitHub Release with an attached APK, create and push a version tag:

```powershell
git tag v1.0.1
git push origin v1.0.1
```
