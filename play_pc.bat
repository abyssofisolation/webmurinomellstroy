@echo off
cd /d "%~dp0web"
echo Starting Mellstroy Murino local test server at http://localhost:8766 ...
start "" "http://localhost:8766"
python -m http.server 8766
