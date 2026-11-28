# Starts the game server on this PC and opens it in your browser.
# Other devices on the same Wi-Fi can join using the network address printed below.
$ErrorActionPreference = 'Stop'
Set-Location $PSScriptRoot
if (-not (Get-Command node -ErrorAction SilentlyContinue)) { Write-Host "Node.js is not installed. Install the LTS version from https://nodejs.org" -ForegroundColor Red; exit 1 }
if (-not (Test-Path node_modules)) { Write-Host "Installing dependencies (first run only)..."; npm install --omit=dev --no-audit --no-fund | Out-Null }
$port = 3000
while ($port -lt 3020 -and (Get-NetTCPConnection -LocalPort $port -State Listen -ErrorAction SilentlyContinue)) { $port++ }
$env:PORT = "$port"
$ip = (Get-NetIPAddress -AddressFamily IPv4 -ErrorAction SilentlyContinue | Where-Object { $_.IPAddress -notlike '127.*' -and $_.IPAddress -notlike '169.254*' -and $_.PrefixOrigin -ne 'WellKnown' } | Select-Object -First 1).IPAddress
Write-Host ""
Write-Host "  GAME COLLECTIONS - running on this PC" -ForegroundColor Red
Write-Host "  This computer:        http://localhost:$port" -ForegroundColor Yellow
if ($ip) { Write-Host "  Same Wi-Fi devices:   http://${ip}:$port" -ForegroundColor Yellow }
Write-Host "  Keep this window open. Close it to stop."
Write-Host ""
Start-Job -ScriptBlock { param($p) Start-Sleep 2; Start-Process "http://localhost:$p" } -ArgumentList $port | Out-Null
node server.js
