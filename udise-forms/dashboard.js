// PWD School Management System Dashboard
// Maharashtra - Aadhaar Enabled Biometric Attendance System (AEBAS)
// Chart.js default configuration
Chart.defaults.font.family = "'Segoe UI', Tahoma, Geneva, Verdana, sans-serif"
Chart.defaults.color = "#1e3a8a"

// Color palette
const colors = {
  primary: "#1e3a8a",
  accent: "#ff6b4a",
  success: "#10b981",
  warning: "#f59e0b",
  danger: "#ef4444",
  info: "#3b82f6",
  purple: "#8b5cf6",
  pink: "#ec4899",
  teal: "#14b8a6",
  orange: "#f97316",
  indigo: "#6366f1",
  emerald: "#059669",
  cyan: "#06b6d4",
  rose: "#f43f5e",
}

// 1. Biometric-Verified Student Attendance by Disability Type
const attendanceByDisabilityCtx = document.getElementById("attendanceByDisabilityChart").getContext("2d")
new Chart(attendanceByDisabilityCtx, {
  type: "bar",
  data: {
    labels: [
      "Deaf/Hearing\nImpaired",
      "Blind/Visually\nImpaired",
      "Orthopedically\nHandicapped",
      "Mentally Impaired/\nLearning Disability",
      "Autism\nSpectrum",
      "Cerebral\nPalsy",
      "Speech\nImpairment",
    ],
    datasets: [
      {
        label: "Current Month Attendance %",
        data: [88.1, 90.5, 85.2, 82.5, 76.8, 79.2, 87.3],
        backgroundColor: [
          colors.primary,
          colors.success,
          colors.warning,
          colors.orange,
          colors.danger,
          colors.purple,
          colors.teal,
        ],
        borderColor: [
          colors.primary,
          colors.success,
          colors.warning,
          colors.orange,
          colors.danger,
          colors.purple,
          colors.teal,
        ],
        borderWidth: 2,
      },
      {
        label: "Target (90%)",
        data: [90, 90, 90, 90, 90, 90, 90],
        type: "line",
        borderColor: colors.danger,
        borderWidth: 3,
        borderDash: [10, 5],
        fill: false,
        pointRadius: 0,
      },
    ],
  },
  options: {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: {
        position: "top",
      },
      title: {
        display: false,
      },
      tooltip: {
        callbacks: {
          label: (context) => {
            return `${context.dataset.label}: ${context.parsed.y}%`
          },
        },
      },
    },
    scales: {
      y: {
        beginAtZero: false,
        min: 70,
        max: 100,
        title: {
          display: true,
          text: "Attendance Percentage (%)",
        },
      },
      x: {
        title: {
          display: true,
          text: "Disability Type",
        },
      },
    },
  },
})

// 2. Biometric Teacher Attendance & Punctuality
const teacherAttendanceCtx = document.getElementById("teacherAttendanceChart").getContext("2d")
new Chart(teacherAttendanceCtx, {
  type: "doughnut",
  data: {
    labels: ["Present & On-Time", "Present but Late", "Absent (Authorized)", "Absent (Unauthorized)"],
    datasets: [
      {
        data: [89.2, 5.0, 4.3, 1.5],
        backgroundColor: [colors.success, colors.warning, colors.info, colors.danger],
        borderColor: "#ffffff",
        borderWidth: 3,
      },
    ],
  },
  options: {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: {
        position: "bottom",
      },
      tooltip: {
        callbacks: {
          label: (context) => {
            const label = context.label || ""
            const value = context.parsed || 0
            return `${label}: ${value.toFixed(1)}%`
          },
        },
      },
    },
  },
})

