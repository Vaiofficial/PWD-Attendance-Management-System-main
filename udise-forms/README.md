# UDISE+ Data Capture System - HTML5 Forms

## Overview
This is a pure HTML5 implementation of the UDISE+ (Unified District Information System for Education Plus) Data Capture Format for Academic Year 2025-26.

## Features
- ✅ Pure HTML5 forms (no React or frameworks)
- ✅ Responsive design with Tailwind CSS
- ✅ Interactive analytics dashboard with Chart.js
- ✅ Client-side form validation
- ✅ Auto-save functionality using localStorage
- ✅ Print-friendly layouts

## File Structure
\`\`\`
udise-forms/
├── index.html              # Home page with navigation
├── dashboard.html          # Analytics dashboard with charts
├── school-profile.html     # Section 1: School Profile (1A, 1B, 1C, 1D)
├── facilities.html         # Section 2: Physical Facilities & Digital
├── staff.html             # Section 3: Teaching & Non-Teaching Staff
├── students.html          # Section 4: Student Details & Enrollment
├── styles.css             # Global styles
├── school-profile.js      # School profile form logic
├── facilities.js          # Facilities form logic
├── staff.js              # Staff form logic
├── students.js           # Students form logic
└── dashboard.js          # Dashboard charts and analytics
\`\`\`

## How to Use

### Option 1: Open Directly in Browser
1. Download all files to a folder
2. Open `index.html` in any modern web browser
3. Navigate through the forms using the menu

### Option 2: Use a Local Server
\`\`\`bash
# Using Python 3
python -m http.server 8000

# Using Node.js (http-server)
npx http-server

# Using PHP
php -S localhost:8000
\`\`\`

Then open `http://localhost:8000` in your browser.

## Form Sections

### 1. School Profile (Section 1)
- **1A**: School basic details, location, contact, management
- **1B**: School safety and security parameters
- **1C**: Receipts and expenditure details
- **1D**: Vocational education details

### 2. Facilities (Section 2)
- Physical infrastructure (buildings, classrooms, toilets)
- Water and sanitation facilities
- Digital infrastructure (computers, internet)
- Library and sports facilities

### 3. Staff (Section 3)
- Teaching staff details and qualifications
- Non-teaching staff information
- Vocational resource persons
- Training and attendance records

### 4. Students (Section 4)
- Enrollment by grade and gender
- Social category distribution
- CWSN (Children with Special Needs) details
- Attendance and performance metrics

### 5. Analytics Dashboard
- 8 Key Performance Indicators (KPIs)
- 11 Interactive charts and graphs
- Enrollment trends and demographics
- Infrastructure and facilities summary
- Teacher statistics and qualifications
- Performance metrics and attendance trends

## Dashboard Features

### KPI Cards
- Total Students
- Total Teachers
- Student-Teacher Ratio
- Average Attendance
- Pass Percentage
- CWSN Students
- Girls Enrollment

### Charts & Visualizations
1. **Enrollment by Grade** - Bar chart showing boys/girls distribution
2. **Gender Distribution** - Doughnut chart
3. **Social Category Distribution** - Pie chart
4. **Teacher Qualifications** - Doughnut chart
5. **Teacher Type Distribution** - Bar chart
6. **Infrastructure Availability** - Horizontal bar chart
7. **Monthly Attendance Trends** - Line chart
8. **Pass Rate by Grade** - Bar chart
9. **Dropout Rate Analysis** - Line chart
10. **CWSN Type Distribution** - Horizontal bar chart
11. **Vocational Education Enrollment** - Grouped bar chart

### Filters
- District
- Block
- Management Type
- Location (Rural/Urban)

## Data Storage

All form data is automatically saved to browser's localStorage:
- `udiseSchoolProfile` - School profile data
- `udiseFacilities` - Facilities data
- `udiseStaff` - Staff data
- `udiseStudents` - Students data

**Note**: Data is stored locally in the browser. For production use, integrate with a backend API.

## Browser Compatibility

Tested and working on:
- ✅ Chrome 90+
- ✅ Firefox 88+
- ✅ Safari 14+
- ✅ Edge 90+

## Dependencies

All dependencies are loaded via CDN (no installation required):
- **Chart.js 4.4.0** - For dashboard charts and graphs
- **Tailwind CSS** - Loaded inline in styles.css

## Customization

### Colors
The color scheme is defined in `styles.css`:
- Primary: Navy Blue (#1e3a8a)
- Accent: Coral (#ff6b4a)
- Background: Cream (#fef6e4)

### Adding New Fields
1. Add HTML input in the appropriate form file
2. Update the corresponding JavaScript file to handle the new field
3. Update localStorage save/load functions

## Print Functionality

All forms include print-friendly CSS:
- Click "Print Form" button on any form
- Click "Print Dashboard Report" on the dashboard
- Navigation and filters are hidden in print view

## Validation

Forms include HTML5 validation:
- Required fields marked with `required` attribute
- Number fields with min/max constraints
- Email fields with email validation
- Date fields with date pickers

## Security Notes

⚠️ **Important for Production Use**:
1. This is a client-side only implementation
2. Add server-side validation before production use
3. Implement proper authentication and authorization
4. Use HTTPS for data transmission
5. Sanitize all user inputs on the server
6. Implement CSRF protection
7. Add rate limiting for form submissions

## Future Enhancements

Potential improvements for production:
- [ ] Backend API integration
- [ ] User authentication system
- [ ] Multi-language support
- [ ] Offline mode with service workers
- [ ] PDF export functionality
- [ ] Excel/CSV data export
- [ ] Real-time data synchronization
- [ ] Role-based access control
- [ ] Audit trail and version history

## Support

For issues or questions:
- Review the UDISE+ documentation (included in project)
- Check browser console for JavaScript errors
- Ensure all files are in the same directory
- Verify internet connection for CDN resources

## License

This implementation is based on the official UDISE+ Data Capture Format v3.0 (Dated: 14.05.25) by the Department of School Education and Literacy, Ministry of Education, Government of India.

## Version

**Version**: 1.0.0  
**Last Updated**: 2025  
**Based on**: UDISE+ DCF v3.0 (14.05.25)
