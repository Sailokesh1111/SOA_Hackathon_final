@echo off
cd /d "%~dp0"
title rs1 User Service (Port 8081)
echo Starting rs1 User Service on Port 8081...
.\mvnw.bat -pl rs1 spring-boot:run
pause
