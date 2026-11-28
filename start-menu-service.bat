@echo off
cd /d "%~dp0"
title rs2 Menu Service (Port 8082)
echo Starting rs2 Menu Service on Port 8082...
.\mvnw.bat -pl rs2 spring-boot:run
pause