// 3. Student-Teacher Ratio by School Type
const strBySchoolTypeCtx = document.getElementById("strBySchoolTypeChart").getContext("2d")
new Chart(strBySchoolTypeCtx, {
  type: "bar",
  data: {
    labels: ["Deaf Schools", "Blind Schools", "Ortho Schools", "Mental/LD Schools", "Mixed Disability"],
    datasets: [
      {
        label: "Student-Teacher Ratio",
        data: [18, 15, 25, 12, 22],
        backgroundColor: [colors.primary, colors.success, colors.danger, colors.warning, colors.info],
        borderColor: [colors.primary, colors.success, colors.danger, colors.warning, colors.info],
        borderWidth: 2,
      },
      {
        label: "Target (15:1)",
        data: [15, 15, 15, 15, 15],
        type: "line",
        borderColor: colors.accent,
        borderWidth: 3,
        borderDash: [10, 5],
        fill: false,
        pointRadius: 0,
      },
    ],
  },
  options: {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: {
        position: "top",
      },
    },
    scales: {
      y: {
        beginAtZero: true,
        title: {
          display: true,
          text: "Students per Teacher",
        },
      },
    },
  },
})

// 4. Learning Outcome Attainment by Disability Type
const learningOutcomeCtx = document.getElementById("learningOutcomeChart").getContext("2d")
new Chart(learningOutcomeCtx, {
  type: "radar",
  data: {
    labels: [
      "Hearing Impaired",
      "Visually Impaired",
      "Locomotor Disability",
      "Learning Disability",
      "Autism Spectrum",
      "Cerebral Palsy",
    ],
    datasets: [
      {
        label: "Current Year %",
        data: [92.5, 94.2, 87.8, 78.5, 68.2, 72.5],
        backgroundColor: colors.primary + "40",
        borderColor: colors.primary,
        borderWidth: 2,
      },
      {
        label: "Previous Year %",
        data: [89.2, 91.5, 85.2, 75.8, 65.5, 69.8],
        backgroundColor: colors.accent + "40",
        borderColor: colors.accent,
        borderWidth: 2,
      },
    ],
  },
  options: {
    responsive: true,
    maintainAspectRatio: false,
    scales: {
      r: {
        beginAtZero: true,
        min: 0,
        max: 100,
        ticks: {
          stepSize: 20,
        },
      },
    },
    plugins: {
      legend: {
        position: "top",
      },
    },
  },
})

// 5. Pass Rates by Grade Level
const passRateByGradeCtx = document.getElementById("passRateByGradeChart").getContext("2d")
new Chart(passRateByGradeCtx, {
  type: "line",
  data: {
    labels: ["Class 1", "Class 3", "Class 5", "Class 8", "Class 10", "Class 12"],
    datasets: [
      {
        label: "Pass Rate %",
        data: [96.5, 94.8, 92.5, 89.8, 85.2, 82.5],
        borderColor: colors.success,
        backgroundColor: colors.success + "20",
        tension: 0.4,
        fill: true,
        borderWidth: 3,
        pointRadius: 6,
        pointHoverRadius: 8,
      },
    ],
  },
  options: {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: {
        display: false,
      },
    },
    scales: {
      y: {
        beginAtZero: false,
        min: 75,
        max: 100,
        title: {
          display: true,
          text: "Pass Percentage (%)",
        },
      },
      x: {
        title: {
          display: true,
          text: "Grade Level",
        },
      },
    },
  },
})

