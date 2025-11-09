import { useState, useEffect } from 'react';
import { supabase, Application, Internship, Profile } from '../../lib/supabase';
import { useAuth } from '../../contexts/AuthContext';
import { Users, Check, X } from 'lucide-react';

export function ManageApplications() {
  const { profile } = useAuth();
  const [applications, setApplications] = useState<(Application & { internship: Internship; student: Profile })[]>([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState<'all' | 'pending' | 'accepted' | 'rejected'>('pending');

  useEffect(() => {
    loadApplications();
  }, [profile?.id, filter]);

  const loadApplications = async () => {
    if (!profile?.id) return;

    let query = supabase
      .from('applications')
      .select(`
        *,
        internship:internships(*),
        student:profiles!applications_student_id_fkey(*)
      `)
      .eq('internship.faculty_id', profile.id)
      .order('applied_at', { ascending: false });

    if (filter !== 'all') {
      query = query.eq('status', filter);
    }

    const { data, error } = await query;

    if (data && !error) {
      setApplications(data.filter(app => app.internship) as any);
    }
    setLoading(false);
  };

  const updateApplicationStatus = async (applicationId: string, status: 'accepted' | 'rejected') => {
    const { error } = await supabase
      .from('applications')
      .update({
        status,
        reviewed_at: new Date().toISOString(),
      })
      .eq('id', applicationId);

    if (!error) {
      const application = applications.find(app => app.id === applicationId);
      if (application) {
        await supabase.from('notifications').insert({
          user_id: application.student_id,
          type: `application_${status}`,
          title: `Application ${status === 'accepted' ? 'Accepted' : 'Rejected'}`,
          message: `Your application to ${application.internship.title} has been ${status}`,
          related_id: application.internship_id,
        });
      }
      loadApplications();
    }
  };

  if (loading) {
    return <div className="text-center py-12 text-gray-500">Loading applications...</div>;
  }

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h2 className="text-2xl font-bold text-gray-900">Applications</h2>
        <div className="flex space-x-2">
          {(['all', 'pending', 'accepted', 'rejected'] as const).map((status) => (
            <button
              key={status}
              onClick={() => setFilter(status)}
              className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
                filter === status
                  ? 'bg-blue-600 text-white'
                  : 'bg-gray-200 text-gray-700 hover:bg-gray-300'
              }`}
            >
              {status.charAt(0).toUpperCase() + status.slice(1)}
            </button>
          ))}
        </div>
      </div>

      {applications.length === 0 ? (
        <div className="text-center py-12">
          <Users className="w-16 h-16 text-gray-300 mx-auto mb-4" />
          <p className="text-gray-500">
            {filter === 'all' ? 'No applications yet' : `No ${filter} applications`}
          </p>
        </div>
      ) : (
        <div className="space-y-4">
          {applications.map((application) => (
            <div key={application.id} className="border border-gray-200 rounded-lg p-6 hover:shadow-md transition-shadow">
              <div className="flex justify-between items-start mb-4">
                <div className="flex-1">
                  <div className="flex items-center space-x-3 mb-2">
                    <h3 className="text-xl font-semibold text-gray-900">{application.student.full_name}</h3>
                    <span className={`px-3 py-1 rounded-full text-xs font-medium ${
                      application.status === 'pending' ? 'bg-yellow-100 text-yellow-800' :
                      application.status === 'accepted' ? 'bg-green-100 text-green-800' :
                      'bg-red-100 text-red-800'
                    }`}>
                      {application.status.charAt(0).toUpperCase() + application.status.slice(1)}
                    </span>
                  </div>
                  <p className="text-sm text-gray-600 mb-3">
                    Applied to: <span className="font-medium">{application.internship.title}</span>
                  </p>
                  <p className="text-sm text-gray-600 mb-3">
                    Email: {application.student.email}
                  </p>
                  <p className="text-sm text-gray-600 mb-3">
                    Applied on: {new Date(application.applied_at).toLocaleDateString()}
                  </p>
                  <div className="bg-gray-50 p-4 rounded-lg">
                    <p className="text-sm font-medium text-gray-700 mb-2">Cover Letter:</p>
                    <p className="text-gray-700 whitespace-pre-wrap">{application.cover_letter}</p>
                  </div>
                </div>
              </div>

              {application.status === 'pending' && (
                <div className="flex space-x-2 mt-4">
                  <button
                    onClick={() => updateApplicationStatus(application.id, 'accepted')}
                    className="flex items-center space-x-2 px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors"
                  >
                    <Check className="w-4 h-4" />
                    <span>Accept</span>
                  </button>
                  <button
                    onClick={() => updateApplicationStatus(application.id, 'rejected')}
                    className="flex items-center space-x-2 px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 transition-colors"
                  >
                    <X className="w-4 h-4" />
                    <span>Reject</span>
                  </button>
                </div>
              )}

              {application.reviewed_at && (
                <p className="text-sm text-gray-500 mt-4">
                  Reviewed on {new Date(application.reviewed_at).toLocaleDateString()}
                </p>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
