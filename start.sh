#!/bin/bash
echo "Starting Carousel Generator..."

# Start backend
echo "[1/2] Starting backend (FastAPI on port 8000)..."
cd "$(dirname "$0")/backend"
"/c/Users/porte/AppData/Local/Programs/Python/Python311/python.exe" -m uvicorn main:app --host 0.0.0.0 --port 8000 --reload &
BACKEND_PID=$!

sleep 2

# Start frontend
echo "[2/2] Starting frontend (Vite on port 5173)..."
cd "$(dirname "$0")/frontend"
npm run dev &
FRONTEND_PID=$!

echo ""
echo "Both servers running!"
echo "  Backend:  http://localhost:8000"
echo "  Frontend: http://localhost:5173"
echo ""
echo "Make sure Ollama is running (ollama serve)"
echo "Press Ctrl+C to stop both servers"

trap "kill $BACKEND_PID $FRONTEND_PID 2>/dev/null" EXIT
wait
