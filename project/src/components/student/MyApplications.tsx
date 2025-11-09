import { useState, useEffect } from 'react';
import { supabase, Application, Internship } from '../../lib/supabase';
import { useAuth } from '../../contexts/AuthContext';
import { FileText, Clock, CheckCircle, XCircle } from 'lucide-react';

export function MyApplications() {
  const { profile } = useAuth();
  const [applications, setApplications] = useState<(Application & { internship: Internship })[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadApplications();
  }, [profile?.id]);

  const loadApplications = async () => {
    if (!profile?.id) return;

    const { data, error } = await supabase
      .from('applications')
      .select(`
        *,
        internship:internships(*)
      `)
      .eq('student_id', profile.id)
      .order('applied_at', { ascending: false });

    if (data && !error) {
      setApplications(data as any);
    }
    setLoading(false);
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'pending':
        return <Clock className="w-5 h-5 text-yellow-500" />;
      case 'accepted':
        return <CheckCircle className="w-5 h-5 text-green-500" />;
      case 'rejected':
        return <XCircle className="w-5 h-5 text-red-500" />;
      default:
        return null;
    }
  };

  const getStatusBadge = (status: string) => {
    const styles = {
      pending: 'bg-yellow-100 text-yellow-800',
      accepted: 'bg-green-100 text-green-800',
      rejected: 'bg-red-100 text-red-800',
    };

    return (
      <span className={`px-3 py-1 rounded-full text-xs font-medium ${styles[status as keyof typeof styles]}`}>
        {status.charAt(0).toUpperCase() + status.slice(1)}
      </span>
    );
  };

  if (loading) {
    return <div className="text-center py-12 text-gray-500">Loading applications...</div>;
  }

  if (applications.length === 0) {
    return (
      <div className="text-center py-12">
        <FileText className="w-16 h-16 text-gray-300 mx-auto mb-4" />
        <p className="text-gray-500">You haven't applied to any internships yet</p>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      {applications.map((application) => (
        <div key={application.id} className="border border-gray-200 rounded-lg p-6 hover:shadow-md transition-shadow">
          <div className="flex justify-between items-start mb-4">
            <div className="flex-1">
              <div className="flex items-center space-x-3 mb-2">
                {getStatusIcon(application.status)}
                <h3 className="text-xl font-semibold text-gray-900">{application.internship.title}</h3>
              </div>
              <p className="text-sm text-gray-600 mb-3">
                Applied on {new Date(application.applied_at).toLocaleDateString()}
              </p>
              <p className="text-gray-700 mb-4">{application.internship.description}</p>
              <div className="bg-gray-50 p-4 rounded-lg">
                <p className="text-sm font-medium text-gray-700 mb-2">Your Cover Letter:</p>
                <p className="text-gray-600 whitespace-pre-wrap">{application.cover_letter}</p>
              </div>
            </div>
            <div>
              {getStatusBadge(application.status)}
            </div>
          </div>
          {application.reviewed_at && (
            <p className="text-sm text-gray-500">
              Reviewed on {new Date(application.reviewed_at).toLocaleDateString()}
            </p>
          )}
        </div>
      ))}
    </div>
  );
}
