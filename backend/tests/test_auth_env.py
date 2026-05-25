import pytest
import os
import sys
import importlib

def test_missing_secret_key_raises_error(monkeypatch):
    monkeypatch.delenv("JWT_SECRET_KEY", raising=False)

    # Remove core.auth from sys.modules to force reload
    if "core.auth" in sys.modules:
        del sys.modules["core.auth"]

    with pytest.raises(RuntimeError, match="JWT_SECRET_KEY environment variable is not set or empty"):
        import core.auth
        # Re-import to trigger the module-level check
        importlib.reload(core.auth)
