@echo off
cd /d "%~dp0"
title Eureka Server (Port 8761)
echo Starting Eureka Server on Port 8761...
.\mvnw.bat -pl eureka-server spring-boot:run
pause
