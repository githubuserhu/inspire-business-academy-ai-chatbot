import { AcademyData, AdminUser, AdminRole } from './types';

export const DEFAULT_ACADEMY_DATA: AcademyData = {
  "academy_name": "THE INSPIRE BUSINESS ACADEMY",
  "slogan": "All solutions in one platform.",
  "purpose_and_vision": "To empower the youth, students, and housewives of Pakistan — especially in Sadiqabad — by preventing unemployment and helping them become skilled and self-reliant.",
  "establishment": {
    "years_active": 5,
    "registration_status": "Officially approved and government-recognized"
  },
  "uniqueness": "The only academy in Sadiqabad that teaches multiple skills at once, charging only basic lab fees and offering real earning opportunities after course completion.",
  "founder": {
    "name": "Adeel Khalid Bhatti",
    "spelling": "A-D-E-E-L  K-H-A-L-I-D  B-H-A-T-T-I",
    "designation": "Founder and Director"
  },
  "courses": {
    "main_courses": [
      "Computer Course",
      "Office Management Course",
      "YouTube Course",
      "Facebook Course",
      "Digital Marketing Course",
      "Video Editing Course",
      "Graphic Designing Course",
      "Dropshipping Course",
      "AI Automation Course",
      "Data Entry Course"
    ],
    "most_popular_course": "AI Automation Course",
    "course_duration": "2 months per course",
    "individual_course_fee": "PKR 12,000",
    "special_package": {
      "details": "All 10 courses in 4 months",
      "fee": "PKR 5,000 lab charges (admission free)"
    },
    "short_courses": [
      {
        "name": "AI Automation (15 days)",
        "fee": "PKR 3,000"
      },
      {
        "name": "AI Automation + YouTube (1 month)",
        "fee": "PKR 8,000"
      }
    ]
  },
  "certificates": {
    "provided": true,
    "description": "All students receive certificates upon completion, valid for jobs and freelance work."
  },
  "faculty": {
    "qualification": "All instructors hold Computer Science degrees.",
    "experience": "Highly experienced in computer and freelancing fields.",
    "support": "Each student receives personal guidance and mentorship."
  },
  "student_support": {
    "team": true,
    "description": "Dedicated support team helps students with academic and personal issues.",
    "contact_methods": ["WhatsApp", "in-person"]
  },
  "admission": {
    "requirements": "Only ID card or guardian/parent ID copy required.",
    "entry_test": false,
    "monthly_fee_policy": "Lab fees paid at beginning of month, non-refundable."
  },
  "infrastructure": {
    "classroom": "One main computer lab with LCD, projector, computers, and laptops.",
    "reception": true,
    "admin_office": true,
    "wifi": {
      "available": true,
      "included_in_lab_charges": true
    },
    "library": false,
    "digital_learning_zone": false
  },
  "class_schedule": {
    "sessions_per_day": [
      {
        "session_number": 1,
        "for": "Girls",
        "timing": "10:00 AM – 12:00 PM"
      },
      {
        "session_number": 2,
        "for": "Boys",
        "timing": "12:00 PM – 2:00 PM"
      },
      {
        "session_number": 3,
        "for": "Girls",
        "timing": "2:00 PM – 4:30 PM"
      },
      {
        "session_number": 4,
        "for": "Boys",
        "timing": "5:00 PM – 7:00 PM"
      }
    ]
  },
  "facilities": {
    "hostel": false,
    "transport": false
  },
  "attendance_system": {
    "method": "Online attendance application developed by the academy"
  },
  "batch_details": {
    "average_students_per_batch": 25
  },
  "contact_information": {
    "phone_whatsapp": "03-09-353-4289",
    "social_media": ["Facebook", "Instagram", "YouTube", "TikTok"],
    "complaint_contact": "Students can message on WhatsApp for complaints or queries."
  },
  "academy_address": "Near Shimla Point, Near NGS School, Nehr Kinara, Mehrabad Street Number 1, Sadiqabad.",
  "online_portal": {
    "available": false,
    "future_plan": "Portal under development for attendance, results, and notes."
  },
  "official_website": {
    "available": false,
    "future_plan": "Website and mobile app to be launched soon."
  },
  "social_media_activity": {
    "active": true,
    "content_shared": "Student success stories and achievements posted online and shared within academy."
  },
  "summary": "THE INSPIRE BUSINESS ACADEMY is a government-recognized skill development institute in Sadiqabad offering affordable, multi-skill education and real earning opportunities to youth and housewives through expert mentorship, structured courses, and career support."
};

export const DEFAULT_ADMIN_USERS: AdminUser[] = [
  {
    id: 'admin-1',
    username: 'Adeel78',
    password: 'Adeel78', // NOTE: Use hashed passwords in a real application
    role: AdminRole.SUPER_ADMIN,
  },
   {
    id: 'admin-2',
    username: 'editor',
    password: 'password',
    role: AdminRole.EDITOR,
  }
];