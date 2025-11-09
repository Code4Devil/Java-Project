import { createClient } from '@supabase/supabase-js';

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL;
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY;

export const supabase = createClient(supabaseUrl, supabaseAnonKey);

export type Profile = {
  id: string;
  email: string;
  full_name: string;
  role: 'student' | 'faculty';
  created_at: string;
};

export type Internship = {
  id: string;
  title: string;
  description: string;
  faculty_id: string;
  status: 'open' | 'closed';
  max_students: number;
  created_at: string;
};

export type Application = {
  id: string;
  internship_id: string;
  student_id: string;
  status: 'pending' | 'accepted' | 'rejected';
  cover_letter: string;
  applied_at: string;
  reviewed_at: string | null;
};

export type Task = {
  id: string;
  internship_id: string;
  student_id: string;
  title: string;
  description: string;
  status: 'pending' | 'in_progress' | 'completed';
  due_date: string | null;
  assigned_by: string;
  created_at: string;
  completed_at: string | null;
};

export type Report = {
  id: string;
  internship_id: string;
  student_id: string;
  content: string;
  submitted_at: string;
  status: 'draft' | 'submitted' | 'reviewed';
  faculty_feedback: string | null;
  grade: string | null;
};

export type Notification = {
  id: string;
  user_id: string;
  type: string;
  title: string;
  message: string;
  read: boolean;
  created_at: string;
  related_id: string | null;
};
