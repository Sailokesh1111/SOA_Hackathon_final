@echo off
cd /d "%~dp0"
title BistroFlow Frontend (Port 5173)
echo Starting BistroFlow Vite React Frontend on Port 5173...
npm --prefix frontend run dev
pause
