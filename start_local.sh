#!/usr/bin/env bash

# Terminal color codes
GREEN='\033[0;32m'
CYAN='\033[0;36m'
YELLOW='\033[1;33m'
NC='\033[0m' # No Color

echo -e "${CYAN}====================================================${NC}"
echo -e "${CYAN}        Starting DeFiShield AI Web Application       ${NC}"
echo -e "${CYAN}====================================================${NC}"

# Root directory
ROOT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
BACKEND_DIR="$ROOT_DIR/backend"
FRONTEND_DIR="$ROOT_DIR/frontend"

# Cleanup function on Ctrl+C
cleanup() {
    echo -e "\n${YELLOW}Shutting down DeFiShield AI services...${NC}"
    kill $BACKEND_PID 2>/dev/null
    kill $FRONTEND_PID 2>/dev/null
    exit 0
}
trap cleanup SIGINT SIGTERM

# 1. Start Backend Server
echo -e "\n${GREEN}[1/2] Starting FastAPI Backend on http://127.0.0.1:8000 ...${NC}"
cd "$BACKEND_DIR"
source venv/bin/activate
python -m uvicorn app.main:app --host 127.0.0.1 --port 8000 &
BACKEND_PID=$!

# Wait briefly for backend to initialize
sleep 2

# 2. Start Frontend Server
echo -e "${GREEN}[2/2] Starting React + Vite Frontend on http://127.0.0.1:5173 ...${NC}"
cd "$FRONTEND_DIR"
npx vite --port 5173 --host 127.0.0.1 &
FRONTEND_PID=$!

echo -e "\n${CYAN}====================================================${NC}"
echo -e "${GREEN}✓ DeFiShield AI is live on your Localhost!${NC}"
echo -e "${CYAN}  • Web Application : http://127.0.0.1:5173${NC}"
echo -e "${CYAN}  • Swagger API Docs: http://127.0.0.1:8000/docs${NC}"
echo -e "${CYAN}====================================================${NC}"
echo -e "${YELLOW}Press [CTRL+C] anytime in this terminal to stop both servers.${NC}\n"

# Open browser automatically on macOS
if [[ "$OSTYPE" == "darwin"* ]]; then
    sleep 1
    open "http://127.0.0.1:5173"
fi

wait $BACKEND_PID $FRONTEND_PID

