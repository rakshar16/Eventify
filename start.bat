@echo off
cd /d "%~dp0"
where java >nul 2>&1 || (echo Install Java 17 or newer & pause & exit /b 1)
where mvn >nul 2>&1 || (echo Maven not found in PATH & pause & exit /b 1)
where npm >nul 2>&1 || (echo Node.js not found & pause & exit /b 1)
set /p DB_USER=MySQL username [root]: 
if "%DB_USER%"=="" set DB_USER=root
set /p DB_PASSWORD=MySQL password (visible in this local window): 
set /p ADMIN_PASSWORD=Admin password (optional, visible locally): 
start "Eventify Backend" /D "%~dp0backend" cmd /k mvn spring-boot:run
start "Eventify Frontend" /D "%~dp0frontend" cmd /k "npm install && npm run dev"
echo Open http://localhost:5173 after both servers finish starting.
pause
