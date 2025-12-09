-- Seed data for PwDs Welfare Department Attendance System

-- Insert districts
INSERT INTO districts (name, code) VALUES
('Mumbai Suburban', 'MU'),
('Pune', 'PU'),
('Nagpur', 'NG'),
('Latur', 'LT'),
('Nanded', 'ND'),
('Ahilyanagar', 'AH'),
('Amravati', 'AM'),
('Beed', 'BD'),
('Solapur', 'SL'),
('Thane', 'TH');

-- Insert sample schools
INSERT INTO schools (school_code, name, type, district_id, address, contact_person, phone, email, latitude, longitude, device_installed, device_id) 
SELECT 
    'MH-' || d.code || '-' || LPAD((ROW_NUMBER() OVER (PARTITION BY d.id ORDER BY s.name))::text, 3, '0'),
    s.name,
    s.type,
    d.id,
    s.address,
    s.contact_person,
    s.phone,
    s.email,
    s.latitude,
    s.longitude,
    TRUE,
    'DEV-' || d.code || '-' || LPAD((ROW_NUMBER() OVER (PARTITION BY d.id ORDER BY s.name))::text, 3, '0')
FROM districts d
CROSS JOIN (
    VALUES 
    ('Maharashtra School for the Blind', 'Visually Impaired', 'Dadar, Mumbai', 'Principal Sharma', '9876543210', 'blind.school@gov.in', 19.0176, 72.8562),
    ('Pune Deaf & Dumb School', 'Hearing Impaired', 'Shivajinagar, Pune', 'Principal Patil', '9876543211', 'deaf.pune@gov.in', 18.5204, 73.8567),
    ('Nagpur Locomotor Disabled School', 'Locomotor Disabled', 'Civil Lines, Nagpur', 'Principal Kumar', '9876543212', 'locomotor.nagpur@gov.in', 21.1458, 79.0882),
    ('Latur Intellectually Disabled School', 'Intellectually Disabled', 'Station Road, Latur', 'Principal Deshmukh', '9876543213', 'intellectual.latur@gov.in', 18.4088, 76.5604)
) AS s(name, type, address, contact_person, phone, email, latitude, longitude)
WHERE d.name IN ('Mumbai Suburban', 'Pune', 'Nagpur', 'Latur');

-- Insert admin users
INSERT INTO users (username, email, password_hash, full_name, role, phone) VALUES
('admin', 'admin@pwds.gov.in', '$2b$10$example_hash', 'System Administrator', 'admin', '9876543200'),
('mumbai_admin', 'mumbai@pwds.gov.in', '$2b$10$example_hash', 'Mumbai District Admin', 'district_admin', '9876543201'),
('pune_admin', 'pune@pwds.gov.in', '$2b$10$example_hash', 'Pune District Admin', 'district_admin', '9876543202');

-- Insert sample students
INSERT INTO students (student_id, aadhar_number, full_name, date_of_birth, gender, disability_type, disability_percentage, school_id, class_grade, guardian_name, guardian_phone, biometric_enrolled)
SELECT 
    'STU' || LPAD(ROW_NUMBER() OVER ()::text, 6, '0'),
    LPAD((1000000000 + ROW_NUMBER() OVER ())::text, 12, '0'),
    names.full_name,
    '2010-01-01'::date + (ROW_NUMBER() OVER () * INTERVAL '30 days'),
    CASE WHEN ROW_NUMBER() OVER () % 2 = 0 THEN 'Male' ELSE 'Female' END,
    schools.type,
    CASE 
        WHEN schools.type = 'Visually Impaired' THEN 80 + (ROW_NUMBER() OVER () % 20)
        WHEN schools.type = 'Hearing Impaired' THEN 70 + (ROW_NUMBER() OVER () % 30)
        ELSE 60 + (ROW_NUMBER() OVER () % 40)
    END,
    schools.id,
    'Class ' || (5 + (ROW_NUMBER() OVER () % 8)),
    'Guardian ' || names.full_name,
    '98765432' || LPAD((ROW_NUMBER() OVER () % 100)::text, 2, '0'),
    TRUE
