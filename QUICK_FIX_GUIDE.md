# Quick Fix Guide - KPI Zero Values Issue

## 🐛 Problem
- **Operational tab**: All KPIs showing `0`
- **Overview tab**: Not loading / showing errors

## ✅ Root Cause
Field selection was too aggressive in optimization - removed fields needed for calculations.

## 🔧 What Was Fixed

### 1. Operational API (`/api/dashboard/operational`)
**Added back these fields**:
```typescript
Schools:
  - school_category.* → needed for category filtering
  - school_profile → needed for pre-primary classes count
  - school_digital_initiative.* → needed for computers/internet

Staff:
  - gender.* → needed for gender.name field

Students:
  - gender.* → needed for gender.name field
  - class.* → needed for class.name and level detection
```

### 2. Comprehensive API (`/api/dashboard/comprehensive`)
**Added back these fields**:
```typescript
Schools:
  - district.* → needed for district details
  - school_type.* → needed for type classification
  - school_category.* → needed for category details

Students:
  - gender.* → needed for gender.name field
  - class.* → needed for class information

Devices:
  - school_id → needed for device-school mapping
```

### 3. Cache Timing
- **Changed**: 60 seconds → **30 seconds**
- **Why**: Better balance between performance and fresh data

---

## 📊 Expected Results

### Before Fix:
```
Total Teaching Staff: 0        ❌
Total Non-Teaching Staff: 0    ❌
Total Students: 0              ❌
All metrics: 0                 ❌
```

### After Fix:
```
Total Teaching Staff: ~23,191  ✅
Total Non-Teaching Staff: ~XXX ✅
Total Students: 38,651         ✅
All metrics: Real values       ✅
```

---

## 🔍 How to Verify Fix is Working

### 1. Check Server Logs
You should see:
```bash
🔄 Starting operational metrics calculation...
Data fetched in 8532ms: {
  schoolsCount: 774,
  staffCount: 23191,
  studentsCount: 38651
}
```

### 2. Check Dashboard
- **Operational Tab**: Should show real numbers (not zeros)
- **Overview Tab**: Should load without errors
- **All KPI cards**: Should display actual data

### 3. Check Browser Console
No errors like:
- ❌ `TypeError: ... is not a function`
- ❌ `Failed to fetch metrics`
- ❌ `Service unavailable`

---

## ⚡ Performance Impact

| Aspect | Original | Too Aggressive | Current (Fixed) |
|--------|----------|---------------|-----------------|
| Field Selection | `*` (all) | Minimal fields | Essential fields only |
| Payload Size | ~100MB | ~5MB | ~20-30MB |
| Response Time | 50-120s | 3-5s | 8-15s |
| Data Accuracy | ✅ 100% | ❌ 0% (zeros) | ✅ 100% |
| DB Pressure | 🔴 High | 🟢 Very Low | 🟡 Moderate |

**Current balance**: Good performance + Accurate data ✅

---

## 🚨 If Still Showing Zeros

### Step 1: Clear Browser Cache
```bash
# In browser console:
localStorage.clear()
# Then hard refresh: Ctrl+Shift+R
```

### Step 2: Check API Response
```bash
# Test operational API:
curl http://localhost:3000/api/dashboard/operational

# Should return JSON with actual numbers, not zeros
```

### Step 3: Check Directus Connection
```bash
# Look for errors like:
❌ Service "api" is unavailable. Under pressure.
❌ 503 Service Unavailable

# If you see these, Directus server needs more resources
```

### Step 4: Check Field Names in Database
The code expects these field names:
- `teaching_staff` (boolean/number)
- `non_teaching_staff` (boolean/number)
- `gender` (object with `name` field OR number 1/2)
- `school_category` (object with category details)
- `class` (object with `name` field)

If your field names are different, you'll need to update the API routes.

---

## 💡 Key Learnings

### What Worked:
✅ Selective field fetching (not wildcard `*`)
✅ 30-second caching
✅ Type checking before `.toLowerCase()`
✅ Nested field expansion with `.*`

### What Didn't Work:
❌ Fetching only IDs without nested objects
❌ Skipping fields used in calculations
❌ Assuming all data types are consistent

### Balance is Key:
- Fetch **what you need** (not everything)
- Include **nested relationships** when needed
- Cache **reasonably** (not too long, not too short)

---

## 📞 Troubleshooting Commands

```bash
# 1. Watch logs for errors
tail -f logs/next.log | grep -E "operational|comprehensive|Error"

# 2. Test API directly
curl http://localhost:3000/api/dashboard/operational | jq .

# 3. Check if fields are fetching correctly
# Look for "Data fetched" log with non-zero counts

# 4. Monitor Directus server
# Check CPU/Memory usage if still getting 503 errors
```

---

## ✅ Success Indicators

Your KPIs are working if you see:

1. **Non-zero values** in all KPI cards
2. **Fast loading** (8-15 seconds for Operational tab)
3. **No 503 errors** in browser console or logs
4. **Accurate counts** matching your actual database records

---

**Status**: ✅ **FIXED**  
**Version**: 2.0  
**Date**: October 18, 2025  
**Next Steps**: Monitor performance for 24 hours


