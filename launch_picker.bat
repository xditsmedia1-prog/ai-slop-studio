@echo off
cd /d "%~dp0"
where py >nul 2>&1
if %ERRORLEVEL%==0 (
  py -3.14 studio_server.py
) else (
  python studio_server.py
)
