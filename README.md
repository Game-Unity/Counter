# Geldzaehler Android-App

Die Capacitor-App verwendet ausschließlich lokale Dateien aus `www`. Schriftarten, Styles, JavaScript und HTML werden in der APK ausgeliefert; für den Betrieb ist keine Internetverbindung erforderlich.

## Debug-APK bauen

Vor dem ersten Build müssen JDK 21 und Android SDK 37 mit Build-Tools 37.0.0 installiert sein. Danach im Projektordner ausführen:

```powershell
npm run apk:debug
```

Der Befehl synchronisiert die aktuellen Dateien aus `www` nach Android und baut anschließend die Debug-APK. Die erzeugte Datei liegt unter:

```text
android\app\build\outputs\apk\debug\app-debug.apk
```

## GitHub

Änderungen können mit Git auf `main` übertragen werden:

```powershell
git add .
git commit -m "Beschreibung der Änderung"
git push
```

Jeder Push auf `main` startet GitHub Actions und erzeugt dort die Debug-APK als Workflow-Artefakt.
