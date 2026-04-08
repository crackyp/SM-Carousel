@echo off
echo Starting Carousel Generator...
echo.

:: Start backend
echo [1/2] Starting backend (FastAPI on port 8000)...
start "Backend" cmd /k "cd /d H:\programz\Social Media Carousels\backend && C:\Users\porte\AppData\Local\Programs\Python\Python311\python.exe -m uvicorn main:app --host 0.0.0.0 --port 8000 --reload"

:: Wait a moment for backend to start
timeout /t 3 /nobreak >nul

:: Start frontend
echo [2/2] Starting frontend (Vite on port 5173)...
start "Frontend" cmd /k "cd /d H:\programz\Social Media Carousels\frontend && npm run dev"

:: Wait for frontend to be ready then open browser
timeout /t 3 /nobreak >nul
start "" http://localhost:5173

echo.
echo Both servers starting!
echo   Backend:  http://localhost:8000
echo   Frontend: http://localhost:5173
echo.
echo Make sure Ollama is running (ollama serve)
pause
