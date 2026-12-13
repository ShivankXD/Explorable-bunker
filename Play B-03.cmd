@echo off
cd /d "%~dp0"
title B-03 local server - close to stop
node serve.mjs --open
if errorlevel 1 pause
