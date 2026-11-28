@echo off
title BistroFlow / Maison Aurelia - Automated Test Suite
cd /d "%~dp0"
echo ===============================================================================
echo   Running JUnit 5, AssertJ & Spring Boot Test Suite Across All Microservices
echo ===============================================================================
echo.
call .\mvnw.bat test -B
echo.
pause
