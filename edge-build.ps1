$ErrorActionPreference='Stop'
Set-Location $PSScriptRoot
$env:VITE_LEDGER='server'
npm run build -- --outDir dist-edge
if ($LASTEXITCODE) {throw 'Build failed'}
Copy-Item edge-headers.txt dist-edge/_headers
npx astryx doctor --built dist-edge
if ($LASTEXITCODE) {throw 'Inspect doctor report'}
