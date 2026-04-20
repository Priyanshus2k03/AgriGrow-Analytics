@echo off
REM Kill any process on port 8001
echo [*] Cleaning up stale processes on port 8001...
for /f "tokens=5" %%a in ('netstat -ano ^| findstr ":8001"') do (
    taskkill /PID %%a /F 2>nul
)

REM Wait a moment for port to be released
timeout /t 2 /nobreak

REM Start the backend
echo [*] Starting backend on port 8001...
python main.py
