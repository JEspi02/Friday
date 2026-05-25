from backend.services.analysis_service import calculate_premium_indicators
from backend.core.models import ChartBar

def test_calculate_premium_indicators_empty():
    res = calculate_premium_indicators([])
    assert res == {"indicators": {}, "fibonacci": {}}

def test_calculate_premium_indicators_basic():
    bars = [ChartBar(time=i, open=1.0, high=1.0, low=1.0, close=1.0, volume=1.0) for i in range(10)]
    res = calculate_premium_indicators(bars)
    assert "indicators" in res
    assert "fibonacci" in res

def test_calculate_premium_indicators_dict():
    bars = [{"time": i, "open": 1.0, "high": 1.0, "low": 1.0, "close": 1.0, "volume": 1.0} for i in range(10)]
    res = calculate_premium_indicators(bars)
    assert "indicators" in res
    assert "fibonacci" in res
