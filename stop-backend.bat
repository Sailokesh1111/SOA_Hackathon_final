@echo off
title Stop All BistroFlow Backend Services
color 0C

echo ===============================================================================
echo            Stopping BistroFlow Microservices on Ports 8761, 8080-8083
echo ===============================================================================
echo.

powershell -Command "$ports = 8761, 8080, 8081, 8082, 8083; foreach ($p in $ports) { $conns = Get-NetTCPConnection -LocalPort $p -State Listen -ErrorAction SilentlyContinue; if ($conns) { foreach ($c in $conns) { Stop-Process -Id $c.OwningProcess -Force -ErrorAction SilentlyContinue; Write-Host ('Stopped process ' + $c.OwningProcess + ' on port ' + $p) } } else { Write-Host ('Port ' + $p + ' is clean') } }"

echo.
echo All backend ports are now clean and ready!
echo.
pause

