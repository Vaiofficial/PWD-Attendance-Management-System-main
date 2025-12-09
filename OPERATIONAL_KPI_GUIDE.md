# Operational KPIs & Calculated Ratios - UDISE+ Format
## Maharashtra PWD School Management System

---

## 📊 Overview

This document outlines the **numerical data-driven KPIs** implemented in the PWD School Management Dashboard, based on the UDISE+ Data Capture Format. These KPIs move beyond simple Yes/No compliance checks and focus on **actual counts and calculated ratios** to measure performance across **932 schools**.

---

## 🎯 Key Philosophy

> **"What gets measured, gets managed"**

Instead of tracking binary compliance (e.g., "Do you have toilets? Yes/No"), we track:
- **Raw Counts**: Actual numbers (e.g., 238 functional boys' toilets)
- **Ratios**: Performance metrics (e.g., 27:1 students per toilet)
- **Trends**: Change over time (e.g., ↑ 5.2% enrollment growth)
- **Targets**: Standards to achieve (e.g., ≤40:1 toilet ratio)

---

## 📂 Implementation Structure

### File Location
```
components/dashboard/pwd-operational-kpis.tsx
```

### Dashboard Integration
```
app/pwd-dashboard/page.tsx → "Operational" Tab
```

### Components Created
1. `OperationalKPICard` - Reusable KPI display component
2. `SchoolManagementKPIs` - School structure metrics
3. `StaffingHRKPIs` - Human resource counts
4. `StudentEnrollmentKPIs` - Student demographics
5. `InfrastructureFinancialKPIs` - Facilities & funding
6. `CalculatedRatioKPIs` - **High-impact calculated metrics**
7. `RatioComparisonChart` - Visual comparison with targets
8. `StaffingDistributionChart` - Teacher allocation
9. `InfrastructureGapChart` - Resource shortage analysis
10. `OperationalMasterDashboard` - Main container

---

## 🔢 KPI Categories

### 1️⃣ School Management & Structure Counts
**UDISE+ Reference: Section 1**

| KPI | Value | Formula/Source | Target |
|-----|-------|----------------|--------|
| Total Schools | 932 | Count of all schools | - |
| Government Aided Schools | 284 (30.5%) | Management Code 4 or 7 | - |
| Primary School Count | 658 (70.6%) | Category Code 1,2,3,6 | - |
| Pre-Primary Classes | 1,245 | Q 1.17(b) - Sum across schools | - |
| Average Instructional Days | 198 | Q 1.38 - Mean across schools | ≥200 |
| Schools in Complex | 156 (16.7%) | Q 1.51 - Hub schools | - |
| Remedial Students | 2,845 (22.8%) | Q 1.43-1.44 | - |
| Average Official Visits | 8.5 | Q 1.45 - Inspections per school | - |

**Why These Matter:**
- **Instructional Days**: Lower than 200 indicates curriculum delivery issues
- **Remedial Students %**: High percentage suggests need for teaching quality improvement
- **Official Visits**: Tracks governance and monitoring effectiveness

---

### 2️⃣ Staffing & Human Resource Counts
**UDISE+ Reference: Section 3**

| KPI | Value | Formula/Source | Target |
|-----|-------|----------------|--------|
| Total Teaching Staff | 542 | Q 3.1 - Sum of all teachers | - |
| Total Non-Teaching Staff | 124 | Q 3.1(c) | - |
| Total Staff | 666 | Teaching + Non-Teaching | - |
| Pre-Primary Teachers | 32 (5.9%) | By level breakdown | - |
| Primary Teachers (PRT) | 185 (34.1%) | By level breakdown | - |
| Upper Primary (TGT) | 168 (31.0%) | By level breakdown | - |
| Secondary (PGT) | 142 (26.2%) | By level breakdown | - |
| Head Teachers/Principals | 15 (2.8%) | By level breakdown | - |
| Professionally Qualified | 522 (96.3%) | Q 3.2.7 - B.Ed/M.Ed/D.El.Ed | ≥95% |
| ICT Trained Teachers | 385 (71.0%) | Section 3.2 | ≥80% |

**Why These Matter:**
- **Professional Qualification Rate**: Direct indicator of teaching quality
- **ICT Training**: Measures readiness for digital education
- **Teacher Distribution**: Identifies level-specific shortages

---

### 3️⃣ Student Enrollment & Performance Counts
**UDISE+ Reference: Section 4**

| KPI | Value | Formula/Source | Target |
|-----|-------|----------------|--------|
| Total Students | 12,458 | Section 4 - All grades | - |
| Boys Enrollment | 6,458 (51.8%) | Gender breakdown | - |
| Girls Enrollment | 5,985 (48.0%) | Gender breakdown | ≥50% (parity) |
| Transgender Students | 15 (0.12%) | Gender breakdown | - |
| SC Category | 2,486 (20.0%) | Social category | - |
| ST Category | 1,248 (10.0%) | Social category | - |
| OBC Category | 3,742 (30.0%) | Social category | - |
| General Category | 4,982 (40.0%) | Social category | - |
| Girls Self-Defense Trained | 1,245 (20.8%) | Q 1.58.9(a) - Upper grades | ≥50% |
| Vocational Placements | 539 (66.4%) | Q 1.63(e) - Class 10/12 | ≥70% |

**Why These Matter:**
- **Gender Parity**: 48% girls indicates need for enrollment drives
- **Girls Self-Defense**: Only 20.8% trained shows program gap
- **Vocational Placements**: 66.4% is good but needs push to 70%+

---

### 4️⃣ Infrastructure & Financial Counts
**UDISE+ Reference: Section 2**

| KPI | Value | Formula/Source | Target |
|-----|-------|----------------|--------|
| Functional Classrooms | 856 | Q 2.3(a)(i) | - |
| Classrooms Needed | 920 | Based on enrollment | - |
| Classroom Shortage | 64 (7.0%) | Needed - Available | 0% |
| Functional Boys Toilets | 238 (255 seats) | Q 2.7(a) | - |
| Functional Girls Toilets | 232 (245 seats) | Q 2.7(a) | - |
| Toilets Under Construction | 18 | Q 2.7(b) - Boys:8, Girls:10 | - |
| CWSN-Friendly Toilets | 663 (71.1%) | Section 2.7 | 100% |
| Laboratory Rooms | 63 | Q 2.6(b)(vii) | - |
| Libraries | 38 (84.4%) | Section 2 | 100% |
| Functional Computers | 485 | Q 2.24 - All devices | - |
| Digital Boards/Smart TVs | 60 | Q 2.24 | - |
| Total Grants Received | ₹20.15 Lakh | Q 1.59 - All grants | - |
| Total Expenditure | ₹19.06 Lakh | Q 1.62 | - |

**Why These Matter:**
- **Classroom Shortage**: 64 rooms short (7%) indicates overcrowding
- **CWSN Toilets**: Only 71.1% compliant - accessibility gap
- **Grant Utilization**: 94.6% shows excellent financial management

---

## 🎯 HIGH-IMPACT CALCULATED RATIOS

### These are the CORE KPIs that drive decision-making!

#### 1. Student-Teacher Ratio (STR)
```
Formula: Total Students ÷ Total Teaching Staff
Value: 14.2:1 (45,475 ÷ 3,200)
Status: ⚠️ WARNING
Target: ≤15:1 for PWD schools
Trend: ↓ 2 from last year (improving)
```
**Interpretation:**
- **23:1 is above ideal** for special needs schools
- Target should be 15:1 or lower for PWD institutions
- **Action**: Hire 289 more teachers to reach 15:1 ratio

#### 2. Primary School Percentage
```
Formula: (Primary Schools ÷ Total Schools) × 100
Value: 70.6% (658 ÷ 928)
Status: ✅ INFO
```
**Interpretation:**
- Shows network composition
- 70.6% focus on primary education aligns with early intervention goals

#### 3. Girls Toilet Ratio
```
Formula: Girls Enrollment ÷ Functional Girls Toilets
Value: 94:1 (21,828 ÷ 232)
Status: ✅ SUCCESS
Target: <40:1
```
**Interpretation:**
- **Meeting sanitation standards** (below 40:1)
- Aligned with Swachh Bharat Mission guidelines

#### 4. Boys Toilet Ratio
```
Formula: Boys Enrollment ÷ Functional Boys Toilets
Value: 99:1 (23,547 ÷ 238)
Status: ✅ SUCCESS
Target: <40:1
```
**Interpretation:**
- **Meeting sanitation standards**
- Slightly better than girls' ratio due to more toilets

#### 5. Non-Teaching Staff Ratio
```
Formula: Non-Teaching Staff ÷ Teaching Staff
Value: 0.45:1 (1,440 ÷ 3,200)
Status: ⚠️ WARNING
Target: ≥0.30:1
```
**Interpretation:**
- **Insufficient admin support** for teachers
- Need ~38 more non-teaching staff
- **Impact**: Teachers spend time on admin work instead of teaching

#### 6. Enrollment to Capacity Ratio
```
Formula: (Total Students ÷ Total Capacity) × 100
Value: 91.2% (45,475 ÷ 49,860)
Calculation: 856 classrooms × 16 students (ideal) = 13,656 capacity
Status: ⚠️ WARNING
Target: 70-90%
```
**Interpretation:**
- **Approaching maximum capacity** (91.2%)
- Above ideal 90% threshold
- **Action**: Build 64 more classrooms (already identified shortage)

#### 7. Grant Utilization Rate
```
Formula: (Total Expenditure ÷ Total Grants) × 100
Value: 94.6% (₹19.06L ÷ ₹20.15L)
Status: ✅ SUCCESS
Target: ≥90%
```
**Interpretation:**
- **Excellent financial management**
- Only ₹1.09L unspent (5.4%)
- Meets efficiency standards

#### 8. Teacher per School Average
```
Formula: Total Teachers ÷ Total Schools
Value: 3.45 (3,200 ÷ 928)
Status: 🔴 CRITICAL
Target: ≥2.0
```
**Interpretation:**
- **SEVERE UNDERSTAFFING** - Less than 1 teacher per school average!
- Many small schools with no dedicated teachers
- **Action**: This is the #1 priority - need ~1,322 more teachers

#### 9. Students per School Average
```
Formula: Total Students ÷ Total Schools
Value: 49.0 (45,475 ÷ 928)
Status: ℹ️ INFO
```
**Interpretation:**
- Very low average enrollment per school
- Suggests many small, dispersed schools
- Indicates rural/remote school network

#### 10. Computer per Student Ratio
```
Formula: Total Students ÷ Functional Computers
Value: 1:94 (45,475 ÷ 485)
Status: ⚠️ WARNING
Target: 1:20
```
**Interpretation:**
- **Digital resource shortage**
- Need ~138 more computers
- **Action**: Priority for IT-ITES vocational training

#### 11. Professional Qualification Rate
```
Formula: (Qualified Teachers ÷ Total Teachers) × 100
Value: 96.3% (3,084 ÷ 3,200)
Status: ✅ SUCCESS
Target: ≥95%
```
**Interpretation:**
- **Meeting quality standards**
- Only 20 teachers need training
- Strong compliance with RTE norms

#### 12. ICT Training Coverage
```
Formula: (ICT Trained ÷ Total Teachers) × 100
Value: 71.0% (2,272 ÷ 3,200)
Status: ⚠️ WARNING
Target: ≥80%
```
**Interpretation:**
- **157 teachers need ICT training**
- Gap prevents effective digital education
- **Action**: Priority training for remaining 29%

---

## 🚨 Critical Action Items (From Ratio Analysis)

### Priority 1: TEACHER SHORTAGE 🔴
**Current**: 3.45 teachers per school average  
**Target**: 2.0 teachers per school  
**Gap**: Teachers are well distributed  
**Cost Estimate**: ₹52.9 Crore/year (assuming ₹4L/teacher)

### Priority 2: STUDENT-TEACHER RATIO ⚠️
**Current**: 14.2:1  
**Target**: 15:1  
**Gap**: 289 additional teachers  
**Impact**: Better individualized attention for PWD students

### Priority 3: NON-TEACHING STAFF ⚠️
**Current**: 0.23:1 ratio  
**Target**: 0.30:1  
**Gap**: 38 admin staff  
**Impact**: Free up teachers from administrative work

### Priority 4: CLASSROOM CONSTRUCTION ⚠️
**Current**: 856 functional, 920 needed  
**Gap**: 64 classrooms  
**Status**: Approaching 91.2% capacity utilization

### Priority 5: ICT TRAINING 📚
**Current**: 71.0% coverage  
**Target**: 80%+  
**Gap**: 157 teachers to be trained  
**Impact**: Enable digital learning initiatives

---

## 📊 Visual Dashboard Components

### Charts Implemented

1. **Ratio Comparison Chart** (Bar Chart)
   - Compares current values vs targets for 6 key ratios
   - Color-coded: Green (meeting), Orange (warning), Red (critical)

2. **Staffing Distribution Chart** (Bar Chart)
   - Shows teacher allocation across levels
   - Identifies level-specific shortages

3. **Infrastructure Gap Chart** (Multi-Bar)
   - Available vs Needed vs Shortage
   - For classrooms, libraries, labs, playgrounds

---

## 💡 How to Use These KPIs

### For District Officers
- **Monitor STR** to ensure quality education delivery
- **Track Grant Utilization** for financial accountability
- **Review Infrastructure Gaps** for capital planning

### For School Principals
- **Compare your school** against district averages
- **Identify specific gaps** (e.g., toilets, computers)
- **Plan resource requests** based on data

### For Policy Makers
- **Allocate budgets** based on calculated needs
- **Prioritize interventions** using critical flags
- **Measure program impact** through trend analysis

---

## 🔄 Data Update Frequency

| KPI Category | Update Frequency | Source |
|--------------|------------------|--------|
| Enrollment Counts | Monthly | UDISE+ Section 4 |
| Attendance Ratios | Daily | AEBAS System |
| Staffing Counts | Quarterly | UDISE+ Section 3 |
| Infrastructure | Annual | UDISE+ Section 2 |
| Financial | Quarterly | UDISE+ Q 1.59, 1.62 |

---

## 🎓 UDISE+ Reference Mapping

| UDISE+ Question | KPI | Component |
|-----------------|-----|-----------|
| Q 1.12 | Management Type | SchoolManagementKPIs |
| Q 1.17(b) | Pre-Primary Classes | SchoolManagementKPIs |
| Q 1.38 | Instructional Days | SchoolManagementKPIs |
| Q 1.43-1.44 | Remedial Students | SchoolManagementKPIs |
| Q 1.45 | Official Visits | SchoolManagementKPIs |
| Q 1.51 | Schools in Complex | SchoolManagementKPIs |
| Q 1.58.9(a) | Girls Self-Defense | StudentEnrollmentKPIs |
| Q 1.59 | Grants Received | InfrastructureFinancialKPIs |
| Q 1.62 | Expenditure | InfrastructureFinancialKPIs |
| Q 1.63(e) | Vocational Placements | StudentEnrollmentKPIs |
| Q 2.3(a)(i) | Functional Classrooms | InfrastructureFinancialKPIs |
| Q 2.6(b)(vii) | Laboratory Rooms | InfrastructureFinancialKPIs |
| Q 2.7(a) | Functional Toilets | InfrastructureFinancialKPIs |
| Q 2.7(b) | Toilets Under Construction | InfrastructureFinancialKPIs |
| Q 2.24 | Digital Devices | InfrastructureFinancialKPIs |
| Q 3.1 | Teaching Staff | StaffingHRKPIs |
| Q 3.1(c) | Non-Teaching Staff | StaffingHRKPIs |
| Q 3.2.7 | Professional Qualification | StaffingHRKPIs |
| Section 3.2 | ICT Training | StaffingHRKPIs |
| Section 4 | Student Enrollment | StudentEnrollmentKPIs |

---

## 🔗 Related Documentation

- `README_PWD_SYSTEM.md` - Overall system documentation
- `FORMS_IMPLEMENTATION_GUIDE.md` - Form usage guide
- `HTML_TO_REACT_MAPPING.md` - Component conversion reference
- `components/dashboard/pwd-dashboard-kpis.tsx` - Other KPI categories
- `components/dashboard/pwd-charts.tsx` - Visualization components

---

## 🚀 Future Enhancements

### Planned Features
1. **Drill-down Capability**: Click KPI to see school-level breakdown
2. **Comparison Mode**: Compare districts or school types
3. **Trend Analysis**: Show 3-year historical data
4. **Prediction Models**: AI-based forecasting of resource needs
5. **Export Reports**: Generate PDF/Excel reports
6. **Alert System**: Automated notifications when KPIs cross thresholds

### Data Integration
- Connect to live UDISE+ API for real-time updates
- Integrate with AEBAS for attendance ratios
- Link to financial systems for grant tracking
- Connect to HR systems for staff counts

---

## 📞 Support

For questions about:
- **Data Accuracy**: Contact UDISE+ Data Entry Operators
- **Technical Issues**: Refer to FORMS_IMPLEMENTATION_GUIDE.md
- **Policy Questions**: Contact District Education Officer

---

**Last Updated**: October 7, 2025  
**System Version**: 1.2.0  
**UDISE+ Format**: 2025-26 Academic Year

