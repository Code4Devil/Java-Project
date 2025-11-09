/*
  # Internship Management System Database Schema

  ## Overview
  This migration creates a complete internship management system with support for:
  - Student and faculty user profiles
  - Internship postings and applications
  - Task assignment and tracking
  - Notifications for important events
  - Internship reports

  ## New Tables

  ### 1. `profiles`
  User profiles extending Supabase auth.users
  - `id` (uuid, primary key) - Links to auth.users.id
  - `email` (text) - User email
  - `full_name` (text) - User's full name
  - `role` (text) - Either 'student' or 'faculty'
  - `created_at` (timestamptz) - Profile creation timestamp

  ### 2. `internships`
  Internship postings created by faculty
  - `id` (uuid, primary key) - Unique internship identifier
  - `title` (text) - Internship title
  - `description` (text) - Detailed description
  - `faculty_id` (uuid) - Faculty member who created the posting
  - `status` (text) - 'open', 'closed'
  - `max_students` (integer) - Maximum number of students
  - `created_at` (timestamptz) - Creation timestamp

  ### 3. `applications`
  Student applications to internships
  - `id` (uuid, primary key) - Unique application identifier
  - `internship_id` (uuid) - Reference to internship
  - `student_id` (uuid) - Reference to student profile
  - `status` (text) - 'pending', 'accepted', 'rejected'
  - `cover_letter` (text) - Student's cover letter
  - `applied_at` (timestamptz) - Application timestamp
  - `reviewed_at` (timestamptz) - Review timestamp

  ### 4. `tasks`
  Tasks assigned by faculty to students
  - `id` (uuid, primary key) - Unique task identifier
  - `internship_id` (uuid) - Reference to internship
  - `student_id` (uuid) - Assigned student
  - `title` (text) - Task title
  - `description` (text) - Task details
  - `status` (text) - 'pending', 'in_progress', 'completed'
  - `due_date` (timestamptz) - Task deadline
  - `assigned_by` (uuid) - Faculty who assigned the task
  - `created_at` (timestamptz) - Creation timestamp
  - `completed_at` (timestamptz) - Completion timestamp

  ### 5. `reports`
  Internship completion reports
  - `id` (uuid, primary key) - Unique report identifier
  - `internship_id` (uuid) - Reference to internship
  - `student_id` (uuid) - Student who submitted report
  - `content` (text) - Report content
  - `submitted_at` (timestamptz) - Submission timestamp
  - `status` (text) - 'draft', 'submitted', 'reviewed'
  - `faculty_feedback` (text) - Faculty feedback on report
  - `grade` (text) - Grade/evaluation

  ### 6. `notifications`
  System notifications for users
  - `id` (uuid, primary key) - Unique notification identifier
  - `user_id` (uuid) - Recipient user
  - `type` (text) - Notification type (e.g., 'application_accepted', 'task_assigned')
  - `title` (text) - Notification title
  - `message` (text) - Notification content
  - `read` (boolean) - Read status
  - `created_at` (timestamptz) - Creation timestamp
  - `related_id` (uuid) - Related entity ID (internship, task, etc.)

  ## Security
  - RLS enabled on all tables
  - Students can view their own data and apply to internships
  - Faculty can manage their internships and assigned students
  - Users can only view their own notifications
  - Proper authentication checks on all policies
*/

-- Create profiles table
CREATE TABLE IF NOT EXISTS profiles (
  id uuid PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  email text NOT NULL,
  full_name text NOT NULL,
  role text NOT NULL CHECK (role IN ('student', 'faculty')),
  created_at timestamptz DEFAULT now()
);

ALTER TABLE profiles ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view all profiles"
  ON profiles FOR SELECT
  TO authenticated
  USING (true);

CREATE POLICY "Users can update own profile"
  ON profiles FOR UPDATE
  TO authenticated
  USING (auth.uid() = id)
  WITH CHECK (auth.uid() = id);

