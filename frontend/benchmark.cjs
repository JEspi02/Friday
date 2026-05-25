const { performance } = require('perf_hooks');

function mapData(data) {
    return data.map(d => ({
        time: d.time,
        open: d.open,
        high: d.high,
        low: d.low,
        close: d.close
    }));
}

function preAllocatedData(data) {
    const len = data.length;
    const result = new Array(len);
    for (let i = 0; i < len; i++) {
        const d = data[i];
        result[i] = {
            time: d.time,
            open: d.open,
            high: d.high,
            low: d.low,
            close: d.close
        };
    }
    return result;
}

// Generate test data
const size = 10000;
const data = [];
for (let i = 0; i < size; i++) {
    data.push({
        time: Date.now() / 1000 + i * 60,
        open: 100 + Math.random() * 10,
        high: 110 + Math.random() * 10,
        low: 90 + Math.random() * 10,
        close: 105 + Math.random() * 10,
        volume: 1000 + Math.random() * 1000
    });
}

const runs = 1000;

// Benchmark map
const startMap = performance.now();
for (let i = 0; i < runs; i++) {
    mapData(data);
}
const endMap = performance.now();
console.log(`Map: ${endMap - startMap}ms`);

// Benchmark pre-allocated
const startPreAllocated = performance.now();
for (let i = 0; i < runs; i++) {
    preAllocatedData(data);
}
const endPreAllocated = performance.now();
console.log(`Pre-allocated: ${endPreAllocated - startPreAllocated}ms`);
