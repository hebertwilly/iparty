$ErrorActionPreference = 'Stop'
Set-Location (Split-Path $PSScriptRoot -Parent)
$portableNode = Join-Path (Get-Location) '.tools/node22/node_modules/node/bin'
if (Test-Path (Join-Path $portableNode 'node.exe')) { $env:PATH = "$portableNode;$env:PATH" }
$portableJava = Join-Path (Get-Location) '.tools/jdk21/jdk-21.0.13+9'
if (Test-Path $portableJava) { $env:JAVA_HOME = $portableJava; $env:PATH = "$portableJava/bin;$env:PATH" }
$env:FIREBASE_EMULATORS_PATH = Join-Path (Get-Location) '.tools/emulators'
$env:XDG_CONFIG_HOME = Join-Path (Get-Location) '.tools/config'
$cli = Join-Path (Get-Location) '.tools/node_modules/firebase-tools/lib/bin/firebase.js'
if (!(Test-Path $cli)) { throw 'Instale Firebase CLI local conforme docs/validacao-local.md.' }
& node $cli emulators:start --only firestore,auth --project demo-iparty-rules
exit $LASTEXITCODE