// 6. Vocational Education: Placement & Employment Outcomes
const vocationalOutcomesCtx = document.getElementById("vocationalOutcomesChart").getContext("2d")
new Chart(vocationalOutcomesCtx, {
  type: "bar",
  data: {
    labels: ["IT-ITES", "Healthcare", "Retail", "Automotive", "Beauty & Wellness", "Tourism", "Agriculture"],
    datasets: [
      {
        label: "Certified",
        data: [245, 189, 156, 134, 98, 65, 35],
        backgroundColor: colors.info,
        borderColor: colors.info,
        borderWidth: 1,
      },
      {
        label: "Employed",
        data: [98, 78, 52, 48, 35, 22, 12],
        backgroundColor: colors.success,
        borderColor: colors.success,
        borderWidth: 1,
      },
      {
        label: "Self-Employed",
        data: [28, 22, 18, 15, 12, 8, 5],
        backgroundColor: colors.warning,
        borderColor: colors.warning,
        borderWidth: 1,
      },
      {
        label: "Apprenticeship",
        data: [52, 42, 35, 28, 18, 12, 8],
        backgroundColor: colors.purple,
        borderColor: colors.purple,
        borderWidth: 1,
      },
    ],
  },
  options: {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: {
        position: "top",
      },
      title: {
        display: false,
      },
    },
    scales: {
      y: {
        beginAtZero: true,
        title: {
          display: true,
          text: "Number of Students",
        },
      },
      x: {
        title: {
          display: true,
          text: "Vocational Sector",
        },
      },
    },
  },
})

// 7. Dropout Rate by Disability Type & Gender
const dropoutAnalysisCtx = document.getElementById("dropoutAnalysisChart").getContext("2d")
new Chart(dropoutAnalysisCtx, {
  type: "bar",
  data: {
    labels: [
      "Hearing Impaired",
      "Visually Impaired",
      "Locomotor",
      "Learning Disability",
      "Autism",
      "Cerebral Palsy",
    ],
    datasets: [
      {
        label: "Boys Dropout %",
        data: [3.2, 2.8, 4.8, 5.5, 7.2, 6.5],
        backgroundColor: colors.primary,
        borderColor: colors.primary,
        borderWidth: 1,
      },
      {
        label: "Girls Dropout %",
        data: [3.8, 3.2, 5.2, 6.2, 8.5, 7.2],
        backgroundColor: colors.accent,
        borderColor: colors.accent,
        borderWidth: 1,
      },
      {
        label: "Target (<3%)",
        data: [3, 3, 3, 3, 3, 3],
        type: "line",
        borderColor: colors.danger,
        borderWidth: 3,
        borderDash: [10, 5],
        fill: false,
        pointRadius: 0,
      },
    ],
  },
  options: {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: {
        position: "top",
      },
    },
    scales: {
      y: {
        beginAtZero: true,
        title: {
          display: true,
          text: "Dropout Percentage (%)",
        },
      },
    },
  },
})

// 8. Grant Utilization by Category
const grantUtilizationCtx = document.getElementById("grantUtilizationChart").getContext("2d")
new Chart(grantUtilizationCtx, {
  type: "bar",
  data: {
    labels: [
      "Composite\nSchool Grant",
      "Library\nGrant",
      "Major\nRepair",
      "Sports &\nPE Grant",
      "Media &\nMobilization",
      "SMC/SDMC\nTraining",
      "Pre-School\nSupport",
    ],
    datasets: [
      {
        label: "Utilized (₹)",
        data: [432500, 118750, 798500, 258250, 78200, 42750, 176750],
        backgroundColor: colors.success,
        borderColor: colors.success,
        borderWidth: 1,
      },
      {
        label: "Allocated (₹)",
        data: [450000, 125000, 850000, 275000, 85000, 45000, 185000],
        backgroundColor: colors.info,
        borderColor: colors.info,
        borderWidth: 1,
      },
    ],
  },
  options: {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: {
        position: "top",
      },
      tooltip: {
        callbacks: {
          label: (context) => {
            return `${context.dataset.label}: ₹${context.parsed.y.toLocaleString("en-IN")}`
          },
        },
      },
    },
    scales: {
      y: {
        beginAtZero: true,
        title: {
          display: true,
          text: "Amount (₹)",
        },
        ticks: {
          callback: (value) => "₹" + (value / 100000).toFixed(1) + "L",
        },
      },
    },
  },
})

