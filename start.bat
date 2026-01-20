@echo off
setlocal
title 周周AI 启动器

echo ==========================================
echo           周周AI - 一键启动工具
echo ==========================================
echo.

:: 检查 Node.js 环境
node -v >nul 2>&1
if %errorlevel% neq 0 (
    echo [错误] 未检测到 Node.js。
    echo 请先安装 Node.js (建议 LTS 版本): https://nodejs.org/
    pause
    exit /b
)

:: 检查并安装依赖
if not exist node_modules (
    echo [系统] 正在检测到首次运行，正在安装必要组件...
    echo [提示] 这可能需要几分钟时间，取决于您的网络速度。
    call npm install
)

echo.
echo [系统] 环境准备就绪，正在启动本地服务器...
echo [提示] 浏览器将自动打开 http://localhost:3000
echo.

:: 启动开发服务器
call npm run dev

pause
