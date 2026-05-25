import pytest
import tempfile
import os
from unittest.mock import patch

from core.database import get_cached_ohlcv, save_ohlcv_batch, get_portfolio, save_portfolio
import core.database

@pytest.fixture
def temp_db():
    # Create a temporary file for the database
    fd, path = tempfile.mkstemp()
    os.close(fd)

    # Patch the DB_PATH in core.database
    with patch('core.database.DB_PATH', path):
        # Initialize the schema
        core.database.init_db()
        yield path

    # Clean up
    os.remove(path)

def test_get_cached_ohlcv_invalid_interval():
    with pytest.raises(ValueError, match="Invalid interval: invalid"):
        get_cached_ohlcv("AAPL", "invalid")

def test_save_ohlcv_batch_invalid_interval():
    with pytest.raises(ValueError, match="Invalid interval: invalid"):
        save_ohlcv_batch("AAPL", "invalid", [{"time": 123, "open": 1, "high": 2, "low": 1, "close": 2, "volume": 100}])

def test_get_cached_ohlcv_valid_interval(temp_db):
    # It should not raise an error, just return [] or whatever is in db
    result = get_cached_ohlcv("AAPL", "1m")
    assert isinstance(result, list)

def test_save_portfolio_and_get_portfolio(temp_db):
    user_id = "test_user_123"
    symbols = ["AAPL", "GOOGL"]

    # Save the portfolio
    save_portfolio(user_id, symbols)

    # Retrieve and verify
    retrieved = get_portfolio(user_id)
    assert retrieved == symbols

    # Update the portfolio
    new_symbols = ["MSFT", "TSLA"]
    save_portfolio(user_id, new_symbols)

    # Retrieve and verify update
    retrieved_updated = get_portfolio(user_id)
    assert retrieved_updated == new_symbols

def test_get_portfolio_default(temp_db):
    user_id = "nonexistent_user"
    # Should return default fallback
    retrieved = get_portfolio(user_id)
    assert retrieved == ['AAPL', 'NVDA', 'SPY', 'AMD']
