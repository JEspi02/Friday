from pydantic import BaseModel, Field
from typing import Dict, Any, Optional

class StockQuoteArgs(BaseModel):
    ticker: str = Field(..., description="The stock ticker symbol")

class HistoricalDataArgs(BaseModel):
    ticker: str = Field(..., description="The stock ticker symbol")
    interval: str = Field("1D", description="Time interval: '1m', '5m', '15m', '1h', '4h', '1D'")

class NoArgs(BaseModel):
    pass

EXPECTED_TOOLS: Dict[str, type[BaseModel]] = {
    "get_stock_quote": StockQuoteArgs,
    "get_market_movers": NoArgs,
    "get_historical_data": HistoricalDataArgs
}

class MCPToolResponse(BaseModel):
    ok: bool
    source: str
    tool: str
    payload: Any
    error_code: Optional[str] = None
    latency_ms: float = 0.0
    degraded: bool = False