FROM schools
CROSS JOIN (
    VALUES 
    ('राज पाटील'), ('सुनीता शर्मा'), ('अमित कुमार'), ('प्रिया देशमुख'),
    ('विकास जोशी'), ('अनिता गुप्ता'), ('संदीप सिंह'), ('मीरा वर्मा'),
    ('राहुल खान'), ('पूजा अग्रवाल'), ('अजय ठाकुर'), ('रीता नायर')
) AS names(full_name)
LIMIT 50;

-- Insert sample staff
INSERT INTO staff (staff_id, aadhar_number, full_name, designation, school_id, phone, email, joining_date, biometric_enrolled)
SELECT 
    'STF' || LPAD(ROW_NUMBER() OVER ()::text, 4, '0'),
    LPAD((2000000000 + ROW_NUMBER() OVER ())::text, 12, '0'),
    staff_names.full_name,
    staff_names.designation,
    schools.id,
    '98765432' || LPAD((ROW_NUMBER() OVER () % 100)::text, 2, '0'),
    LOWER(REPLACE(staff_names.full_name, ' ', '.')) || '@school.gov.in',
    '2020-01-01'::date + (ROW_NUMBER() OVER () * INTERVAL '60 days'),
    TRUE
FROM schools
CROSS JOIN (
    VALUES 
    ('Principal Sharma', 'Principal'),
    ('Teacher Patil', 'Teacher'),
    ('Teacher Kumar', 'Teacher'),
    ('Support Staff Deshmukh', 'Support Staff')
) AS staff_names(full_name, designation)
LIMIT 20;

-- Insert device status records
INSERT INTO device_status (device_id, school_id, status, last_heartbeat, firmware_version, battery_level, storage_used, network_type, location_lat, location_lng)
SELECT 
    schools.device_id,
    schools.id,
    CASE WHEN ROW_NUMBER() OVER () % 20 = 0 THEN 'offline' ELSE 'online' END,
    CURRENT_TIMESTAMP - (INTERVAL '1 minute' * (ROW_NUMBER() OVER () % 10)),
    '2.1.0',
    85 + (ROW_NUMBER() OVER () % 15),
    30 + (ROW_NUMBER() OVEROVER()%10)),
    '2.1.0',
    85 + (ROW_NUMBER() OVER () % 15),
    30 + (ROW_NUMBER() OVER () % 50),
    '4G',
    schools.latitude,
    schools.longitude
FROM schools
WHERE schools.device_installed = TRUE;

-- Insert sample attendance records for the last 7 days
INSERT INTO attendance_records (student_id, school_id, attendance_date, check_in_time, status, verification_method, confidence_score, device_id)
SELECT 
    students.id,
    students.school_id,
    CURRENT_DATE - (INTERVAL '1 day' * generate_series(0, 6)),
    (CURRENT_DATE - (INTERVAL '1 day' * generate_series(0, 6))) + TIME '09:00:00' + (INTERVAL '1 minute' * (RANDOM() * 60)),
    CASE 
        WHEN RANDOM() < 0.9 THEN 'present'
        WHEN RANDOM() < 0.95 THEN 'late'
        ELSE 'absent'
    END,
    CASE WHEN RANDOM() < 0.7 THEN 'face' ELSE 'fingerprint' END,
    95.0 + (RANDOM() * 5),
    schools.device_id
FROM students
JOIN schools ON students.school_id = schools.id
WHERE students.is_active = TRUE
LIMIT 1000;

-- Insert sample system logs
INSERT INTO system_logs (log_type, level, message, school_id, device_id)
SELECT 
    log_data.log_type,
    log_data.level,
    log_data.message,
    schools.id,
    schools.device_id
FROM schools
CROSS JOIN (
    VALUES 
    ('device', 'info', 'Device heartbeat received'),
    ('attendance', 'info', 'Student attendance recorded successfully'),
    ('device', 'warning', 'Low battery warning'),
    ('system', 'info', 'Daily sync completed')
) AS log_data(log_type, level, message)
LIMIT 100;
