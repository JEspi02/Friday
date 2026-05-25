import timeit
from collections import namedtuple

# Mock the response objects
Bar = namedtuple('Bar', ['timestamp', 'open', 'high', 'low', 'close', 'volume'])
response = [Bar(i, 1.0, 2.0, 0.5, 1.5, 100) for i in range(50000)]

def using_for_loop():
    results = []
    if response:
        for bar in response:
            results.append({
                "time": bar.timestamp,
                "open": bar.open,
                "high": bar.high,
                "low": bar.low,
                "close": bar.close,
                "volume": bar.volume if hasattr(bar, 'volume') else 0
            })
    return results

def using_list_comp():
    if response:
        return [{
            "time": bar.timestamp,
            "open": bar.open,
            "high": bar.high,
            "low": bar.low,
            "close": bar.close,
            "volume": getattr(bar, 'volume', 0)
        } for bar in response]
    return []

if __name__ == '__main__':
    loop_time = timeit.timeit(using_for_loop, number=100)
    comp_time = timeit.timeit(using_list_comp, number=100)
    print(f"For loop time (100 runs): {loop_time:.4f} seconds")
    print(f"List comprehension time (100 runs): {comp_time:.4f} seconds")
    print(f"Improvement: {(loop_time - comp_time) / loop_time * 100:.2f}%")
