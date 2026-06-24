import asyncio
import os
import time
import logging
from contextlib import asynccontextmanager
from fastapi import FastAPI
from mcp import ClientSession, StdioServerParameters
from mcp.client.stdio import stdio_client
from core.mcp_contract import EXPECTED_TOOLS

logger = logging.getLogger("friday.mcp_lifecycle")

class ResilientMCPClient:
    def __init__(self):
        self.session = None
        self._client_context = None
        self._lock = asyncio.Lock()

        command = os.getenv("MCP_SERVER_COMMAND", "python")
        server_path = os.getenv("MCP_SERVER_PATH", "backend/mcp_server.py")

        self.server_params = StdioServerParameters(
            command=command,
            args=[server_path],
            env=os.environ.copy()
        )

    async def start(self):
        async with self._lock:
            if self.session:
                return

            try:
                self._client_context = stdio_client(self.server_params)
                read, write = await asyncio.wait_for(self._client_context.__aenter__(), timeout=5.0)

                self.session = ClientSession(read, write)
                await asyncio.wait_for(self.session.__aenter__(), timeout=5.0)
                await asyncio.wait_for(self.session.initialize(), timeout=5.0)

                await self._validate_tools()
                logger.info("Persistent stdio MCP session initialized successfully.")
            except Exception as e:
                logger.error(f"Failure initializing persistent MCP process: {str(e)}", exc_info=True)
                await self._cleanup()

    async def _validate_tools(self):
        server_tools_response = await self.session.list_tools()
        server_tool_names = [tool.name for tool in server_tools_response.tools]

        for expected_name in EXPECTED_TOOLS.keys():
            if expected_name not in server_tool_names:
                logger.warning(f"Contract mismatch. Tool '{expected_name}' is missing from server implementation.")

    async def _cleanup(self):
        if self.session:
            try:
                await asyncio.wait_for(self.session.__aexit__(None, None, None), timeout=3.0)
            except Exception:
                pass
            self.session = None

        if self._client_context:
            try:
                await asyncio.wait_for(self._client_context.__aexit__(None, None, None), timeout=3.0)
            except Exception:
                pass
            self._client_context = None

    async def execute_tool(self, name: str, arguments: dict) -> dict:
        if not self.session:
            logger.info("Session disconnected. Attempting lazy reconnect.")
            await self.start()

            if not self.session:
                return {"error_code": "MCP_UNAVAILABLE", "payload": None}

        try:
            result = await asyncio.wait_for(
                self.session.call_tool(name, arguments=arguments),
                timeout=12.0
            )
            return {"payload": result, "error_code": None}
        except asyncio.TimeoutError:
            return {"error_code": "MCP_TIMEOUT", "payload": None}
        except Exception as e:
            return {"error_code": "MCP_EXECUTION_ERROR", "payload": str(e)}

mcp_lifecycle_client = ResilientMCPClient()

@asynccontextmanager
async def mcp_lifespan(app: FastAPI):
    await mcp_lifecycle_client.start()
    yield
    await mcp_lifecycle_client._cleanup()
