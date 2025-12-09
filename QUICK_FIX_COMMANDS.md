# QUICK FIX - Clear Cache and Restart

Run these commands in order:

```bash
# 1. Stop the dev server (Ctrl+C)

# 2. Clear ALL caches
rm -rf .next
rm -rf node_modules/.cache

# 3. Restart the dev server
npm run dev

# 4. Wait for it to start, then in a NEW terminal, clear API cache:
curl http://localhost:3001/api/cache/clear

# 5. Hard refresh your browser: Ctrl + Shift + R
```

## If still showing 0, run this to force data fetch:

```bash
# Force refresh all APIs
curl "http://localhost:3001/api/dashboard?refresh=true"
curl "http://localhost:3001/api/dashboard/comprehensive?refresh=true"
curl "http://localhost:3001/api/dashboard/operational?refresh=true"
```

Then refresh browser with Ctrl + Shift + R

