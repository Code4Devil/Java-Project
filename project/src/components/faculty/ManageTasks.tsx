import { useState, useEffect } from 'react';
import { supabase, Task, Internship, Profile, Application } from '../../lib/supabase';
import { useAuth } from '../../contexts/AuthContext';
import { CheckSquare, Plus, X } from 'lucide-react';

export function ManageTasks() {
  const { profile } = useAuth();
  const [tasks, setTasks] = useState<(Task & { internship: Internship; student: Profile })[]>([]);
  const [acceptedStudents, setAcceptedStudents] = useState<(Application & { internship: Internship; student: Profile })[]>([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [formData, setFormData] = useState({
    internship_id: '',
    student_id: '',
    title: '',
    description: '',
    due_date: '',
  });
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    loadData();
  }, [profile?.id]);

  const loadData = async () => {
    if (!profile?.id) return;

    const [tasksResult, studentsResult] = await Promise.all([
      supabase
        .from('tasks')
        .select(`
          *,
          internship:internships(*),
          student:profiles!tasks_student_id_fkey(*)
        `)
        .eq('assigned_by', profile.id)
        .order('created_at', { ascending: false }),
      supabase
        .from('applications')
        .select(`
          *,
          internship:internships!applications_internship_id_fkey(*),
          student:profiles!applications_student_id_fkey(*)
        `)
        .eq('status', 'accepted')
        .eq('internship.faculty_id', profile.id)
    ]);

    if (tasksResult.data && !tasksResult.error) {
      setTasks(tasksResult.data as any);
    }

    if (studentsResult.data && !studentsResult.error) {
      setAcceptedStudents(studentsResult.data.filter(app => app.internship) as any);
    }

    setLoading(false);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!profile?.id) return;

    setSaving(true);
    try {
      const { error } = await supabase
        .from('tasks')
        .insert({
          ...formData,
          assigned_by: profile.id,
          due_date: formData.due_date || null,
        });

      if (error) throw error;

      const student = acceptedStudents.find(s => s.student_id === formData.student_id);
      if (student) {
        await supabase.from('notifications').insert({
          user_id: formData.student_id,
          type: 'task_assigned',
          title: 'New Task Assigned',
          message: `You have been assigned a new task: ${formData.title}`,
          related_id: formData.internship_id,
        });
      }

      setShowForm(false);
      setFormData({ internship_id: '', student_id: '', title: '', description: '', due_date: '' });
      loadData();
    } catch (err) {
      alert(err instanceof Error ? err.message : 'Failed to create task');
    } finally {
      setSaving(false);
    }
  };

  const handleCancel = () => {
    setShowForm(false);
    setFormData({ internship_id: '', student_id: '', title: '', description: '', due_date: '' });
  };

  const getAvailableStudents = () => {
    if (!formData.internship_id) return [];
    return acceptedStudents.filter(app => app.internship_id === formData.internship_id);
  };

  const uniqueInternships = Array.from(
    new Map(acceptedStudents.map(app => [app.internship.id, app.internship])).values()
  );

  if (loading) {
    return <div className="text-center py-12 text-gray-500">Loading tasks...</div>;
  }

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h2 className="text-2xl font-bold text-gray-900">Manage Tasks</h2>
        {!showForm && acceptedStudents.length > 0 && (
          <button
            onClick={() => setShowForm(true)}
            className="flex items-center space-x-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
          >
            <Plus className="w-5 h-5" />
            <span>Assign Task</span>
          </button>
        )}
      </div>

      {showForm && (
        <div className="border border-gray-200 rounded-lg p-6 bg-gray-50">
          <div className="flex justify-between items-center mb-4">
            <h3 className="text-lg font-semibold text-gray-900">Assign New Task</h3>
            <button onClick={handleCancel} className="text-gray-400 hover:text-gray-600">
              <X className="w-5 h-5" />
            </button>
          </div>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Internship
              </label>
              <select
                value={formData.internship_id}
                onChange={(e) => setFormData({ ...formData, internship_id: e.target.value, student_id: '' })}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                required
              >
                <option value="">Select internship</option>
                {uniqueInternships.map((internship) => (
                  <option key={internship.id} value={internship.id}>
                    {internship.title}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Student
              </label>
              <select
                value={formData.student_id}
                onChange={(e) => setFormData({ ...formData, student_id: e.target.value })}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                required
                disabled={!formData.internship_id}
              >
                <option value="">Select student</option>
                {getAvailableStudents().map((app) => (
                  <option key={app.student_id} value={app.student_id}>
                    {app.student.full_name}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Task Title
              </label>
              <input
                type="text"
                value={formData.title}
                onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                required
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Description
              </label>
              <textarea
                value={formData.description}
                onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                rows={4}
                required
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Due Date (Optional)
              </label>
              <input
                type="date"
                value={formData.due_date}
                onChange={(e) => setFormData({ ...formData, due_date: e.target.value })}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              />
            </div>

            <div className="flex space-x-2">
              <button
                type="submit"
                disabled={saving}
                className="px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {saving ? 'Assigning...' : 'Assign Task'}
              </button>
              <button
                type="button"
                onClick={handleCancel}
                className="px-6 py-2 bg-gray-200 text-gray-700 rounded-lg hover:bg-gray-300 transition-colors"
              >
                Cancel
              </button>
            </div>
          </form>
        </div>
      )}

      {acceptedStudents.length === 0 ? (
        <div className="text-center py-12">
          <CheckSquare className="w-16 h-16 text-gray-300 mx-auto mb-4" />
          <p className="text-gray-500">No accepted students yet. Accept applications first!</p>
        </div>
      ) : tasks.length === 0 && !showForm ? (
        <div className="text-center py-12">
          <CheckSquare className="w-16 h-16 text-gray-300 mx-auto mb-4" />
          <p className="text-gray-500 mb-4">You haven't assigned any tasks yet</p>
          <button
            onClick={() => setShowForm(true)}
            className="px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
          >
            Assign Your First Task
          </button>
        </div>
      ) : (
        <div className="space-y-4">
          {tasks.map((task) => (
            <div key={task.id} className="border border-gray-200 rounded-lg p-6 hover:shadow-md transition-shadow">
              <div className="flex justify-between items-start">
                <div className="flex-1">
                  <div className="flex items-center space-x-3 mb-2">
                    <h3 className="text-xl font-semibold text-gray-900">{task.title}</h3>
                    <span className={`px-3 py-1 rounded-full text-xs font-medium ${
                      task.status === 'pending' ? 'bg-gray-100 text-gray-800' :
                      task.status === 'in_progress' ? 'bg-blue-100 text-blue-800' :
                      'bg-green-100 text-green-800'
                    }`}>
                      {task.status === 'in_progress' ? 'In Progress' :
                       task.status.charAt(0).toUpperCase() + task.status.slice(1)}
                    </span>
                  </div>
                  <p className="text-sm text-gray-600 mb-2">
                    Student: <span className="font-medium">{task.student.full_name}</span>
                  </p>
                  <p className="text-sm text-gray-600 mb-2">
                    Internship: <span className="font-medium">{task.internship.title}</span>
                  </p>
                  <p className="text-gray-700 mb-3 whitespace-pre-wrap">{task.description}</p>
                  <div className="flex items-center space-x-4 text-sm text-gray-600">
                    {task.due_date && (
                      <span>Due: {new Date(task.due_date).toLocaleDateString()}</span>
                    )}
                    <span>Assigned: {new Date(task.created_at).toLocaleDateString()}</span>
                    {task.completed_at && (
                      <span>Completed: {new Date(task.completed_at).toLocaleDateString()}</span>
                    )}
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
