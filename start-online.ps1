# Starts the game server on this PC and opens a free public Cloudflare tunnel,
# so friends anywhere can join with the printed https://...trycloudflare.com link.
# Keep this window open while you play. Close it (or press Ctrl+C) to stop.
param([switch]$NoTunnel)
$ErrorActionPreference = 'Stop'
Set-Location $PSScriptRoot

function Say($text, $color = 'Gray') { Write-Host $text -ForegroundColor $color }

if (-not (Get-Command node -ErrorAction SilentlyContinue)) {
  Say "Node.js is not installed. Install the LTS version from https://nodejs.org and run this again." Red
  exit 1
}
if (-not (Test-Path node_modules)) { Say "Installing dependencies (first run only)..."; npm install --omit=dev --no-audit --no-fund | Out-Null }

# --- pick a free port (3000, 3001, ...) ---
$port = 3000
while ($port -lt 3020 -and (Get-NetTCPConnection -LocalPort $port -State Listen -ErrorAction SilentlyContinue)) { $port++ }

# --- start the game server ---
$env:PORT = "$port"
$server = Start-Process node -ArgumentList 'server.js' -PassThru -NoNewWindow
$ok = $false
for ($i = 0; $i -lt 30 -and -not $ok; $i++) {
  Start-Sleep -Milliseconds 500
  try { $ok = (Invoke-WebRequest -UseBasicParsing "http://localhost:$port/health" -TimeoutSec 2).Content -eq 'ok' } catch { }
}
if (-not $ok) { Say "The game server did not start. See the messages above." Red; exit 1 }
Say "Game server running on http://localhost:$port" Green
if ($NoTunnel) { Stop-Process -Id $server.Id -Force; Say "Self-test finished (no tunnel)."; exit 0 }

# --- get a working cloudflared ---
New-Item -ItemType Directory -Force tools | Out-Null
$cf = Join-Path $PSScriptRoot 'tools\cloudflared.exe'
function Test-Cloudflared { try { $v = & $cf --version 2>&1; return ($LASTEXITCODE -eq 0 -and "$v" -match 'cloudflared') } catch { return $false } }
if ((Test-Path $cf) -and -not (Test-Cloudflared)) { Say "Existing cloudflared is broken - downloading it again." Yellow; Remove-Item $cf -Force }
if (-not (Test-Path $cf)) {
  $arch = if ($env:PROCESSOR_ARCHITECTURE -eq 'x86') { '386' } else { 'amd64' }
  $url = "https://github.com/cloudflare/cloudflared/releases/latest/download/cloudflared-windows-$arch.exe"
  for ($try = 1; $try -le 3 -and -not (Test-Path $cf); $try++) {
    Say "Downloading cloudflared (one-time, about 60 MB) - attempt $try..."
    $tmp = "$cf.part"
    if (Test-Path $tmp) { Remove-Item $tmp -Force }
    & curl.exe -L --fail --retry 3 --silent --show-error -o $tmp $url
    if ($LASTEXITCODE -eq 0 -and (Test-Path $tmp)) {
      Move-Item $tmp $cf -Force
      if (-not (Test-Cloudflared)) { Say "Download was damaged, retrying." Yellow; Remove-Item $cf -Force }
    }
  }
  if (-not (Test-Path $cf)) { Say "Could not download cloudflared. Check your internet connection and try again." Red; Stop-Process -Id $server.Id -Force; exit 1 }
}

# --- open the tunnel ---
$log = Join-Path $PSScriptRoot 'tools\tunnel.log'
if (Test-Path $log) { Remove-Item $log -Force }
$tunnel = Start-Process $cf -ArgumentList "tunnel --no-autoupdate --url http://localhost:$port" -PassThru -WindowStyle Hidden -RedirectStandardError $log
$url = $null
for ($i = 0; $i -lt 90 -and -not $url; $i++) {
  Start-Sleep -Seconds 1
  if ($tunnel.HasExited) { break }
  if (Test-Path $log) {
    $m = Select-String -Path $log -Pattern 'https://[a-z0-9-]+\.trycloudflare\.com' | Select-Object -First 1
    if ($m) { $url = $m.Matches[0].Value }
  }
}
if ($url) {
  Say ""
  Say "  GAME COLLECTIONS is online!" Red
  Say "  Share this link with your friends:  $url" Yellow
  Say "  (The link can take up to 30 seconds to start working.)"
  Say "  Keep this window open. Close it to stop the server."
  Say ""
  try { Set-Clipboard $url; Say "  Link copied to clipboard." } catch { }
  Start-Process $url
} else {
  Say "Could not open a public link (details in tools\tunnel.log)." Red
  Say "The game still works on this PC: http://localhost:$port" Yellow
  Start-Process "http://localhost:$port"
}
try { Wait-Process -Id $server.Id }
finally { foreach ($p in @($tunnel, $server)) { if ($p -and -not $p.HasExited) { Stop-Process -Id $p.Id -Force -ErrorAction SilentlyContinue } } }
