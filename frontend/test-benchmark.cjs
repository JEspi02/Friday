const { performance } = require('perf_hooks');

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

// Benchmark no-op (passing data directly)
const startNoOp = performance.now();
let result;
for (let i = 0; i < runs; i++) {
    result = data; // simulates passing data down directly
}
const endNoOp = performance.now();
console.log(`No-Op (Direct Pass): ${endNoOp - startNoOp}ms`);
