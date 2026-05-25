import pytest
from unittest.mock import patch, MagicMock
from backend.services.massive_data import fetch_candlesticks

class MockAgg:
    def __init__(self, timestamp, open_val, high, low, close, volume):
        self.timestamp = timestamp
        self.open = open_val
        self.high = high
        self.low = low
        self.close = close
        self.volume = volume

def test_fetch_candlesticks_cache_hit():
    """Test fetch_candlesticks returns cached data directly when available."""
    cached_data = [
        {"time": 1000000, "open": 1.0, "high": 2.0, "low": 0.5, "close": 1.5, "volume": 100}
    ]
    with patch("backend.services.massive_data.get_cached_ohlcv", return_value=cached_data) as mock_get_cache, \
         patch("backend.services.massive_data.client") as mock_client:

        result = fetch_candlesticks("AAPL", "1m")

        mock_get_cache.assert_called_once_with("AAPL", "1m")
        mock_client.list_aggs.assert_not_called()
        assert len(result) == 1
        assert result[0].time == 1000000
        assert result[0].open == 1.0
        assert type(result[0]).__name__ == "ChartBar"

def test_fetch_candlesticks_no_cache_no_client():
    """Test fetch_candlesticks returns empty list when cache misses and client is None."""
    with patch("backend.services.massive_data.get_cached_ohlcv", return_value=[]), \
         patch("backend.services.massive_data.client", new=None):

        result = fetch_candlesticks("AAPL", "1m")

        assert result == []

def test_fetch_candlesticks_no_cache_client_success():
    """Test fetch_candlesticks calls client, saves data, and returns correctly parsed output."""
    mock_aggs = [
        MockAgg(1000000, 1.0, 2.0, 0.5, 1.5, 100),
        MockAgg(1000060, 1.5, 2.5, 1.0, 2.0, 200)
    ]

    mock_client = MagicMock()
    mock_client.list_aggs.return_value = mock_aggs

    from datetime import datetime, timezone, timedelta

    with patch("backend.services.massive_data.get_cached_ohlcv", return_value=[]), \
         patch("backend.services.massive_data.client", new=mock_client), \
         patch("backend.services.massive_data.save_ohlcv_batch") as mock_save, \
         patch("backend.services.massive_data.datetime") as mock_datetime:

        # Mock datetime.now() to return a fixed time for deterministic test
        fixed_now = datetime(2023, 1, 15, tzinfo=timezone.utc)
        mock_datetime.now.return_value = fixed_now

        result = fetch_candlesticks("AAPL", "5m")

        # 5m interval corresponds to 5 days back
        expected_start = fixed_now - timedelta(days=5)

        mock_client.list_aggs.assert_called_once_with(
            ticker="AAPL",
            multiplier=5,
            timespan="minute",
            from_=expected_start.strftime('%Y-%m-%d'),
            to=fixed_now.strftime('%Y-%m-%d'),
            limit=50000
        )

        # Verify save_ohlcv_batch was called correctly
        expected_saved_data = [
            {"time": 1000000, "open": 1.0, "high": 2.0, "low": 0.5, "close": 1.5, "volume": 100},
            {"time": 1000060, "open": 1.5, "high": 2.5, "low": 1.0, "close": 2.0, "volume": 200}
        ]
        mock_save.assert_called_once_with("AAPL", "5m", expected_saved_data)

        # Verify returned data
        assert len(result) == 2
        assert all(type(bar).__name__ == "ChartBar" for bar in result)
        assert result[0].time == 1000000
        assert result[1].volume == 200

def test_fetch_candlesticks_no_cache_client_exception():
    """Test fetch_candlesticks handles client exceptions gracefully."""
    mock_client = MagicMock()
    mock_client.list_aggs.side_effect = Exception("API Error")

    with patch("backend.services.massive_data.get_cached_ohlcv", return_value=[]), \
         patch("backend.services.massive_data.client", new=mock_client), \
         patch("backend.services.massive_data.save_ohlcv_batch") as mock_save:

        result = fetch_candlesticks("AAPL", "1m")

        assert result == []
        mock_save.assert_not_called()

def test_fetch_candlesticks_unknown_interval():
    """Test fetch_candlesticks falls back to 1D settings for unknown intervals."""
    mock_aggs = [MockAgg(1000000, 1.0, 2.0, 0.5, 1.5, 100)]
    mock_client = MagicMock()
    mock_client.list_aggs.return_value = mock_aggs

    from datetime import datetime, timezone, timedelta

    with patch("backend.services.massive_data.get_cached_ohlcv", return_value=[]), \
         patch("backend.services.massive_data.client", new=mock_client), \
         patch("backend.services.massive_data.save_ohlcv_batch"), \
         patch("backend.services.massive_data.datetime") as mock_datetime:

        fixed_now = datetime(2023, 1, 15, tzinfo=timezone.utc)
        mock_datetime.now.return_value = fixed_now

        # Pass an unknown interval
        result = fetch_candlesticks("AAPL", "unknown_interval")

        # Default is 1D -> multiplier 1, timespan "day", 30 days back
        expected_start = fixed_now - timedelta(days=30)

        mock_client.list_aggs.assert_called_once_with(
            ticker="AAPL",
            multiplier=1,
            timespan="day",
            from_=expected_start.strftime('%Y-%m-%d'),
            to=fixed_now.strftime('%Y-%m-%d'),
            limit=50000
        )
        assert len(result) == 1
