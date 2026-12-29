@echo off
cd /d "%~dp0"
WeatherMapServer.exe
if errorlevel 1 echo Viewer server could not start. Check whether port 8080 is in use.
pause

