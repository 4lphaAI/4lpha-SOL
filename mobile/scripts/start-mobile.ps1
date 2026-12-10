# Opens the 4lpha mobile app for viewing: starts the Android emulator, the Metro
# dev server and the installed development build. Safe to run again: whatever is
# already running is reused. Launched by "Start 4lpha Mobile.cmd" in the repo root.
# Moves no money and signs nothing: it only shows the app.

param([string]$Avd = 'seeker-test')

$ErrorActionPreference = 'Stop'
$mobile = Split-Path -Parent $PSScriptRoot

function Say([string]$text) { Write-Host "  $text" }
function Fail([string]$text) { Write-Host ''; Write-Host "  $text" -ForegroundColor Red; exit 1 }

# ---- tools
$sdk = $env:ANDROID_HOME
if (-not $sdk -or -not (Test-Path $sdk)) { $sdk = Join-Path $env:LOCALAPPDATA 'Android\Sdk' }
$adb = Join-Path $sdk 'platform-tools\adb.exe'
$emulator = Join-Path $sdk 'emulator\emulator.exe'
if (-not (Test-Path $adb) -or -not (Test-Path $emulator)) { Fail "Android SDK not found in $sdk. Install it first (see CLAUDE.md, Mobile notes)." }
$env:ANDROID_HOME = $sdk
if (-not $env:JAVA_HOME -or -not (Test-Path $env:JAVA_HOME)) {
  $jdk = Get-ChildItem 'C:\Program Files\Microsoft' -Directory -Filter 'jdk-17*' -ErrorAction SilentlyContinue | Select-Object -First 1
  if ($jdk) { $env:JAVA_HOME = $jdk.FullName }
}

$app = (Get-Content (Join-Path $mobile 'app.json') -Raw | ConvertFrom-Json).expo
$package = $app.android.package
$devUrl = "exp+$($app.slug)://expo-development-client/?url=http%3A%2F%2Flocalhost%3A8081"

function Get-Serial {
  $line = & $adb devices | Select-String '^(emulator-\d+)\s+device' | Select-Object -First 1
  if ($line) { return $line.Matches[0].Groups[1].Value }
  return $null
}

function Test-Metro {
  # Metro listens on 8081 once it is ready to serve
  try {
    $client = New-Object Net.Sockets.TcpClient
    $ok = $client.ConnectAsync('127.0.0.1', 8081).Wait(1500)
    $client.Close()
    return $ok
  } catch { return $false }
}

Write-Host ''
Write-Host '  4lpha mobile' -ForegroundColor Green
Write-Host ''

# ---- 1. emulator
& $adb start-server | Out-Null
$serial = Get-Serial
if (-not $serial) {
  $avds = & $emulator -list-avds
  if ($avds -notcontains $Avd) { Fail "Emulator '$Avd' does not exist. Create it with: npx solana-mobile@latest emulator create $Avd" }
  Say "Starting emulator $Avd ..."
  Start-Process -FilePath $emulator -ArgumentList @('-avd', $Avd)
  $deadline = (Get-Date).AddMinutes(4)
  while (-not ($serial = Get-Serial)) {
    if ((Get-Date) -gt $deadline) { Fail 'The emulator did not come up in 4 minutes.' }
    Start-Sleep -Seconds 2
  }
} else {
  Say "Emulator already running ($serial)."
}
Say 'Waiting for Android to finish booting ...'
$deadline = (Get-Date).AddMinutes(4)
while ((& $adb -s $serial shell getprop sys.boot_completed 2>$null) -ne '1') {
  if ((Get-Date) -gt $deadline) { Fail 'Android did not finish booting in 4 minutes.' }
  Start-Sleep -Seconds 2
}

# ---- 2. app installed? If not, build and install it (first run on a new emulator)
$installed = (& $adb -s $serial shell pm list packages $package) -match [regex]::Escape("package:$package")
if (-not $installed) {
  Say "The app is not installed on $serial yet. Building it (first time takes several minutes) ..."
  $build = "Set-Location '$mobile'; `$host.UI.RawUI.WindowTitle = '4lpha mobile - build and Metro'; npx.cmd expo run:android --device $serial"
  Start-Process powershell.exe -ArgumentList @('-NoExit', '-NoProfile', '-Command', $build)
  Say 'A new window builds the app, installs it and opens it. Keep that window open while you use the app.'
  exit 0
}

# ---- 3. Metro dev server
if (Test-Metro) {
  Say 'Metro already running on port 8081.'
} else {
  Say 'Starting Metro (dev server) in its own window ...'
  $metro = "Set-Location '$mobile'; `$host.UI.RawUI.WindowTitle = '4lpha mobile - Metro'; npx.cmd expo start --dev-client"
  Start-Process powershell.exe -ArgumentList @('-NoExit', '-NoProfile', '-Command', $metro)
  $deadline = (Get-Date).AddMinutes(2)
  while (-not (Test-Metro)) {
    if ((Get-Date) -gt $deadline) { Fail 'Metro did not start in 2 minutes. Look at the Metro window for the error.' }
    Start-Sleep -Seconds 2
  }
}

# ---- 4. open the app
& $adb -s $serial reverse tcp:8081 tcp:8081 | Out-Null
& $adb -s $serial shell am force-stop $package | Out-Null
& $adb -s $serial shell am start -a android.intent.action.VIEW -d $devUrl | Out-Null
Say 'App opened in the emulator window.'
Write-Host ''
Say 'Keep the emulator window and the Metro window open while you look around.'
Say 'To stop: close both windows.'
Say 'If the app says it cannot connect: run this file again, or tap Reload in the app.'
Write-Host ''
