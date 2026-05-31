@echo off
chcp 65001 >nul
cd /d "%~dp0"

where node >nul 2>nul
if %errorlevel%==0 (
    node settings\settings-server.js
) else if exist "node\node.exe" (
    node\node.exe settings\settings-server.js
) else (
    echo.
    echo   未找到 Node.js，请执行以下任一操作：
    echo.
    echo   1. 安装 Node.js: https://nodejs.org/zh-cn
    echo   2. 将 node.exe 放入 node 文件夹
    echo.
    pause
    exit /b 1
)
pause