// 9. Monthly AEBAS System Performance
const aebasPerformanceCtx = document.getElementById("aebasPerformanceChart").getContext("2d")
new Chart(aebasPerformanceCtx, {
  type: "line",
  data: {
    labels: ["Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec", "Jan", "Feb", "Mar"],
    datasets: [
      {
        label: "System Uptime %",
        data: [99.82, 99.91, 99.94, 99.88, 99.92, 99.95, 99.94, 99.89, 99.93, 99.96, 99.94, 99.97],
        borderColor: colors.success,
        backgroundColor: colors.success + "20",
        tension: 0.4,
        fill: true,
        borderWidth: 2,
        yAxisID: "y",
      },
      {
        label: "Sync Failures",
        data: [5, 3, 2, 4, 3, 2, 2, 4, 3, 2, 2, 1],
        borderColor: colors.danger,
        backgroundColor: colors.danger + "20",
        tension: 0.4,
        fill: true,
        borderWidth: 2,
        yAxisID: "y1",
      },
    ],
  },
  options: {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: {
        position: "top",
      },
    },
    scales: {
      y: {
        type: "linear",
        display: true,
        position: "left",
        beginAtZero: false,
        min: 99.5,
        max: 100,
        title: {
          display: true,
          text: "Uptime %",
        },
      },
      y1: {
        type: "linear",
        display: true,
        position: "right",
        beginAtZero: true,
        title: {
          display: true,
          text: "Failures Count",
        },
        grid: {
          drawOnChartArea: false,
        },
      },
    },
  },
})

// 10. Student Enrollment by Disability Type & Gender
const enrollmentByDisabilityCtx = document.getElementById("enrollmentByDisabilityChart").getContext("2d")
new Chart(enrollmentByDisabilityCtx, {
  type: "bar",
  data: {
    labels: [
      "Deaf/Hearing\nImpaired",
      "Blind/Visually\nImpaired",
      "Orthopedically\nHandicapped",
      "Mentally Impaired/\nLearning Disability",
      "Autism\nSpectrum",
      "Cerebral\nPalsy",
      "Speech\nImpairment",
      "Multiple\nDisabilities",
    ],
    datasets: [
      {
        label: "Boys",
        data: [1856, 1425, 2548, 1892, 456, 385, 325, 285],
        backgroundColor: colors.primary,
        borderColor: colors.primary,
        borderWidth: 1,
      },
      {
        label: "Girls",
        data: [1685, 1285, 2185, 1625, 385, 325, 285, 245],
        backgroundColor: colors.accent,
        borderColor: colors.accent,
        borderWidth: 1,
      },
    ],
  },
  options: {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: {
        position: "top",
      },
      title: {
        display: false,
      },
    },
    scales: {
      y: {
        beginAtZero: true,
        stacked: false,
        title: {
          display: true,
          text: "Number of Students",
        },
      },
      x: {
        title: {
          display: true,
          text: "Disability Type",
        },
      },
    },
  },
})

// 11. Age Distribution of PWD Students
const ageDistributionCtx = document.getElementById("ageDistributionChart").getContext("2d")
new Chart(ageDistributionCtx, {
  type: "doughnut",
  data: {
    labels: ["3-6 years", "7-10 years", "11-14 years", "15-18 years", "19+ years"],
    datasets: [
      {
        data: [1245, 3856, 4285, 2485, 587],
        backgroundColor: [colors.purple, colors.info, colors.success, colors.warning, colors.danger],
        borderColor: "#ffffff",
        borderWidth: 3,
      },
    ],
  },
  options: {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: {
        position: "bottom",
      },
      tooltip: {
        callbacks: {
          label: (context) => {
            const label = context.label || ""
            const value = context.parsed || 0
            const total = context.dataset.data.reduce((a, b) => a + b, 0)
            const percentage = ((value / total) * 100).toFixed(1)
            return `${label}: ${value} (${percentage}%)`
          },
        },
      },
    },
  },
})

