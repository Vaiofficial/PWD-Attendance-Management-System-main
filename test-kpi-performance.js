#!/usr/bin/env node

/**
 * KPI Performance Test Script
 * 
 * This script tests the performance difference between:
 * 1. Multiple separate API calls (old approach)
 * 2. Single consolidated API call (new approach)
 * 
 * Run with: node test-kpi-performance.js
 */

const BASE_URL = 'http://localhost:3000'

async function testOldApproach() {
  console.log('🔄 Testing OLD approach (multiple API calls)...')
  const startTime = Date.now()
  
  try {
    // Simulate the old approach with multiple API calls
    const [basicResponse, operationalResponse, comprehensiveResponse] = await Promise.all([
      fetch(`${BASE_URL}/api/dashboard`),
      fetch(`${BASE_URL}/api/dashboard/operational`),
      fetch(`${BASE_URL}/api/dashboard/comprehensive`)
    ])
    
    const [basicData, operationalData, comprehensiveData] = await Promise.all([
      basicResponse.json(),
      operationalResponse.json(),
      comprehensiveResponse.json()
    ])
    
    const endTime = Date.now()
    const duration = endTime - startTime
    
    console.log('✅ OLD approach completed:')
    console.log(`   - Duration: ${duration}ms`)
    console.log(`   - API Calls: 3`)
    console.log(`   - Basic API Status: ${basicResponse.status}`)
    console.log(`   - Operational API Status: ${operationalResponse.status}`)
    console.log(`   - Comprehensive API Status: ${comprehensiveResponse.status}`)
    
    return {
      approach: 'old',
      duration,
      apiCalls: 3,
      success: basicResponse.ok && operationalResponse.ok && comprehensiveResponse.ok,
      data: {
        basic: basicData,
        operational: operationalData,
        comprehensive: comprehensiveData
      }
    }
  } catch (error) {
    console.error('❌ OLD approach failed:', error.message)
    return {
      approach: 'old',
      duration: Date.now() - startTime,
      apiCalls: 3,
      success: false,
      error: error.message
    }
  }
}

async function testNewApproach() {
  console.log('🔄 Testing NEW approach (consolidated API call)...')
  const startTime = Date.now()
  
  try {
    const response = await fetch(`${BASE_URL}/api/dashboard/consolidated`)
    const data = await response.json()
    
    const endTime = Date.now()
    const duration = endTime - startTime
    
    console.log('✅ NEW approach completed:')
    console.log(`   - Duration: ${duration}ms`)
    console.log(`   - API Calls: 1`)
    console.log(`   - Status: ${response.status}`)
    console.log(`   - Success: ${data.success}`)
    console.log(`   - Processing Time: ${data.data?.metadata?.processingTime || 'N/A'}`)
    console.log(`   - Data Source: ${data.data?.metadata?.dataSource || 'N/A'}`)
    
    return {
      approach: 'new',
      duration,
      apiCalls: 1,
      success: response.ok && data.success,
      data: data.data
    }
  } catch (error) {
    console.error('❌ NEW approach failed:', error.message)
    return {
      approach: 'new',
      duration: Date.now() - startTime,
      apiCalls: 1,
      success: false,
      error: error.message
    }
  }
}

async function runPerformanceTest() {
  console.log('🚀 Starting KPI Performance Test')
  console.log('=====================================')
  
  // Test both approaches
  const oldResult = await testOldApproach()
  console.log('')
  
  const newResult = await testNewApproach()
  console.log('')
  
  // Calculate improvements
  console.log('📊 Performance Comparison')
  console.log('========================')
  
  if (oldResult.success && newResult.success) {
    const timeImprovement = ((oldResult.duration - newResult.duration) / oldResult.duration * 100).toFixed(1)
    const apiCallReduction = ((oldResult.apiCalls - newResult.apiCalls) / oldResult.apiCalls * 100).toFixed(1)
    
    console.log(`⏱️  Time Improvement: ${timeImprovement}% faster`)
    console.log(`📞 API Call Reduction: ${apiCallReduction}% fewer calls`)
    console.log(`🔄 Old Duration: ${oldResult.duration}ms`)
    console.log(`⚡ New Duration: ${newResult.duration}ms`)
    console.log(`📊 Old API Calls: ${oldResult.apiCalls}`)
    console.log(`📊 New API Calls: ${newResult.apiCalls}`)
    
    if (newResult.data?.metadata?.processingTime) {
      console.log(`🔧 Server Processing Time: ${newResult.data.metadata.processingTime}`)
    }
    
    console.log('')
    console.log('✅ Performance test completed successfully!')
    
    if (parseFloat(timeImprovement) > 0) {
      console.log('🎉 The new consolidated approach is faster!')
    } else {
      console.log('⚠️  The new approach may need optimization.')
    }
  } else {
    console.log('❌ Performance test failed - could not compare results')
    if (!oldResult.success) console.log(`   Old approach error: ${oldResult.error}`)
    if (!newResult.success) console.log(`   New approach error: ${newResult.error}`)
  }
}

// Run the test
runPerformanceTest().catch(console.error)
