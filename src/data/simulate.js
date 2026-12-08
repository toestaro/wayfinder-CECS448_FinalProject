// Simulated "system responses". No network is used: these just wait and then
// return mock data, or fail once so the error + retry path can be shown.
import { routesFor } from './mockData.js';

const wait = (ms) => new Promise((r) => setTimeout(r, ms));
let failedOnce = false; // the first route search fails on purpose (recovery demo)

export async function findRoutes(dest) {
  await wait(900); // simulated loading
  if (!failedOnce) {
    failedOnce = true;
    throw new Error('We could not load routes (simulated connection problem).');
  }
  return routesFor(dest.mins);
}

// fake clock: trips start at 8:00 AM
export function eta(mins) {
  const t = 480 + mins;
  return `${Math.floor(t / 60)}:${String(t % 60).padStart(2, '0')} AM`;
}
