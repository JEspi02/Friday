import pytest
from httpx import AsyncClient
from fastapi import FastAPI
from core.mcp_lifecycle import mcp_lifespan, mcp_lifecycle_client
from core.mcp_contract import EXPECTED_TOOLS

app = FastAPI(lifespan=mcp_lifespan)

@pytest.mark.asyncio
async def test_mcp_lifecycle_connection_timeout():
    mcp_lifecycle_client.server_params.command = "invalid_python_executable_bin"

    async with AsyncClient(app=app, base_url="http://test") as ac:
        assert mcp_lifecycle_client.session is None

        res = await mcp_lifecycle_client.execute_tool("get_stock_quote", {"ticker": "AAPL"})
        assert res["error_code"] == "MCP_UNAVAILABLE"

@pytest.mark.asyncio
async def test_startup_tool_validation(caplog):
    async with AsyncClient(app=app, base_url="http://test") as ac:
        if mcp_lifecycle_client.session:
            server_tools_response = await mcp_lifecycle_client.session.list_tools()
            server_tool_names = [tool.name for tool in server_tools_response.tools]

            for expected_name in EXPECTED_TOOLS.keys():
                assert expected_name in server_tool_names
