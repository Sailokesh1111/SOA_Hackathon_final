@echo off
title BistroFlow - Microservices Backend Launcher
color 0A

echo ===============================================================================
echo            BistroFlow Multi-Channel Restaurant Management System
echo            SOA Project 3.1 - Spring Boot Microservices Launcher
echo ===============================================================================
echo.

cd /d "%~dp0"

echo [1/5] Starting Eureka Discovery Server on Port 8761...
start "Eureka Server [Port 8761]" cmd /k "title Eureka Server (8761) & .\mvnw.bat -pl eureka-server spring-boot:run"
echo Waiting 15 seconds for Eureka registry initialization...
timeout /t 15 /nobreak >nul

echo [2/5] Starting rs1 User Service on Port 8081...
start "rs1 User Service [Port 8081]" cmd /k "title User Service (8081) & .\mvnw.bat -pl rs1 spring-boot:run"
timeout /t 5 /nobreak >nul

echo [3/5] Starting rs2 Menu & Inventory Service on Port 8082...
start "rs2 Menu Service [Port 8082]" cmd /k "title Menu Service (8082) & .\mvnw.bat -pl rs2 spring-boot:run"
timeout /t 5 /nobreak >nul

echo [4/5] Starting rs3 Order & KDS Execution Service on Port 8083...
start "rs3 Order Service [Port 8083]" cmd /k "title Order Service (8083) & .\mvnw.bat -pl rs3 spring-boot:run"
timeout /t 5 /nobreak >nul

echo [5/5] Starting API Gateway on Port 8080...
start "API Gateway [Port 8080]" cmd /k "title API Gateway (8080) & .\mvnw.bat -pl api-gateway spring-boot:run"

echo.
echo ===============================================================================
echo ALL 5 BACKEND MICROSERVICES HAVE BEEN LAUNCHED IN SEPARATE TERMINALS:
echo   Eureka Registry    : http://localhost:8761
echo   Central Swagger UI : http://localhost:8080/swagger-ui.html
echo   API Gateway        : http://localhost:8080
echo   User Service       : http://localhost:8081 (Swagger: /swagger-ui/index.html)
echo   Menu Service       : http://localhost:8082 (Swagger: /swagger-ui/index.html)
echo   Order Service      : http://localhost:8083 (Swagger: /swagger-ui/index.html)
echo.
echo Frontend is running on: http://localhost:5173
echo ===============================================================================
echo.
pause
