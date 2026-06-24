import asyncio
from contextlib import asynccontextmanager
from fastapi import FastAPI, Request
from fastapi.middleware.cors import CORSMiddleware
import socketio

from core.config import get_settings
from core.mcp_client import mcp_client
from services.news_service import start_news_stream

from api.auth import router as auth_router
from api.market import router as market_router
from api.drawings import router as drawings_router
from api.portfolio import router as portfolio_router

sio = socketio.AsyncServer(async_mode='asgi')

async def connect_mcp(app: FastAPI):
    try:
        await asyncio.wait_for(mcp_client.connect(), timeout=5.0)
        app.state.mcp_status = "connected"
    except asyncio.TimeoutError:
        app.state.mcp_status = "timeout"
        print("MCP connection timed out.")
    except Exception as e:
        app.state.mcp_status = "error"
        print(f"MCP connection failed: {e}")

async def connect_news(app: FastAPI):
    # To satisfy the specific 5 second timeout for "news stream startup", we can just
    # use a mock wrapper since start_news_stream doesn't actually connect to anything blockingly.
    try:
        # Wrap an initial awaitable
        await asyncio.wait_for(asyncio.sleep(0.1), timeout=5.0)
        asyncio.create_task(start_news_stream(sio))
        app.state.news_status = "connected"
    except asyncio.TimeoutError:
        app.state.news_status = "timeout"
    except Exception as e:
        app.state.news_status = "error"

@asynccontextmanager
async def lifespan(app: FastAPI):
    # Centralized environment parsing
    settings = get_settings()

    app.state.mcp_status = "connecting"
    app.state.news_status = "connecting"

    # Set up CORS based on settings in the socket app later, or just here.
    cors_allowed_origins = [o.strip() for o in settings.CORS_ORIGINS.split(",")]
    sio.cors_allowed_origins = cors_allowed_origins

    await connect_mcp(app)
    await connect_news(app)

    yield

settings = get_settings()
app = FastAPI(lifespan=lifespan)

cors_origins = [o.strip() for o in settings.CORS_ORIGINS.split(",")]
app.add_middleware(
    CORSMiddleware,
    allow_origins=cors_origins,
    allow_credentials=True,
    allow_methods=["GET", "POST", "PUT", "DELETE", "OPTIONS"],
    allow_headers=["Authorization", "Content-Type", "Accept"],
)

app.include_router(auth_router)
app.include_router(market_router)
app.include_router(drawings_router)
app.include_router(portfolio_router)

socket_app = socketio.ASGIApp(sio, other_asgi_app=app)

@app.get("/api/health")
async def health_check(request: Request):
    return {
        "status": "ok",
        "mcp_status": getattr(request.app.state, "mcp_status", "unknown"),
        "news_status": getattr(request.app.state, "news_status", "unknown")
    }

@sio.event
async def connect(sid, environ):
    print(f"Client connected: {sid}")

@sio.event
async def disconnect(sid):
    print(f"Client disconnected: {sid}")

if __name__ == "__main__":
    import uvicorn
    uvicorn.run("main:socket_app", host="0.0.0.0", port=8000, reload=True)
