import time
import json
import uuid
import sqlite3
from backend.core.database import get_db, init_db

# setup
init_db()
conn = get_db()
cursor = conn.cursor()

user_id = "bench_user"
ticker = "BENCH"

cursor.execute('DELETE FROM drawings WHERE user_id = ? AND ticker = ?', (user_id, ticker))

# insert 10000 rows
records = []
for i in range(10000):
    drawing_id = str(uuid.uuid4())
    records.append((
        drawing_id,
        user_id,
        ticker,
        "line",
        json.dumps([{"x": 1, "y": 2}, {"x": 3, "y": 4}]),
        json.dumps({"color": "red"}) if i % 2 == 0 else None
    ))

cursor.executemany('''
    INSERT INTO drawings (id, user_id, ticker, shape_type, points, metadata)
    VALUES (?, ?, ?, ?, ?, ?)
''', records)
conn.commit()

def test_original():
    cursor.execute('''
        SELECT * FROM drawings WHERE user_id = ? AND ticker = ? ORDER BY created_at ASC
    ''', (user_id, ticker))
    rows = cursor.fetchall()

    start = time.perf_counter()
    result = []
    for row in rows:
        result.append({
            "id": row['id'],
            "ticker": row['ticker'],
            "shape_type": row['shape_type'],
            "points": json.loads(row['points']),
            "metadata": json.loads(row['metadata']) if row['metadata'] else None,
            "created_at": row['created_at']
        })
    end = time.perf_counter()
    return end - start

def test_optimized():
    cursor.execute('''
        SELECT * FROM drawings WHERE user_id = ? AND ticker = ? ORDER BY created_at ASC
    ''', (user_id, ticker))
    rows = cursor.fetchall()

    start = time.perf_counter()
    # optimized list comprehension
    json_loads = json.loads
    result = [
        {
            "id": row['id'],
            "ticker": row['ticker'],
            "shape_type": row['shape_type'],
            "points": json_loads(row['points']),
            "metadata": json_loads(m) if (m := row['metadata']) else None,
            "created_at": row['created_at']
        }
        for row in rows
    ]
    end = time.perf_counter()
    return end - start

# warmup
test_original()
test_optimized()

orig_times = [test_original() for _ in range(100)]
opt_times = [test_optimized() for _ in range(100)]

print(f"Original: {sum(orig_times)/len(orig_times):.5f} sec")
print(f"Optimized: {sum(opt_times)/len(opt_times):.5f} sec")
