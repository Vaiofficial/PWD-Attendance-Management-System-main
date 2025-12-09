#!/bin/bash

# API Testing Script
echo "🔍 Testing Dashboard APIs..."
echo ""

echo "1️⃣ Testing Basic Dashboard API..."
curl -s http://localhost:3001/api/dashboard | jq '.schools, .students, .staff' || echo "❌ Failed"
echo ""

echo "2️⃣ Testing Operational API..."
curl -s http://localhost:3001/api/dashboard/operational | jq '.success, .data.totalSchools, .data.totalTeachingStaff, .data.totalNonTeachingStaff' || echo "❌ Failed"
echo ""

echo "3️⃣ Testing Comprehensive API..."
curl -s http://localhost:3001/api/dashboard/comprehensive | jq '.success, .data.totalSchools, .data.totalStudents' || echo "❌ Failed"
echo ""

echo "4️⃣ Clearing all caches..."
curl -s http://localhost:3001/api/cache/clear | jq '.success, .message'
echo ""

echo "5️⃣ Force refreshing all APIs..."
curl -s "http://localhost:3001/api/dashboard?refresh=true" > /dev/null
curl -s "http://localhost:3001/api/dashboard/operational?refresh=true" > /dev/null
curl -s "http://localhost:3001/api/dashboard/comprehensive?refresh=true" > /dev/null
echo "✅ Done!"
echo ""

echo "📊 Final Check - Operational API:"
curl -s http://localhost:3001/api/dashboard/operational | jq '{success, cached, totalSchools: .data.totalSchools, totalStudents: .data.totalStudents, teachingStaff: .data.totalTeachingStaff, nonTeachingStaff: .data.totalNonTeachingStaff}'

echo ""
echo "✅ Test complete! Now refresh your browser with Ctrl+Shift+R"