// 12. Social Category Distribution
const socialCategoryCtx = document.getElementById("socialCategoryChart").getContext("2d")
new Chart(socialCategoryCtx, {
  type: "pie",
  data: {
    labels: ["General", "OBC", "SC", "ST"],
    datasets: [
      {
        data: [4982, 3742, 2486, 1248],
        backgroundColor: [colors.info, colors.success, colors.warning, colors.orange],
        borderColor: "#ffffff",
        borderWidth: 3,
      },
    ],
  },
  options: {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: {
        position: "bottom",
      },
      tooltip: {
        callbacks: {
          label: (context) => {
            const label = context.label || ""
            const value = context.parsed || 0
            const total = context.dataset.data.reduce((a, b) => a + b, 0)
            const percentage = ((value / total) * 100).toFixed(1)
            return `${label}: ${value} (${percentage}%)`
          },
        },
      },
    },
  },
})

// 13. Monthly Attendance Trends (Students & Teachers)
const monthlyAttendanceTrendCtx = document.getElementById("monthlyAttendanceTrendChart").getContext("2d")
new Chart(monthlyAttendanceTrendCtx, {
  type: "line",
  data: {
    labels: ["Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec", "Jan", "Feb", "Mar"],
    datasets: [
      {
        label: "Student Attendance %",
        data: [85.2, 86.5, 87.8, 88.2, 87.5, 88.9, 89.2, 88.5, 87.8, 86.9, 88.1, 89.5],
        borderColor: colors.primary,
        backgroundColor: colors.primary + "20",
        tension: 0.4,
        fill: true,
        borderWidth: 3,
        pointRadius: 5,
        pointHoverRadius: 7,
      },
      {
        label: "Teacher Attendance %",
        data: [92.1, 93.2, 94.1, 93.8, 94.5, 95.2, 94.8, 95.1, 94.6, 93.9, 94.7, 95.5],
        borderColor: colors.accent,
        backgroundColor: colors.accent + "20",
        tension: 0.4,
        fill: true,
        borderWidth: 3,
        pointRadius: 5,
        pointHoverRadius: 7,
      },
      {
        label: "Target Student (90%)",
        data: [90, 90, 90, 90, 90, 90, 90, 90, 90, 90, 90, 90],
        borderColor: colors.success,
        borderWidth: 2,
        borderDash: [10, 5],
        fill: false,
        pointRadius: 0,
      },
      {
        label: "Target Teacher (95%)",
        data: [95, 95, 95, 95, 95, 95, 95, 95, 95, 95, 95, 95],
        borderColor: colors.danger,
        borderWidth: 2,
        borderDash: [10, 5],
        fill: false,
        pointRadius: 0,
      },
    ],
  },
  options: {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: {
        position: "top",
      },
    },
    scales: {
      y: {
        beginAtZero: false,
        min: 80,
        max: 100,
        title: {
          display: true,
          text: "Attendance Percentage (%)",
        },
      },
      x: {
        title: {
          display: true,
          text: "Month (2025-26)",
        },
      },
    },
  },
})

// 14. AEBAS Uptime & Incident Tracking
const aebasUptimeCtx = document.getElementById("aebasUptimeChart").getContext("2d")
new Chart(aebasUptimeCtx, {
  type: "bar",
  data: {
    labels: ["Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec", "Jan", "Feb", "Mar"],
    datasets: [
      {
        label: "Uptime Hours",
        data: [715, 742, 718, 743, 742, 719, 741, 718, 739, 743, 670, 742],
        backgroundColor: colors.success,
        borderColor: colors.success,
        borderWidth: 1,
        yAxisID: "y",
      },
      {
        label: "Downtime Hours",
        data: [5, 2, 2, 1, 2, 1, 3, 2, 5, 1, 2, 2],
        backgroundColor: colors.danger,
        borderColor: colors.danger,
        borderWidth: 1,
        yAxisID: "y1",
      },
    ],
  },
  options: {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: {
        position: "top",
      },
    },
    scales: {
      y: {
        type: "linear",
        display: true,
        position: "left",
        beginAtZero: true,
        title: {
          display: true,
          text: "Uptime (hours)",
        },
      },
      y1: {
        type: "linear",
        display: true,
        position: "right",
        beginAtZero: true,
        max: 10,
        title: {
          display: true,
          text: "Downtime (hours)",
        },
        grid: {
          drawOnChartArea: false,
        },
      },
    },
  },
})

