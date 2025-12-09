# Staff Seed Data

This directory contains Indian staff seed data for the PWD Application staff management system.

## Staff Data Overview

The `Staff.json` file contains 15 realistic Indian staff members with the following characteristics:

### Demographics
- **Names**: Mix of Indian names from different regions (Hindi, Marathi, Gujarati, Tamil, Telugu, Punjabi)
- **Cities**: Pune and Nagpur (Maharashtra)
- **Categories**: General, OBC, SC (Scheduled Caste)
- **Religions**: Hindu, Sikh
- **Languages**: Hindi, Marathi, Gujarati, Tamil, Telugu, Punjabi, Sanskrit

### Staff Types
- **Teaching Staff (8)**: Various subjects including Hindi, Mathematics, English, Physics, History, Sanskrit, Geography, Political Science
- **Non-Teaching Staff (3)**: Administration, Library, Computer support
- **Administrative Staff (1)**: Public Administration background
- **Support Staff (3)**: Maintenance and cleaning staff

### Departments
- **Administration (2)**: School management
- **Academics (8)**: Teaching staff
- **Support Services (2)**: Library and computer support
- **Maintenance (3)**: Cleaning and maintenance

### Qualifications
- **Teaching**: M.A., M.Sc., B.Ed., M.Ed. degrees
- **Non-Teaching**: B.A., B.Com, B.Sc. with relevant diplomas
- **Support**: 8th-10th standard education

### Contact Information
- **Phone Numbers**: 10-digit Indian mobile numbers (9876543210-9876543224)
- **Email**: School domain emails (@school.edu.in)
- **Addresses**: Realistic Indian addresses with proper pincodes

## Data Fields

Each staff record includes:
- `staff_id`: Unique identifier (STF001-STF015)
- `facial_data`: Placeholder for future biometric integration
- `aadhaar_number`: 12-digit Aadhaar numbers (sample data)
- `role`: teaching, non-teaching, administrative, support
- `is_active`: Boolean status (14 active, 1 inactive)
- `school_id`: References to schools (1 or 2)
- `qualification`: Educational qualifications
- `email`: Contact email
- `phone_number`: 10-digit mobile number
- `staff_type`: Numeric type (1-4)
- `department`: Numeric department (1-5)
- Personal details: name, address, city, pincode, etc.
- Demographics: gender, blood group, category, religion, etc.

## Usage

### Load Staff Data
```bash
# Set your Directus environment variables
export DIRECTUS_URL="your_directus_url"
export DIRECTUS_STATIC_TOKEN="your_token"
# OR
export DIRECTUS_EMAIL="your_email"
export DIRECTUS_PASSWORD="your_password"

# Run the seed script
node scripts/seed-directus.mjs
```

### Verify Data
After seeding, you can verify the data by:
1. Checking the staff management dashboard at `/staff`
2. Using the Directus admin interface
3. Querying the API directly

## Sample Staff Members

1. **Priya Sharma** - Hindi Teacher (Pune)
2. **Rajesh Patel** - Mathematics Teacher (Pune)
3. **Sunita Desai** - Office Clerk (Pune)
4. **Anil Kumar** - English Teacher (Pune)
5. **Meera Singh** - Administrative Staff (Pune)
6. **Vikram Joshi** - Physics Teacher (Nagpur)
7. **Ramesh Yadav** - Support Staff (Pune)
8. **Kavita Reddy** - History Teacher (Nagpur)
9. **Suresh Agarwal** - Computer Support (Pune)
10. **Deepa Iyer** - Chemistry Teacher (Pune, Inactive)
11. **Hari Om** - Sanskrit Teacher (Nagpur)
12. **Laxmi Bai** - Cleaning Staff (Pune)
13. **Arun Mishra** - Geography Teacher (Pune)
14. **Rekha Sharma** - Librarian (Nagpur)
15. **Nitin Deshmukh** - Political Science Teacher (Pune)

## Notes

- All Aadhaar numbers are sample data and should be replaced with real data
- Facial data is set to placeholder values for future biometric integration
- One staff member (Deepa Iyer) is marked as inactive for testing purposes
- Addresses and pincodes are realistic for Pune and Nagpur regions
- Phone numbers follow Indian mobile number format
- Email addresses use a sample school domain

## Future Enhancements

When implementing Aadhaar OTP integration:
1. Replace sample Aadhaar numbers with real ones
2. Update facial_data with actual biometric data
3. Add Aadhaar verification status fields
4. Implement OTP verification workflow

This seed data provides a comprehensive foundation for testing and demonstrating the staff management system with realistic Indian educational institution data.
