@echo off
echo ==============================================
echo   Starting Unfazed SaaS Platform
echo ==============================================
echo Starting Backend API Server on Port 5000...
start cmd /k "cd unfazed-backend && npm run dev"

timeout /t 3 /nobreak >nul

echo Starting Frontend Web App on Port 5173...
start cmd /k "cd unfazed-frontend && npm run dev"

echo Both services launched! 
echo Frontend: http://localhost:5173
echo Backend API: http://localhost:5000/api/health
pause
