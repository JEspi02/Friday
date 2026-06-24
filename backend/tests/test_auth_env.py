import pytest
import os
import sys
import importlib
from pydantic import ValidationError

def test_missing_secret_key_raises_error(monkeypatch):
    monkeypatch.delenv("JWT_SECRET_KEY", raising=False)

    # Remove core.config from sys.modules to force reload
    if "core.config" in sys.modules:
        del sys.modules["core.config"]

    with pytest.raises(ValidationError):
        from core.config import get_settings
        get_settings()
