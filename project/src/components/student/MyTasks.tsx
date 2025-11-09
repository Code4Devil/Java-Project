import { useState, useEffect } from 'react';
import { supabase, Task, Internship } from '../../lib/supabase';
import { useAuth } from '../../contexts/AuthContext';
import { CheckSquare, Clock, PlayCircle, CheckCircle2 } from 'lucide-react';

export function MyTasks() {
  const { profile } = useAuth();
  const [tasks, setTasks] = useState<(Task & { internship: Internship })[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadTasks();
  }, [profile?.id]);

  const loadTasks = async () => {
    if (!profile?.id) return;

    const { data, error } = await supabase
      .from('tasks')
      .select(`
        *,
        internship:internships(*)
      `)
      .eq('student_id', profile.id)
      .order('created_at', { ascending: false });

    if (data && !error) {
      setTasks(data as any);
    }
    setLoading(false);
  };

  const updateTaskStatus = async (taskId: string, status: 'in_progress' | 'completed') => {
    const { error } = await supabase
      .from('tasks')
      .update({
        status,
        completed_at: status === 'completed' ? new Date().toISOString() : null
      })
      .eq('id', taskId);

    if (!error) {
      loadTasks();

      if (status === 'completed') {
        const task = tasks.find(t => t.id === taskId);
        if (task) {
          await supabase.from('notifications').insert({
            user_id: task.assigned_by,
            type: 'task_completed',
            title: 'Task Completed',
            message: `${profile?.full_name} has completed the task: ${task.title}`,
            related_id: taskId,
          });
        }
      }
    }
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'pending':
        return <Clock className="w-5 h-5 text-gray-500" />;
      case 'in_progress':
        return <PlayCircle className="w-5 h-5 text-blue-500" />;
      case 'completed':
        return <CheckCircle2 className="w-5 h-5 text-green-500" />;
      default:
        return null;
    }
  };

  const getStatusBadge = (status: string) => {
    const styles = {
      pending: 'bg-gray-100 text-gray-800',
      in_progress: 'bg-blue-100 text-blue-800',
      completed: 'bg-green-100 text-green-800',
    };

    const labels = {
      pending: 'Pending',
      in_progress: 'In Progress',
      completed: 'Completed',
    };

    return (
      <span className={`px-3 py-1 rounded-full text-xs font-medium ${styles[status as keyof typeof styles]}`}>
        {labels[status as keyof typeof labels]}
      </span>
    );
  };

  if (loading) {
    return <div className="text-center py-12 text-gray-500">Loading tasks...</div>;
  }

  if (tasks.length === 0) {
    return (
      <div className="text-center py-12">
        <CheckSquare className="w-16 h-16 text-gray-300 mx-auto mb-4" />
        <p className="text-gray-500">No tasks assigned yet</p>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      {tasks.map((task) => (
        <div key={task.id} className="border border-gray-200 rounded-lg p-6 hover:shadow-md transition-shadow">
          <div className="flex justify-between items-start mb-4">
            <div className="flex-1">
              <div className="flex items-center space-x-3 mb-2">
                {getStatusIcon(task.status)}
                <h3 className="text-xl font-semibold text-gray-900">{task.title}</h3>
              </div>
              <p className="text-sm text-gray-600 mb-3">
                Internship: {task.internship.title}
              </p>
              <p className="text-gray-700 mb-4 whitespace-pre-wrap">{task.description}</p>
              {task.due_date && (
                <p className="text-sm text-gray-600">
                  Due: {new Date(task.due_date).toLocaleDateString()}
                </p>
              )}
            </div>
            <div>
              {getStatusBadge(task.status)}
            </div>
          </div>

          <div className="flex space-x-2 mt-4">
            {task.status === 'pending' && (
              <button
                onClick={() => updateTaskStatus(task.id, 'in_progress')}
                className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors text-sm"
              >
                Start Task
              </button>
            )}
            {task.status === 'in_progress' && (
              <button
                onClick={() => updateTaskStatus(task.id, 'completed')}
                className="px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors text-sm"
              >
                Mark as Completed
              </button>
            )}
            {task.status === 'completed' && task.completed_at && (
              <p className="text-sm text-gray-500">
                Completed on {new Date(task.completed_at).toLocaleDateString()}
              </p>
            )}
          </div>
        </div>
      ))}
    </div>
  );
}
