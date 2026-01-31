# -*- coding: utf-8 -*-
"""
Database setup and initialization module.

Handles:
- Database schema creation.
- Initial data seeding (students, faculty, admin).
- Connection management via context managers.
"""

import sqlite3
import logging
from datetime import datetime
from contextlib import contextmanager

logger = logging.getLogger(__name__)

DATABASE_PATH = 'database.db'

# Student data from provided dataset
STUDENTS_DATA = [
    ("AARTHI S", "24UAM101"),
    ("ABISEK T V", "24UAM102"),
    ("ABISHEK S", "24UAM103"),
    ("ADHITHYA S P", "24UAM104"),
    ("AISHWARYA M", "24UAM105"),
    ("AKSHAYAA A S", "24UAM106"),
    ("ANGELINA A", "24UAM107"),
    ("ANISH SURIYA J", "24UAM108"),
    ("ARCHANA V", "24UAM109"),
    ("BALAMURUGAN S", "24UAM110"),
    ("BHAVATHARINI T M", "24UAM111"),
    ("DHARSHINI R", "24UAM112"),
    ("DHARSHINI R", "24UAM113"),
    ("DHARUNIKA N", "24UAM114"),
    ("DINESH KUMAR S", "24UAM115"),
    ("EZHILAN K", "24UAM116"),
    ("GOGUL AANANTH Y", "24UAM117"),
    ("GOPIKA G", "24UAM118"),
    ("HARIKRISHNAN S", "24UAM119"),
    ("HARISBALAJI G", "24UAM120"),
    ("HEMAPRABU P", "24UAM121"),
    ("KABILAN G", "24UAM122"),
    ("KARNIKA V", "24UAM123"),
    ("KARTHIKEYAN M", "24UAM124"),
    ("KEERTHANAPRIYA S", "24UAM125"),
    ("KRITHIKA N", "24UAM126"),
    ("MADHANRAJ D", "24UAM127"),
    ("MADURAVALLI V", "24UAM128"),
    ("MANUJANA N", "24UAM129"),
    ("MEERASOUNDHARYA R", "24UAM130"),
    ("MITHRAA N", "24UAM131"),
    ("MOHAMED MYDEEN J", "24UAM132"),
    ("MOHAMMED MINHAJ A", "24UAM133"),
    ("NANDHINI S", "24UAM134"),
    ("NITHISH A", "24UAM135"),
    ("NIVEDA SREE DHANDAPANI", "24UAM136"),
    ("PRAVEEN P", "24UAM137"),
    ("RAMYA G", "24UAM138"),
    ("RANJITH KUMAR K", "24UAM139"),
    ("RATHISH T", "24UAM140"),
    ("RITHIKA S", "24UAM141"),
    ("RITHISH K", "24UAM142"),
    ("ROSHMITA V", "24UAM143"),
    ("SAIRAM K", "24UAM144"),
    ("SANDHYA B", "24UAM145"),
    ("SANJAY K", "24UAM146"),
    ("SANTHIYA M", "24UAM147"),
    ("SHAKTHI RITHANYA S", "24UAM148"),
    ("SHALINI R", "24UAM149"),
    ("SHEIK NATHARSHA A", "24UAM150"),
    ("SHWETHA S", "24UAM151"),
    ("SIVARAM A M", "24UAM152"),
    ("SOWMYA M", "24UAM153"),
    ("SOWMYA S", "24UAM154"),
    ("SREE NIVETHA N", "24UAM155"),
    ("SRI VATSAN S", "24UAM156"),
    ("SRIHARIPRIYA P", "24UAM157"),
    ("SRIMATHI K", "24UAM158"),
    ("SRUTHI R", "24UAM159"),
    ("VAISHNAVI S", "24UAM160"),
    ("VARUN K J", "24UAM161"),
    ("VIGNESH K", "24UAM162"),
    ("VIGNESH RAJ S", "24UAM163"),
    ("HARIPRIYA J", "24UAM601"),
    ("SIDDHARTH P", "24UAM602"),
]

@contextmanager
def get_db_connection():
    """
    Context manager for database connections.
    
    Yields:
        sqlite3.Connection: A configured database connection.
        
    Raises:
        Exception: Propagates any errors after rolling back the transaction.
    """
    conn = sqlite3.connect(DATABASE_PATH)
    conn.row_factory = sqlite3.Row
    try:
        yield conn
        conn.commit()
    except Exception as e:
        conn.rollback()
        logger.error(f"Database error: {e}")
        raise
    finally:
        conn.close()

