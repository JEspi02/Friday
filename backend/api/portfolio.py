from fastapi import APIRouter, Depends
import asyncio

from core.database import get_portfolio, save_portfolio, get_watchlist, save_watchlist
from core.auth import get_current_user

router = APIRouter(prefix="/api", tags=["portfolio"])

@router.get("/portfolio")
async def fetch_portfolio(user_id: str = Depends(get_current_user)):
    return await asyncio.to_thread(get_portfolio, user_id)

@router.post("/portfolio")
async def update_portfolio(symbols: list[str], user_id: str = Depends(get_current_user)):
    await asyncio.to_thread(save_portfolio, user_id, symbols)
    return {"status": "ok"}

@router.get("/watchlist")
async def fetch_watchlist(user_id: str = Depends(get_current_user)):
    return await asyncio.to_thread(get_watchlist, user_id)

@router.post("/watchlist")
async def update_watchlist(symbols: list[str], user_id: str = Depends(get_current_user)):
    await asyncio.to_thread(save_watchlist, user_id, symbols)
    return {"status": "ok"}