CREATE POLICY "Users can insert own profile"
  ON profiles FOR INSERT
  TO authenticated
  WITH CHECK (auth.uid() = id);

-- Create internships table
CREATE TABLE IF NOT EXISTS internships (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  title text NOT NULL,
  description text NOT NULL,
  faculty_id uuid NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  status text NOT NULL DEFAULT 'open' CHECK (status IN ('open', 'closed')),
  max_students integer NOT NULL DEFAULT 5,
  created_at timestamptz DEFAULT now()
);

ALTER TABLE internships ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Anyone can view open internships"
  ON internships FOR SELECT
  TO authenticated
  USING (true);

CREATE POLICY "Faculty can create internships"
  ON internships FOR INSERT
  TO authenticated
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM profiles
      WHERE profiles.id = auth.uid()
      AND profiles.role = 'faculty'
    )
  );

CREATE POLICY "Faculty can update their internships"
  ON internships FOR UPDATE
  TO authenticated
  USING (faculty_id = auth.uid())
  WITH CHECK (faculty_id = auth.uid());

CREATE POLICY "Faculty can delete their internships"
  ON internships FOR DELETE
  TO authenticated
  USING (faculty_id = auth.uid());

-- Create applications table
CREATE TABLE IF NOT EXISTS applications (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  internship_id uuid NOT NULL REFERENCES internships(id) ON DELETE CASCADE,
  student_id uuid NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  status text NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'accepted', 'rejected')),
  cover_letter text NOT NULL,
  applied_at timestamptz DEFAULT now(),
  reviewed_at timestamptz,
  UNIQUE(internship_id, student_id)
);

ALTER TABLE applications ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Students can view their own applications"
  ON applications FOR SELECT
  TO authenticated
  USING (student_id = auth.uid());

CREATE POLICY "Faculty can view applications to their internships"
  ON applications FOR SELECT
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM internships
      WHERE internships.id = applications.internship_id
      AND internships.faculty_id = auth.uid()
    )
  );

CREATE POLICY "Students can create applications"
  ON applications FOR INSERT
  TO authenticated
  WITH CHECK (
    student_id = auth.uid()
    AND EXISTS (
      SELECT 1 FROM profiles
      WHERE profiles.id = auth.uid()
      AND profiles.role = 'student'
    )
  );

CREATE POLICY "Faculty can update applications to their internships"
  ON applications FOR UPDATE
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM internships
      WHERE internships.id = applications.internship_id
      AND internships.faculty_id = auth.uid()
    )
  )
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM internships
      WHERE internships.id = applications.internship_id
      AND internships.faculty_id = auth.uid()
    )
  );

-- Create tasks table
CREATE TABLE IF NOT EXISTS tasks (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  internship_id uuid NOT NULL REFERENCES internships(id) ON DELETE CASCADE,
  student_id uuid NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  title text NOT NULL,
  description text NOT NULL,
  status text NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'in_progress', 'completed')),
  due_date timestamptz,
  assigned_by uuid NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  created_at timestamptz DEFAULT now(),
  completed_at timestamptz
);

ALTER TABLE tasks ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Students can view their assigned tasks"
  ON tasks FOR SELECT
  TO authenticated
  USING (student_id = auth.uid());

CREATE POLICY "Faculty can view tasks for their internships"
  ON tasks FOR SELECT
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM internships
      WHERE internships.id = tasks.internship_id
      AND internships.faculty_id = auth.uid()
    )
  );

CREATE POLICY "Faculty can create tasks for their internships"
  ON tasks FOR INSERT
  TO authenticated
  WITH CHECK (
    assigned_by = auth.uid()
    AND EXISTS (
      SELECT 1 FROM internships
      WHERE internships.id = tasks.internship_id
      AND internships.faculty_id = auth.uid()
    )
  );

