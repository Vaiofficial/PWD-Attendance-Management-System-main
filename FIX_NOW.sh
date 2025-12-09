#!/bin/bash

echo "🔧 FIXING OPERATIONAL KPI DATA NOW..."
echo ""

# Step 1: Clear cache
echo "1️⃣ Clearing API cache..."
curl -s http://localhost:3002/api/cache/clear?type=operational > /dev/null 2>&1
curl -s http://localhost:3002/api/cache/clear > /dev/null 2>&1
echo "✅ Cache cleared"
echo ""

# Step 2: Force refresh operational API
echo "2️⃣ Force refreshing operational data..."
RESPONSE=$(curl -s "http://localhost:3002/api/dashboard/operational?refresh=true")
echo "$RESPONSE" | jq '{
  success: .success,
  cached: .cached,
  schools: .data.totalSchools,
  students: .data.totalStudents,
  teachingStaff: .data.totalTeachingStaff,
  nonTeachingStaff: .data.totalNonTeachingStaff
}'
echo ""

# Step 3: Check if data is valid
SCHOOLS=$(echo "$RESPONSE" | jq -r '.data.totalSchools // 0')
STAFF=$(echo "$RESPONSE" | jq -r '.data.totalTeachingStaff // 0')

if [ "$SCHOOLS" -eq 0 ] || [ "$STAFF" -eq 0 ]; then
  echo "❌ WARNING: Data still showing zeros!"
  echo ""
  echo "Checking basic dashboard API..."
  curl -s http://localhost:3002/api/dashboard | jq '{schools, students, staff}'
else
  echo "✅ SUCCESS! Data looks good:"
  echo "   Schools: $SCHOOLS"
  echo "   Teaching Staff: $STAFF"
fi

echo ""
echo "🔄 Now refresh your browser with: Ctrl + Shift + R"

