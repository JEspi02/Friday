from fastapi import APIRouter, Depends
from typing import List, Optional
from pydantic import BaseModel
import asyncio

from core.models import ChartBar
from core.auth import get_current_user
from services.massive_data import fetch_candlesticks, fetch_quote, fetch_options, fetch_movers
from services.analysis_service import calculate_premium_indicators
from services.ai_service import scout
from core.mcp_client import mcp_client

router = APIRouter(prefix="/api", tags=["market"])

class AIRequest(BaseModel):
    prompt: str
    provider: str
    api_key: Optional[str] = None
    base_url: Optional[str] = None
    model_name: str = "lms-default"

class PromptRequest(BaseModel):
    prompt: str

@router.post("/ai/analyze")
async def analyze_market(req: AIRequest, user_id: str = Depends(get_current_user)):
    scout.initialize_client(
        provider=req.provider,
        api_key=req.api_key,
        base_url=req.base_url
    )

    analysis = await scout.get_analysis(req.prompt, req.model_name)
    return {"analysis": analysis}

@router.post("/ai")
async def ai_analysis(req: PromptRequest, user_id: str = Depends(get_current_user)):
    result = await mcp_client.query_data(req.prompt)
    return result

@router.get("/analysis/{ticker}")
def get_analysis(ticker: str, timeframe: str = "1D"):
    bars = fetch_candlesticks(ticker, timeframe)
    return calculate_premium_indicators(bars)

@router.get("/chart/{ticker}", response_model=List[ChartBar])
def get_chart(ticker: str, interval: str = "1D"):
    return fetch_candlesticks(ticker, interval)

@router.get("/quote/{ticker}")
def get_quote(ticker: str):
    return fetch_quote(ticker)

@router.get("/options/{ticker}")
def get_options(ticker: str):
    return fetch_options(ticker)

@router.get("/movers")
def get_movers():
    return fetch_movers()
