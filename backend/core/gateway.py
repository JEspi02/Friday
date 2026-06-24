import os
import time
from abc import ABC, abstractmethod
from core.mcp_lifecycle import mcp_lifecycle_client
from core.mcp_contract import MCPToolResponse
from services.ai_service import scout

class MarketDataGateway(ABC):
    @abstractmethod
    async def fetch_quote(self, ticker: str) -> MCPToolResponse:
        pass

class DirectMCPGateway(MarketDataGateway):
    async def fetch_quote(self, ticker: str) -> MCPToolResponse:
        start_time = time.perf_counter()
        response = await mcp_lifecycle_client.execute_tool("get_stock_quote", {"ticker": ticker})
        elapsed = round((time.perf_counter() - start_time) * 1000, 2)

        has_error = response.get("error_code") is not None

        return MCPToolResponse(
            ok=not has_error,
            source="direct_mcp",
            tool="get_stock_quote",
            payload=response.get("payload"),
            error_code=response.get("error_code"),
            latency_ms=elapsed,
            degraded=has_error
        )

class LMStudioMCPGateway(MarketDataGateway):
    async def fetch_quote(self, ticker: str) -> MCPToolResponse:
        start_time = time.perf_counter()
        prompt = f"Extract information or run analytics for stock ticker: {ticker}"
        analysis = await scout.get_analysis(prompt=prompt, model_name=None)
        elapsed = round((time.perf_counter() - start_time) * 1000, 2)

        has_error = "Analysis failed" in analysis

        return MCPToolResponse(
            ok=not has_error,
            source="lmstudio",
            tool="get_stock_quote",
            payload=analysis,
            error_code="AI_PROVIDER_ERROR" if has_error else None,
            latency_ms=elapsed,
            degraded=has_error
        )

def get_market_gateway() -> MarketDataGateway:
    mode = os.getenv("MCP_ROUTING_MODE", "DIRECT").upper()
    if mode == "DELEGATED":
        return LMStudioMCPGateway()
    return DirectMCPGateway()
