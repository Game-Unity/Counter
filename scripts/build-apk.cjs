const { spawnSync } = require('node:child_process');
const fs = require('node:fs');
const path = require('node:path');

const projectRoot = path.resolve(__dirname, '..');
const androidRoot = path.join(projectRoot, 'android');
const localJdk = 'C:\\Program Files\\Eclipse Adoptium\\jdk-21.0.13.10002-hotspot';
const javaHome = process.env.JAVA_HOME || (fs.existsSync(localJdk) ? localJdk : '');

if (!javaHome) {
  console.error('JDK 21 was not found. Set JAVA_HOME and run the command again.');
  process.exit(1);
}

const gradleWrapper = path.join(
  androidRoot,
  process.platform === 'win32' ? 'gradlew.bat' : 'gradlew',
);
const command = process.platform === 'win32' ? process.env.ComSpec || 'cmd.exe' : gradleWrapper;
const args = process.platform === 'win32'
  ? ['/d', '/s', '/c', 'gradlew.bat assembleDebug']
  : ['assembleDebug'];
const result = spawnSync(command, args, {
  cwd: androidRoot,
  env: { ...process.env, JAVA_HOME: javaHome },
  stdio: 'inherit',
});

if (result.error) {
  console.error(result.error.message);
  process.exit(1);
}

process.exit(result.status ?? 1);
