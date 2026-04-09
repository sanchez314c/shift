@echo off
REM SHIFT — Transform From Within
REM Run script for development (Windows)

cd /d "%~dp0"

IF NOT EXIST "node_modules" (
    echo   Installing dependencies...
    npm install
)

echo.
echo   ╔═══════════════════════════════════════╗
echo   ║                                       ║
echo   ║     S H I F T                         ║
echo   ║     Transform From Within             ║
echo   ║                                       ║
echo   ║     App:    http://localhost:5193      ║
echo   ║     Server: http://localhost:5194      ║
echo   ║                                       ║
echo   ╚═══════════════════════════════════════╝
echo.

npm run dev