CREATE POLICY "Faculty can update tasks for their internships"
  ON tasks FOR UPDATE
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM internships
      WHERE internships.id = tasks.internship_id
      AND internships.faculty_id = auth.uid()
    )
  )
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM internships
      WHERE internships.id = tasks.internship_id
      AND internships.faculty_id = auth.uid()
    )
  );

CREATE POLICY "Students can update their task status"
  ON tasks FOR UPDATE
  TO authenticated
  USING (student_id = auth.uid())
  WITH CHECK (student_id = auth.uid());

-- Create reports table
CREATE TABLE IF NOT EXISTS reports (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  internship_id uuid NOT NULL REFERENCES internships(id) ON DELETE CASCADE,
  student_id uuid NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  content text NOT NULL,
  submitted_at timestamptz DEFAULT now(),
  status text NOT NULL DEFAULT 'draft' CHECK (status IN ('draft', 'submitted', 'reviewed')),
  faculty_feedback text,
  grade text,
  UNIQUE(internship_id, student_id)
);

ALTER TABLE reports ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Students can view their own reports"
  ON reports FOR SELECT
  TO authenticated
  USING (student_id = auth.uid());

CREATE POLICY "Faculty can view reports for their internships"
  ON reports FOR SELECT
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM internships
      WHERE internships.id = reports.internship_id
      AND internships.faculty_id = auth.uid()
    )
  );

CREATE POLICY "Students can create their reports"
  ON reports FOR INSERT
  TO authenticated
  WITH CHECK (
    student_id = auth.uid()
    AND EXISTS (
      SELECT 1 FROM profiles
      WHERE profiles.id = auth.uid()
      AND profiles.role = 'student'
    )
  );

CREATE POLICY "Students can update their draft reports"
  ON reports FOR UPDATE
  TO authenticated
  USING (student_id = auth.uid() AND status = 'draft')
  WITH CHECK (student_id = auth.uid());

CREATE POLICY "Faculty can update reports for their internships"
  ON reports FOR UPDATE
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM internships
      WHERE internships.id = reports.internship_id
      AND internships.faculty_id = auth.uid()
    )
  )
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM internships
      WHERE internships.id = reports.internship_id
      AND internships.faculty_id = auth.uid()
    )
  );

-- Create notifications table
CREATE TABLE IF NOT EXISTS notifications (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  type text NOT NULL,
  title text NOT NULL,
  message text NOT NULL,
  read boolean DEFAULT false,
  created_at timestamptz DEFAULT now(),
  related_id uuid
);

ALTER TABLE notifications ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view their notifications"
  ON notifications FOR SELECT
  TO authenticated
  USING (user_id = auth.uid());

CREATE POLICY "Users can update their notifications"
  ON notifications FOR UPDATE
  TO authenticated
  USING (user_id = auth.uid())
  WITH CHECK (user_id = auth.uid());

CREATE POLICY "System can create notifications"
  ON notifications FOR INSERT
  TO authenticated
  WITH CHECK (true);

-- Create indexes for better performance
CREATE INDEX IF NOT EXISTS idx_internships_faculty ON internships(faculty_id);
CREATE INDEX IF NOT EXISTS idx_internships_status ON internships(status);
CREATE INDEX IF NOT EXISTS idx_applications_student ON applications(student_id);
CREATE INDEX IF NOT EXISTS idx_applications_internship ON applications(internship_id);
CREATE INDEX IF NOT EXISTS idx_applications_status ON applications(status);
CREATE INDEX IF NOT EXISTS idx_tasks_student ON tasks(student_id);
CREATE INDEX IF NOT EXISTS idx_tasks_internship ON tasks(internship_id);
CREATE INDEX IF NOT EXISTS idx_tasks_status ON tasks(status);
CREATE INDEX IF NOT EXISTS idx_reports_student ON reports(student_id);
CREATE INDEX IF NOT EXISTS idx_reports_internship ON reports(internship_id);
CREATE INDEX IF NOT EXISTS idx_notifications_user ON notifications(user_id);
CREATE INDEX IF NOT EXISTS idx_notifications_read ON notifications(read);