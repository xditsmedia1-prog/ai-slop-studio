<#
.SYNOPSIS
  Universal one-command Windows installer for Anti-Slop Studio.
.DESCRIPTION
  Creates .venv, installs core Python packages, copies .env.example -> .env (never overwrites),
  installs remotion-engine npm deps, builds studio-ui/, checks FFmpeg, and runs pipeline.doctor.
  Heavy ML/TTS/GPU packages and Whisper weights are opt-in via switches.
.EXAMPLE
  .\setup.ps1
  .\setup.ps1 -WithTts -WithWhisperModel -WithDev
  .\setup.ps1 -All
#>
param(
  [switch]$WithDev,
  [switch]$WithTts,
  [switch]$WithGpu,
  [switch]$WithWhisperModel,
  [switch]$All
)

$ErrorActionPreference = "Stop"
Set-Location $PSScriptRoot

if ($All) {
  $WithDev = $true
  $WithTts = $true
  $WithWhisperModel = $true
}

Write-Host "=== Anti-Slop Studio Setup (Windows) ===" -ForegroundColor Cyan

# 1. Detect Python >= 3.10
$pyCmd = $null
foreach ($cand in @("py -3.14", "py -3.13", "py -3.12", "py -3.11", "py -3.10", "py -3", "python3", "python")) {
  $parts = $cand.Split(" ")
  $exe = $parts[0]
  if (-not (Get-Command $exe -ErrorAction SilentlyContinue)) { continue }
  $pyArgs = @()
  if ($parts.Length -gt 1) { $pyArgs += $parts[1..($parts.Length - 1)] }
  $ver = & $exe @pyArgs -c "import sys; print(f'{sys.version_info[0]}.{sys.version_info[1]}' if sys.version_info >= (3,10) else '')" 2>$null
  if ($LASTEXITCODE -eq 0 -and $ver) {
    $pyCmd = @{ Exe = $exe; Args = $pyArgs; Ver = $ver.Trim() }
    break
  }
}
if (-not $pyCmd) {
  throw "Python 3.10+ not found. Install via: winget install Python.Python.3.12"
}
Write-Host "[OK] Found Python $($pyCmd.Ver) via $($pyCmd.Exe) $($pyCmd.Args -join ' ')"

# 2. Create .venv if missing
$venvPy = Join-Path $PSScriptRoot ".venv\Scripts\python.exe"
if (-not (Test-Path $venvPy)) {
  Write-Host "[..] Creating Python virtual environment (.venv)..."
  & $pyCmd.Exe @($pyCmd.Args) -m venv .venv
}

Write-Host "[..] Upgrading pip & installing requirements-core.txt..."
& $venvPy -m pip install --upgrade pip
& $venvPy -m pip install -r requirements-core.txt

if ($WithDev) {
  Write-Host "[..] Installing requirements-dev.txt..."
  & $venvPy -m pip install -r requirements-dev.txt
}
if ($WithTts) {
  Write-Host "[..] Installing requirements-tts.txt..."
  & $venvPy -m pip install -r requirements-tts.txt
}
if ($WithGpu) {
  Write-Host "[..] Installing requirements-gpu.txt (torch/onnxruntime/rembg/mediapipe)..."
  & $venvPy -m pip install -r requirements-gpu.txt
}
if ($WithWhisperModel) {
  Write-Host "[..] Pre-caching Faster-Whisper base.en CPU int8 weights..."
  & $venvPy -c "from faster_whisper import WhisperModel; WhisperModel('base.en', device='cpu', compute_type='int8'); print('Cached base.en')"
}

# 3. Copy .env.example -> .env once (never overwrite user secrets!)
if (-not (Test-Path ".env") -and (Test-Path ".env.example")) {
  Copy-Item ".env.example" ".env"
  Write-Host "[OK] Created local .env from .env.example (edit BRAND_WATERMARK or optional API keys)."
}

# 4. Install Node / Remotion dependencies & build offline Studio UI
if (-not (Get-Command node -ErrorAction SilentlyContinue)) {
  throw "Node.js 20+ not found. Install via: winget install OpenJS.NodeJS.LTS"
}
Write-Host "[..] Installing remotion-engine packages (npm ci)..."
Push-Location "remotion-engine"
try {
  npm ci
  Write-Host "[..] Building offline Studio UI..."
  npm run build:ui
} finally {
  Pop-Location
}

# 5. Check FFmpeg / FFprobe
if (-not (Get-Command ffmpeg -ErrorAction SilentlyContinue) -or -not (Get-Command ffprobe -ErrorAction SilentlyContinue)) {
  Write-Warning "FFmpeg/FFprobe missing. Install via: winget install --id Gyan.FFmpeg"
} else {
  Write-Host "[OK] FFmpeg & FFprobe found."
}

# 6. Run Doctor healthcheck (auto-detects connected models & APIs)
Write-Host ""
& $venvPy -m pipeline.doctor --probe-ollama
Write-Host ""
Write-Host "Setup complete! Launch workbench: .\.venv\Scripts\python.exe studio_server.py (or double-click launch_picker.bat)" -ForegroundColor Green
