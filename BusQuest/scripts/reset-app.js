// Start a separate development session. Never clear the whole Expo Go app.
const { execFileSync, spawnSync } = require('node:child_process');
const { existsSync } = require('node:fs');
const path = require('node:path');

const args = process.argv.slice(2);
if (args.length && (args.length !== 1 || args[0] !== '--android')) {
  console.log('npm run reset-app          Open the BusQuest reset screen on your phone.');
  console.log('npm run reset-app -- --android   Also reset location for Expo Go via ADB (all projects).');
  process.exit(args[0] === '--help' ? 0 : 1);
}

if (args[0] === '--android') {
  const sdk = process.env.ANDROID_HOME || process.env.ANDROID_SDK_ROOT ||
    path.join(process.env.LOCALAPPDATA || '', 'Android', 'Sdk');
  const tool = path.join(sdk, 'platform-tools', process.platform === 'win32' ? 'adb.exe' : 'adb');
  const adb = (...command) => execFileSync(existsSync(tool) ? tool : 'adb', ['shell', ...command], { stdio: 'inherit' });
  const app = 'host.exp.exponent';
  console.log('Resetting location permission for Expo Go, shared by all its projects.');
  try {
    // Android remembers repeated denials. Clear those flags so the OS can ask again.
    for (const level of ['FINE', 'COARSE']) {
      const permission = `android.permission.ACCESS_${level}_LOCATION`;
      adb('pm', 'revoke', app, permission);
      adb('pm', 'clear-permission-flags', app, permission, 'user-set', 'user-fixed');
    }
  } catch {
    console.error('Could not finish the permission reset. Connect one authorized Android device with Expo Go or run without --android.');
    process.exit(1);
  }
}

// Keep 8081 available for the transit API. Only this Metro process enables the screen.
const result = spawnSync(process.execPath, [require.resolve('expo/bin/cli'), 'start', '--port', '8082'], {
  env: { ...process.env, EXPO_PUBLIC_BUSQUEST_RESET: '1' },
  stdio: 'inherit',
});
if (result.error) throw result.error;
process.exitCode = result.status ?? 1;
