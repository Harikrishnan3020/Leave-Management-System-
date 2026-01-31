<#
.SYNOPSIS
    Automated setup and startup script for the Leave Management System.

.DESCRIPTION
    This script handles the initialization of both the Python/Flask backend
    and the React/TypeScript frontend. It performs the following steps:
    1. Checks for Python and Node.js prerequisites.
    2. Sets up the Python virtual environment and installs dependencies.
    3. Initializes the SQLite database with seed data.
    4. Installs Node.js dependencies for the frontend.
    5. Starts both backend and frontend servers.
    6. Launches the application in the default web browser.

.NOTES
    Version: 1.0.0
    Last Updated: 2026-01-31
#>
# Leave Management System - Setup and Run Script
# This script automates the setup of both backend and frontend

Write-Host "================================" -ForegroundColor Cyan
Write-Host "Leave Management System Setup" -ForegroundColor Cyan
Write-Host "================================" -ForegroundColor Cyan
Write-Host ""

# Check if Python is installed
Write-Host "[1/6] Checking Python installation..." -ForegroundColor Yellow
try {
    $pythonVersion = python --version 2>&1
    Write-Host "✓ $pythonVersion found" -ForegroundColor Green
} catch {
    Write-Host "✗ Python is not installed or not in PATH" -ForegroundColor Red
    Write-Host "Please install Python 3.8+ from https://www.python.org/downloads/" -Fore ForegroundColor Red
    exit 1
}

# Check if Node.js is installed
Write-Host "[2/6] Checking Node.js installation..." -ForegroundColor Yellow
try {
    $nodeVersion = node --version 2>&1
    Write-Host "✓ Node.js $nodeVersion found" -ForegroundColor Green
} catch {
    Write-Host "✗ Node.js is not installed or not in PATH" -ForegroundColor Red
    Write-Host "Please install Node.js from https://nodejs.org/" -ForegroundColor Red
    exit 1
}

Write-Host ""
Write-Host "================================" -ForegroundColor Cyan
Write-Host "Setting up Backend (Python/Flask)" -ForegroundColor Cyan
Write-Host "================================" -ForegroundColor Cyan
Write-Host ""

# Setup Backend
Write-Host "[3/6] Setting up Python backend..." -ForegroundColor Yellow
Set-Location backend

# Create virtual environment if it doesn't exist
if (-not (Test-Path "venv")) {
    Write-Host "Creating Python virtual environment..." -ForegroundColor Yellow
    python -m venv venv
    Write-Host "✓ Virtual environment created" -ForegroundColor Green
} else {
    Write-Host "✓ Virtual environment already exists" -ForegroundColor Green
}

# Activate virtual environment and install dependencies
Write-Host "Installing Python dependencies..." -ForegroundColor Yellow
.\venv\Scripts\activate
pip install -q -r requirements.txt
Write-Host "✓ Backend dependencies installed" -ForegroundColor Green

# Initialize database
Write-Host "Initializing database..." -ForegroundColor Yellow
python database.py
Write-Host "✓ Database initialized with sample data" -ForegroundColor Green

Set-Location ..

Write-Host ""
Write-Host "================================" -ForegroundColor Cyan
Write-Host "Setting up Frontend (React/TypeScript)" -ForegroundColor Cyan
Write-Host "================================" -ForegroundColor Cyan
Write-Host ""

# Setup Frontend
Write-Host "[4/6] Installing frontend dependencies..." -ForegroundColor Yellow
if (Test-Path "node_modules") {
    Write-Host "✓ node_modules already exists, skipping..." -ForegroundColor Green
} else {
    npm install
    Write-Host "✓ Frontend dependencies installed" -ForegroundColor Green
}

Write-Host ""
Write-Host "================================" -ForegroundColor Cyan
Write-Host "Starting Services" -ForegroundColor Cyan
Write-Host "================================" -ForegroundColor Cyan
Write-Host ""

Write-Host "[5/6] Starting backend server..." -ForegroundColor Yellow
Write-Host "Backend will run on http://localhost:5000" -ForegroundColor Cyan

# Start backend in new terminal
Start-Process powershell -ArgumentList "-NoExit", "-Command", "cd '$PWD\backend'; .\venv\Scripts\activate; python app.py"
Write-Host "✓ Backend started in new window" -ForegroundColor Green

# Wait a moment for backend to start
Start-Sleep -Seconds 3

Write-Host "[6/6] Starting frontend server..." -ForegroundColor Yellow
Write-Host "Frontend will run on http://localhost:5173" -ForegroundColor Cyan

# Start frontend in new terminal
Start-Process powershell -ArgumentList "-NoExit", "-Command", "cd '$PWD'; npm run dev"
Write-Host "✓ Frontend started in new window" -ForegroundColor Green

Write-Host ""
Write-Host "================================" -ForegroundColor Green
Write-Host "✓ Setup Complete!" -ForegroundColor Green
Write-Host "================================" -ForegroundColor Green
Write-Host ""
Write-Host "Application is starting up..." -ForegroundColor Cyan
Write-Host ""
Write-Host "URLs:" -ForegroundColor Yellow
Write-Host "  Frontend: http://localhost:5173" -ForegroundColor White
Write-Host "  Backend:  http://localhost:5000" -ForegroundColor White
Write-Host "  API:      http://localhost:5000/api" -ForegroundColor White
Write-Host ""
Write-Host "Test Users:" -ForegroundColor Yellow
Write-Host "  Employee: John Doe (ID: 1)" -ForegroundColor White
Write-Host "  Manager:  Mike Wilson (ID: 3)" -ForegroundColor White
Write-Host ""
Write-Host "Press Ctrl+C in the server windows to stop the servers" -ForegroundColor Yellow
Write-Host ""
Write-Host "Opening browser in 5 seconds..." -ForegroundColor Cyan
Start-Sleep -Seconds 5

# Open browser
Start-Process "http://localhost:5173"

Write-Host ""
Write-Host "Enjoy using the Leave Management System!" -ForegroundColor Green
Write-Host ""
Write-Host "NOTE: If the browser does not open, please visit http://localhost:5173 manually." -ForegroundColor Gray
