@echo off
title The Devil's Plan - Local
cd /d "%~dp0"
if not exist node_modules call npm install --omit=dev
start "" http://localhost:3000
node server.js
pause
