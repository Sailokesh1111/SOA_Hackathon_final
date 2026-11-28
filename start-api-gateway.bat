@echo off
cd /d "%~dp0"
title API Gateway (Port 8080)
echo Starting Spring Cloud API Gateway on Port 8080...
.\mvnw.bat -pl api-gateway spring-boot:run
pause
