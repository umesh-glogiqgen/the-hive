import axios from "axios";
import * as dotenv from "dotenv";
import path from "path";

dotenv.config({ path: path.join(__dirname, "../.env.local") });

const NEXUS_URL = "http://localhost:4000";
const INTERVAL_MS = 60000; // 1 minute

async function tick() {
    console.log(`[${new Date().toISOString()}] 💓 Heartbeat: Triggering autonomous cycle...`);
    try {
        const res = await fetch(`${NEXUS_URL}/cycle/full`, { method: 'POST' });
        const data = await res.json();
        console.log(`✓ Cycle result:`, data);
    } catch (err) {
        console.error(`✗ Heartbeat failed:`, err instanceof Error ? err.message : "NEXUS Offline");
    }
}

console.log("Hive Heartbeat Started. Polling NEXUS every 60s...");
setInterval(tick, INTERVAL_MS);
tick();
