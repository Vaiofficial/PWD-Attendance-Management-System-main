-- Database Schema for PwDs Welfare Department Attendance System
-- PostgreSQL Database Schema

-- Create database
CREATE DATABASE pwds_attendance_system;

-- Use the database
\c pwds_attendance_system;

-- Enable UUID extension
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- Districts table
CREATE TABLE districts (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    name VARCHAR(100) NOT NULL UNIQUE,
    code VARCHAR(10) NOT NULL UNIQUE,
    state VARCHAR(50) DEFAULT 'Maharashtra',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Schools table
CREATE TABLE schools (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    school_code VARCHAR(20) NOT NULL UNIQUE,
    name VARCHAR(200) NOT NULL,
    type VARCHAR(50) NOT NULL, -- 'Visually Impaired', 'Hearing Impaired', etc.
    district_id UUID REFERENCES districts(id),
    address TEXT,
    contact_person VARCHAR(100),
    phone VARCHAR(15),
    email VARCHAR(100),
    latitude DECIMAL(10, 8),
    longitude DECIMAL(11, 8),
    status VARCHAR(20) DEFAULT 'active', -- 'active', 'inactive', 'maintenance'
    device_installed BOOLEAN DEFAULT FALSE,
    device_id VARCHAR(50),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Users table (for system users - admins, principals, etc.)
CREATE TABLE users (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    username VARCHAR(50) NOT NULL UNIQUE,
    email VARCHAR(100) NOT NULL UNIQUE,
    password_hash VARCHAR(255) NOT NULL,
    full_name VARCHAR(100) NOT NULL,
    role VARCHAR(20) NOT NULL, -- 'admin', 'district_admin', 'principal', 'teacher'
    school_id UUID REFERENCES schools(id),
    district_id UUID REFERENCES districts(id),
    phone VARCHAR(15),
    is_active BOOLEAN DEFAULT TRUE,
    last_login TIMESTAMP,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Students table
CREATE TABLE students (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    student_id VARCHAR(20) NOT NULL UNIQUE,
    aadhar_number VARCHAR(12) UNIQUE,
    full_name VARCHAR(100) NOT NULL,
    date_of_birth DATE,
    gender VARCHAR(10),
    disability_type VARCHAR(50),
    disability_percentage INTEGER,
    school_id UUID REFERENCES schools(id) NOT NULL,
    class_grade VARCHAR(20),
    guardian_name VARCHAR(100),
    guardian_phone VARCHAR(15),
    address TEXT,
    enrollment_date DATE DEFAULT CURRENT_DATE,
    is_active BOOLEAN DEFAULT TRUE,
    biometric_enrolled BOOLEAN DEFAULT FALSE,
    face_template BYTEA, -- Encrypted biometric template
    fingerprint_template BYTEA, -- Encrypted biometric template
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Staff table
CREATE TABLE staff (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    staff_id VARCHAR(20) NOT NULL UNIQUE,
    aadhar_number VARCHAR(12) UNIQUE,
    full_name VARCHAR(100) NOT NULL,
    designation VARCHAR(50),
    school_id UUID REFERENCES schools(id) NOT NULL,
    phone VARCHAR(15),
    email VARCHAR(100),
    joining_date DATE,
    is_active BOOLEAN DEFAULT TRUE,
    biometric_enrolled BOOLEAN DEFAULT FALSE,
    face_template BYTEA,
    fingerprint_template BYTEA,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Attendance records table
CREATE TABLE attendance_records (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    student_id UUID REFERENCES students(id),
    staff_id UUID REFERENCES staff(id),
    school_id UUID REFERENCES schools(id) NOT NULL,
    attendance_date DATE NOT NULL,
    check_in_time TIMESTAMP,
    check_out_time TIMESTAMP,
    status VARCHAR(20) NOT NULL, -- 'present', 'absent', 'late', 'half_day'
    verification_method VARCHAR(20), -- 'face', 'fingerprint', 'manual'
    confidence_score DECIMAL(5,2),
    device_id VARCHAR(50),
    is_offline_sync BOOLEAN DEFAULT FALSE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    
    -- Ensure one record per person per day
    UNIQUE(student_id, attendance_date),
    UNIQUE(staff_id, attendance_date)
);

-- Device status table
CREATE TABLE device_status (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    device_id VARCHAR(50) NOT NULL UNIQUE,
    school_id UUID REFERENCES schools(id) NOT NULL,
    status VARCHAR(20) NOT NULL, -- 'online', 'offline', 'maintenance'
    last_heartbeat TIMESTAMP,
    firmware_version VARCHAR(20),
    battery_level INTEGER,
    storage_used INTEGER,
    network_type VARCHAR(10), -- '4G', '5G', 'WiFi'
    location_lat DECIMAL(10, 8),
    location_lng DECIMAL(11, 8),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- System logs table
CREATE TABLE system_logs (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    log_type VARCHAR(20) NOT NULL, -- 'attendance', 'device', 'user', 'system'
    level VARCHAR(10) NOT NULL, -- 'info', 'warning', 'error'
    message TEXT NOT NULL,
    user_id UUID REFERENCES users(id),
    school_id UUID REFERENCES schools(id),
    device_id VARCHAR(50),
    metadata JSONB,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Notifications table
CREATE TABLE notifications (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    title VARCHAR(200) NOT NULL,
    message TEXT NOT NULL,
    type VARCHAR(20) NOT NULL, -- 'info', 'warning', 'error', 'success'
    user_id UUID REFERENCES users(id),
    school_id UUID REFERENCES schools(id),
    is_read BOOLEAN DEFAULT FALSE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Reports table
CREATE TABLE reports (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    report_type VARCHAR(50) NOT NULL,
    title VARCHAR(200) NOT NULL,
    parameters JSONB,
    file_path VARCHAR(500),
    generated_by UUID REFERENCES users(id),
    school_id UUID REFERENCES schools(id),
    district_id UUID REFERENCES districts(id),
    status VARCHAR(20) DEFAULT 'pending', -- 'pending', 'completed', 'failed'
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    completed_at TIMESTAMP
);

-- Create indexes for better performance
CREATE INDEX idx_students_school_id ON students(school_id);
CREATE INDEX idx_students_aadhar ON students(aadhar_number);
CREATE INDEX idx_staff_school_id ON staff(school_id);
CREATE INDEX idx_attendance_date ON attendance_records(attendance_date);
CREATE INDEX idx_attendance_school_date ON attendance_records(school_id, attendance_date);
CREATE INDEX idx_device_status_school ON device_status(school_id);
CREATE INDEX idx_system_logs_created_at ON system_logs(created_at);
CREATE INDEX idx_notifications_user_read ON notifications(user_id, is_read);

-- Create updated_at trigger function
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = CURRENT_TIMESTAMP;
    RETURN NEW;
END;
$$ language 'plpgsql';

-- Add triggers for updated_at
CREATE TRIGGER update_districts_updated_at BEFORE UPDATE ON districts FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
CREATE TRIGGER update_schools_updated_at BEFORE UPDATE ON schools FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
CREATE TRIGGER update_users_updated_at BEFORE UPDATE ON users FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
CREATE TRIGGER update_students_updated_at BEFORE UPDATE ON students FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
CREATE TRIGGER update_staff_updated_at BEFORE UPDATE ON staff FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
CREATE TRIGGER update_device_status_updated_at BEFORE UPDATE ON device_status FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
