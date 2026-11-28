# Starts the game server on this PC and opens a free public Cloudflare tunnel,
# so friends anywhere can join with the printed https://...trycloudflare.com link.
# Keep this window open while you play. Press Ctrl+C to stop.
$ErrorActionPreference = 'Stop'
Set-Location $PSScriptRoot
$port = 3000

if (-not (Get-Command node -ErrorAction SilentlyContinue)) {
  Write-Host "Node.js is not installed. Get it from https://nodejs.org (LTS) and run this again." -ForegroundColor Red
  Read-Host "Press Enter to exit"; exit 1
}
if (-not (Test-Path node_modules)) { Write-Host "Installing dependencies..."; npm install --omit=dev | Out-Null }

New-Item -ItemType Directory -Force tools | Out-Null
$cf = Join-Path $PSScriptRoot 'tools\cloudflared.exe'
if (-not (Test-Path $cf)) {
  Write-Host "Downloading cloudflared (one-time, ~60 MB)..."
  [Net.ServicePointManager]::SecurityProtocol = [Net.SecurityProtocolType]::Tls12
  Invoke-WebRequest -UseBasicParsing 'https://github.com/cloudflare/cloudflared/releases/latest/download/cloudflared-windows-amd64.exe' -OutFile $cf
}

$log = Join-Path $PSScriptRoot 'tools\tunnel.log'
if (Test-Path $log) { Remove-Item $log -Force }
$server = Start-Process node -ArgumentList 'server.js' -PassThru -NoNewWindow
Start-Sleep -Seconds 2
$tunnel = Start-Process $cf -ArgumentList "tunnel --no-autoupdate --url http://localhost:$port" -PassThru -WindowStyle Hidden -RedirectStandardError $log

$url = $null
for ($i = 0; $i -lt 60 -and -not $url; $i++) {
  Start-Sleep -Seconds 1
  if (Test-Path $log) {
    $m = Select-String -Path $log -Pattern 'https://[a-z0-9-]+\.trycloudflare\.com' | Select-Object -First 1
    if ($m) { $url = $m.Matches[0].Value }
  }
}
if ($url) {
  Write-Host ""
  Write-Host "  THE DEVIL'S PLAN is online!" -ForegroundColor Red
  Write-Host "  Share this link with your friends:  $url" -ForegroundColor Yellow
  Write-Host "  (It can take ~20 seconds before the link starts working.)"
  Write-Host "  Keep this window open. Press Ctrl+C to stop."
  Write-Host ""
  try { Set-Clipboard $url; Write-Host "  Link copied to clipboard." } catch {}
  Start-Process $url
} else {
  Write-Host "Could not get a tunnel link. Check tools\tunnel.log. The game still runs locally on http://localhost:$port" -ForegroundColor Red
}
try { Wait-Process -Id $server.Id }
finally {
  foreach ($p in @($tunnel, $server)) { if ($p -and -not $p.HasExited) { Stop-Process -Id $p.Id -Force -ErrorAction SilentlyContinue } }
}
