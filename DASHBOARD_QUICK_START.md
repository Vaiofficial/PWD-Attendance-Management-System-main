# PWD Dashboard - Quick Start Guide

## 🚀 Quick Start

### Run the Application

```bash
# Make sure you're in the project directory
cd /home/suneel/applications/pwd-application/pwd-app-03oct

# Install dependencies (if needed)
npm install

# Start the development server
npm run dev
```

### Access the Dashboard

Once the server is running, visit:
```
http://localhost:3000/pwd-dashboard
```

---

## 📊 What's New

### 1. **Accurate Data from Database**
All KPI values now come directly from your Directus database:
- ✅ Total Students - Live count
- ✅ Total Staff - Live count  
- ✅ Total Schools - Live count
- ✅ Device Stats - Real-time status
- ✅ All ratios calculated from actual data

### 2. **Modern Skeleton Loaders**
No more spinning loaders! Now you'll see:
- Animated placeholder cards during data loading
- Better perceived performance
- Professional look and feel

### 3. **Tab-Wise Accuracy**
Each tab now shows correctly aggregated data:
- **Overview:** All 6 KPI sections
- **Operational:** School management, staffing, students, infrastructure
- **Registration:** Certificate and compliance metrics
- **System:** Device status and integrity
- **Students:** Enrollment and attendance
- **Infrastructure:** Facilities and accessibility
- **Academics:** Learning outcomes
- **Governance:** Efficiency metrics

---

## 🔍 How to Verify

### Check Data Accuracy

1. **Open Browser Console** (F12)
2. **Look for logs:**
   ```
   Dashboard metrics fetched: { schools: 1548, students: 77302, staff: 46382, ... }
   ```
3. **Verify these match your Directus database counts**

### Test Skeleton Loaders

1. **Open Network Tab** in browser DevTools (F12)
2. **Throttle network to "Slow 3G"**
3. **Reload page** - you should see skeleton loaders
4. **Wait for data to load** - skeleton loaders should disappear

### Test Each Tab

Navigate to each tab and verify:
- ✅ Data loads correctly
- ✅ Skeleton loaders show during loading
- ✅ No errors in console
- ✅ Metrics make sense

---

## 📁 Files Changed

### New Components:
```
components/ui/kpi-skeleton.tsx                    ← Skeleton loader components
components/dashboard/pwd-dashboard-kpis-v2.tsx    ← Rewritten KPIs with accurate data
```

### Updated Files:
```
app/api/dashboard/route.ts                        ← Better data aggregation
app/pwd-dashboard/page.tsx                        ← Uses new components
components/dashboard/pwd-operational-kpis.tsx     ← Skeleton loaders added
components/dashboard/pwd-registration-kpis.tsx    ← Skeleton loaders added
```

---

## 🐛 Troubleshooting

### Issue: "No data showing"
**Solution:** Check if Directus backend is running
```bash
# Verify Directus is accessible
curl http://localhost:8055/items/Schools
```

### Issue: "Skeleton loaders never disappear"
**Solution:** Check browser console for API errors
```javascript
// Look for errors like:
// Failed to load dashboard metrics: Error: Dashboard API 500
```

### Issue: "Wrong counts displayed"
**Solution:** Verify API response
```javascript
// In browser console:
fetch('/api/dashboard')
  .then(r => r.json())
  .then(d => console.log(d))
```

---

## 💡 Tips

### Development Mode
```bash
# Use npm run dev for hot reloading
npm run dev
```

### Check API Endpoints
```bash
# Test dashboard API
curl http://localhost:3000/api/dashboard

# Test operational API
curl http://localhost:3000/api/dashboard/operational
```

### Clear Cache
If you see stale data:
1. Hard refresh: `Ctrl + Shift + R` (or `Cmd + Shift + R` on Mac)
2. Clear browser cache
3. Restart development server

---

## 📈 Expected Behavior

### Loading State (0-2 seconds):
```
┌─────────────────────────────────────┐
│ ████████████████ (skeleton loader)  │
│ ████████████████ (skeleton loader)  │
│ ████████████████ (skeleton loader)  │
└─────────────────────────────────────┘
```

### Loaded State (after data fetch):
```
┌─────────────────────────────────────┐
│ Total PWD Students: 77,302          │
│ Total Staff: 46,382                 │
│ Student-Staff Ratio: 1.7:1          │
└─────────────────────────────────────┘
```

---

## 🎯 Quick Checklist

Before considering the task complete:

- [ ] `npm run dev` works
- [ ] Dashboard loads at `http://localhost:3000/pwd-dashboard`
- [ ] Skeleton loaders appear briefly during load
- [ ] All tabs are accessible
- [ ] Student count matches your database
- [ ] Staff count matches your database
- [ ] Schools count matches your database
- [ ] Device stats show accurate online/offline counts
- [ ] No console errors
- [ ] No linting errors

---

## 📞 Support

If you encounter issues:

1. **Check the comprehensive guide:** `DASHBOARD_IMPROVEMENTS_SUMMARY.md`
2. **Review browser console** for error messages
3. **Check API responses** in Network tab
4. **Verify Directus backend** is running

---

## 🎉 Success!

If you see:
- ✅ Real student/staff/school counts from your database
- ✅ Smooth skeleton loaders during page load
- ✅ All tabs working correctly
- ✅ No console errors

**Congratulations! The dashboard is working perfectly!** 🎊

---

**Happy Monitoring! 📊**

