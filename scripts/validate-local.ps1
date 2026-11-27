$ErrorActionPreference = 'Stop'
Set-Location (Split-Path $PSScriptRoot -Parent)
$env:FIRESTORE_EMULATOR_HOST = '127.0.0.1:8080'
$env:FIREBASE_AUTH_EMULATOR_HOST = '127.0.0.1:9099'
$env:IPARTY_UPLOAD_SIMULATION = '1'
foreach ($check in @('lint', 'test:unit', 'test:rules', 'test:client', 'test:services', 'test:upload', 'test:migration', 'build')) {
  & npm.cmd run $check
  if ($LASTEXITCODE -ne 0) { throw "Falha na verificacao $check" }
}
