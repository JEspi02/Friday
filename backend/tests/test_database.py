import pytest
from core.database import get_cached_ohlcv, save_ohlcv_batch

def test_get_cached_ohlcv_invalid_interval():
    with pytest.raises(ValueError, match="Invalid interval: invalid"):
        get_cached_ohlcv("AAPL", "invalid")

def test_save_ohlcv_batch_invalid_interval():
    with pytest.raises(ValueError, match="Invalid interval: invalid"):
        save_ohlcv_batch("AAPL", "invalid", [{"time": 123, "open": 1, "high": 2, "low": 1, "close": 2, "volume": 100}])

def test_get_cached_ohlcv_valid_interval():
    # It should not raise an error, just return [] or whatever is in db
    result = get_cached_ohlcv("AAPL", "1m")
    assert isinstance(result, list)