def init_college_db():
    """Initialize database for college leave management system"""
    with get_db_connection() as conn:
        cursor = conn.cursor()
        
        # Drop existing tables
        cursor.execute('DROP TABLE IF EXISTS leave_requests')
        cursor.execute('DROP TABLE IF EXISTS leave_balances')
        cursor.execute('DROP TABLE IF EXISTS users')
        
        # Create users table with roll_no
        cursor.execute('''
            CREATE TABLE users (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                name TEXT NOT NULL,
                roll_no TEXT UNIQUE NOT NULL,
                email TEXT UNIQUE NOT NULL,
                department TEXT DEFAULT 'Computer Science',
                role TEXT NOT NULL DEFAULT 'student' CHECK(role IN ('student', 'faculty', 'admin')),
                created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
            )
        ''')
        
        # Create leave_requests table
        cursor.execute('''
            CREATE TABLE leave_requests (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                user_id INTEGER NOT NULL,
                leave_type TEXT NOT NULL CHECK(leave_type IN ('medical', 'personal', 'emergency', 'academic')),
                start_date DATE NOT NULL,
                end_date DATE NOT NULL,
                total_days INTEGER NOT NULL,
                reason TEXT NOT NULL,
                status TEXT NOT NULL DEFAULT 'pending' CHECK(status IN ('pending', 'approved', 'rejected')),
                applied_on TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
                processed_on TIMESTAMP,
                processed_by INTEGER,
                remarks TEXT,
                FOREIGN KEY (user_id) REFERENCES users(id),
                FOREIGN KEY (processed_by) REFERENCES users(id)
            )
        ''')
        
        # Create leave_balances table (without pre-filled used data)
        cursor.execute('''
            CREATE TABLE leave_balances (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                user_id INTEGER NOT NULL,
                year INTEGER NOT NULL,
                medical_total INTEGER DEFAULT 10,
                medical_used INTEGER DEFAULT 0,
                personal_total INTEGER DEFAULT 5,
                personal_used INTEGER DEFAULT 0,
                emergency_total INTEGER DEFAULT 3,
                emergency_used INTEGER DEFAULT 0,
                academic_total INTEGER DEFAULT 15,
                academic_used INTEGER DEFAULT 0,
                UNIQUE(user_id, year),
                FOREIGN KEY (user_id) REFERENCES users(id)
            )
        ''')
        
        # Create indexes
        cursor.execute('CREATE INDEX IF NOT EXISTS idx_users_roll_no ON users(roll_no)')
        cursor.execute('CREATE INDEX IF NOT EXISTS idx_leave_requests_user_id ON leave_requests(user_id)')
        cursor.execute('CREATE INDEX IF NOT EXISTS idx_leave_requests_status ON leave_requests(status)')
        cursor.execute('CREATE INDEX IF NOT EXISTS idx_leave_balances_user_year ON leave_balances(user_id, year)')
        
        logger.info("Database schema created successfully")
        
        # Seed student data
        seed_college_students(cursor)
        
        logger.info("College database initialized successfully")

def seed_college_students(cursor):
    """Create students from provided dataset"""
    logger.info("Starting student data seeding process...")
    current_year = datetime.now().year
    students = []

    # Use the provided student data
    for name, roll_no in STUDENTS_DATA:
        email = f"{roll_no.lower()}@college.edu"
        students.append((name, roll_no, email, 'Computer Science', 'student'))

    # Insert students
    cursor.executemany(
        'INSERT INTO users (name, roll_no, email, department, role) VALUES (?, ?, ?, ?, ?)',
        students
    )

    logger.info(f"Created {len(students)} students from provided dataset")
    
    # Add faculty/admin users
    faculty_users = [
        ('Dr. Rajesh Kumar', 'faculty001', 'rajesh.kumar@college.edu', 'Computer Science', 'faculty'),
        ('Dr. Priya Sharma', 'faculty002', 'priya.sharma@college.edu', 'Computer Science', 'faculty'),
        ('Admin User', 'admin001', 'admin@college.edu', 'Administration', 'admin'),
    ]
    
    cursor.executemany(
        'INSERT INTO users (name, roll_no, email, department, role) VALUES (?, ?, ?, ?, ?)',
        faculty_users
    )
    
    logger.info("Added faculty and admin users")
    
    # Create leave balances for all students (empty - no used leaves)
    cursor.execute('SELECT id FROM users WHERE role = "student"')
    student_ids = [row[0] for row in cursor.fetchall()]
    
    for student_id in student_ids:
        cursor.execute('''
            INSERT INTO leave_balances (user_id, year)
            VALUES (?, ?)
        ''', (student_id, current_year))
    
    logger.info(f"Created leave balances for {len(student_ids)} students")

def reset_college_database():
    """Reset database for college system"""
    logger.warning("Resetting database...")
    init_college_db()
    logger.info("Database reset complete")

if __name__ == '__main__':
    logging.basicConfig(level=logging.INFO)
    print("Initializing College Leave Management Database...")
    print("Creating students from 24uam101 to 24uam165...")
    init_college_db()
    print("\n✅ Database initialized successfully!")
    print("\nStudent accounts created: 24uam101 to 24uam165")
    print("Faculty accounts: faculty001, faculty002")
    print("Admin account: admin001")
    print("\nAll leave balances are empty (no fake data)")
