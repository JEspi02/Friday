from fastapi import APIRouter, Depends
from typing import List
import asyncio

from core.models import DrawingCreate, DrawingResponse
from core.database import save_drawing, get_drawings, delete_drawings
from core.auth import get_current_user

router = APIRouter(prefix="/api/drawings", tags=["drawings"])

@router.get("/{ticker}", response_model=List[DrawingResponse])
async def fetch_drawings(ticker: str, user_id: str = Depends(get_current_user)):
    return await asyncio.to_thread(get_drawings, user_id, ticker)

@router.post("/{ticker}", response_model=DrawingResponse)
async def create_drawing(ticker: str, drawing: DrawingCreate, user_id: str = Depends(get_current_user)):
    return await asyncio.to_thread(save_drawing, user_id, ticker, drawing.model_dump())

@router.delete("/{ticker}")
async def remove_drawings(ticker: str, user_id: str = Depends(get_current_user)):
    await asyncio.to_thread(delete_drawings, user_id, ticker)
    return {"status": "ok"}