// 15. Attendance-to-Payroll Processing Time
const payrollProcessingCtx = document.getElementById("payrollProcessingChart").getContext("2d")
new Chart(payrollProcessingCtx, {
  type: "line",
  data: {
    labels: ["Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec", "Jan", "Feb", "Mar"],
    datasets: [
      {
        label: "Processing Time (hours)",
        data: [4.5, 3.8, 3.2, 2.8, 2.5, 2.2, 2.0, 1.8, 1.5, 1.2, 1.0, 0.8],
        borderColor: colors.info,
        backgroundColor: colors.info + "40",
        tension: 0.4,
        fill: true,
        borderWidth: 3,
        pointRadius: 6,
        pointHoverRadius: 8,
      },
      {
        label: "Target (<2 hours)",
        data: [2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2],
        borderColor: colors.success,
        borderWidth: 2,
        borderDash: [10, 5],
        fill: false,
        pointRadius: 0,
      },
    ],
  },
  options: {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: {
        position: "top",
      },
    },
    scales: {
      y: {
        beginAtZero: true,
        title: {
          display: true,
          text: "Time (hours)",
        },
      },
      x: {
        title: {
          display: true,
          text: "Month",
        },
      },
    },
  },
})

// Filter functionality
document.getElementById("filterDistrict").addEventListener("change", updateDashboard)
document.getElementById("filterDisabilityType").addEventListener("change", updateDashboard)
document.getElementById("filterSchoolType").addEventListener("change", updateDashboard)
document.getElementById("filterTimeRange").addEventListener("change", updateDashboard)

function updateDashboard() {
  const district = document.getElementById("filterDistrict").value
  const disabilityType = document.getElementById("filterDisabilityType").value
  const schoolType = document.getElementById("filterSchoolType").value
  const timeRange = document.getElementById("filterTimeRange").value

  console.log("Dashboard filters updated:", {
    district,
    disabilityType,
    schoolType,
    timeRange,
  })

  // In a real application, this would fetch filtered data from the server
  // For demo purposes, we're using static data
  // In production, you would make an API call here to fetch filtered data
  // Example:
  // fetch(`/api/dashboard?district=${district}&disabilityType=${disabilityType}&schoolType=${schoolType}&timeRange=${timeRange}`)
  //   .then(response => response.json())
  //   .then(data => {
  //     // Update charts with filtered data
  //   })
}

// Auto-refresh dashboard every 5 minutes
setInterval(() => {
  console.log("Auto-refreshing dashboard data...")
  // In production, fetch updated data from server
  // updateDashboard()
}, 300000)

// Simulate real-time KPI updates (for demo purposes)
function simulateRealTimeUpdates() {
  // This would be replaced with WebSocket or Server-Sent Events in production
  const kpis = [
    "kpiAebasUptime",
    "kpiSyncSuccess",
    "kpiTotalStudents",
    "kpiTotalTeachers",
    "kpiAttendance",
  ]

  // Simulate small fluctuations
  kpis.forEach((kpiId) => {
    const element = document.getElementById(kpiId)
    if (element && Math.random() > 0.95) {
      // 5% chance of update
      element.style.transition = "all 0.3s ease"
      element.style.transform = "scale(1.1)"
      setTimeout(() => {
        element.style.transform = "scale(1)"
      }, 300)
    }
  })
}

// Run simulation every 10 seconds (for demo)
setInterval(simulateRealTimeUpdates, 10000)

console.log("PWD School Management Dashboard initialized successfully")
console.log("AEBAS Integration: Active")
console.log("Real-time sync: Enabled")
console.log("Total Schools: 928 | Total Students: 45,475 | Total Staff: 4,640 | Biometric Devices: 933")

