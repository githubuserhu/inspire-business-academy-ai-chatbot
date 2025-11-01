export interface Message {
  id: string;
  text: string;
  sender: 'user' | 'bot';
  timestamp: string;
  audioSrc?: string;
}

export interface UserSession {
  id: string;
  lastActive: string;
}

export enum NotificationType {
  NEW_USER = 'NEW_USER',
  DATA_UPDATED = 'DATA_UPDATED',
  API_ERROR = 'API_ERROR',
  CHAT_SHARED = 'CHAT_SHARED',
}

export interface Notification {
  id: string;
  type: NotificationType;
  message: string;
  timestamp: string;
  read: boolean;
}

export interface AcademyData {
  academy_name: string;
  slogan: string;
  purpose_and_vision: string;
  establishment: {
    years_active: number;
    registration_status: string;
  };
  uniqueness: string;
  founder: {
    name: string;
    spelling: string;
    designation: string;
  };
  courses: {
    main_courses: string[];
    most_popular_course: string;
    course_duration: string;
    individual_course_fee: string;
    special_package: {
      details: string;
      fee: string;
    };
    short_courses: {
      name: string;
      fee: string;
    }[];
  };
  certificates: {
    provided: boolean;
    description: string;
  };
  faculty: {
    qualification: string;
    experience: string;
    support: string;
  };
  student_support: {
    team: boolean;
    description: string;
    contact_methods: string[];
  };
  admission: {
    requirements: string;
    entry_test: boolean;
    monthly_fee_policy: string;
  };
  infrastructure: {
    classroom: string;
    reception: boolean;
    admin_office: boolean;
    wifi: {
      available: boolean;
      included_in_lab_charges: boolean;
    };
    library: boolean;
    digital_learning_zone: boolean;
  };
  class_schedule: {
    sessions_per_day: {
      session_number: number;
      for: string;
      timing: string;
    }[];
  };
  facilities: {
    hostel: boolean;
    transport: boolean;
  };
  attendance_system: {
    method: string;
  };
  batch_details: {
    average_students_per_batch: number;
  };
  contact_information: {
    phone_whatsapp: string;
    social_media: string[];
    complaint_contact: string;
  };
  academy_address: string;
  online_portal: {
    available: boolean;
    future_plan: string;
  };
  official_website: {
    available: boolean;
    future_plan: string;
  };
  social_media_activity: {
    active: boolean;
    content_shared: string;
  };
  summary: string;
}


export enum AdminRole {
  SUPER_ADMIN = 'SUPER_ADMIN',
  EDITOR = 'EDITOR',
}

export interface AdminUser {
  id: string;
  username: string;
  // In a real app, this should be a secure hash, not a plaintext password.
  password: string; 
  role: AdminRole;
}