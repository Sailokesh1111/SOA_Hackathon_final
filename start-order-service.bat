@echo off
cd /d "%~dp0"
title rs3 Order Service (Port 8083)
echo Starting rs3 Order Service on Port 8083...
.\mvnw.bat -pl rs3 spring-boot:run
pause
