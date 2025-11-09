import { useState, useEffect } from 'react';
import { supabase, Report, Internship, Profile } from '../../lib/supabase';
import { useAuth } from '../../contexts/AuthContext';
import { FileText, Edit2, Save, X } from 'lucide-react';

export function ReviewReports() {
  const { profile } = useAuth();
  const [reports, setReports] = useState<(Report & { internship: Internship; student: Profile })[]>([]);
  const [loading, setLoading] = useState(true);
  const [reviewingId, setReviewingId] = useState<string | null>(null);
  const [feedback, setFeedback] = useState('');
  const [grade, setGrade] = useState('');
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    loadReports();
  }, [profile?.id]);

  const loadReports = async () => {
    if (!profile?.id) return;

    const { data, error } = await supabase
      .from('reports')
      .select(`
        *,
        internship:internships(*),
        student:profiles!reports_student_id_fkey(*)
      `)
      .eq('internship.faculty_id', profile.id)
      .in('status', ['submitted', 'reviewed'])
      .order('submitted_at', { ascending: false });

    if (data && !error) {
      setReports(data.filter(r => r.internship) as any);
    }
    setLoading(false);
  };

  const handleReview = (report: Report) => {
    setReviewingId(report.id);
    setFeedback(report.faculty_feedback || '');
    setGrade(report.grade || '');
  };

  const handleSaveReview = async (reportId: string) => {
    setSaving(true);
    try {
      const { error } = await supabase
        .from('reports')
        .update({
          faculty_feedback: feedback,
          grade: grade,
          status: 'reviewed',
        })
        .eq('id', reportId);

      if (error) throw error;

      const report = reports.find(r => r.id === reportId);
      if (report) {
        await supabase.from('notifications').insert({
          user_id: report.student_id,
          type: 'report_reviewed',
          title: 'Report Reviewed',
          message: `Your report for ${report.internship.title} has been reviewed`,
          related_id: report.internship_id,
        });
      }

      setReviewingId(null);
      setFeedback('');
      setGrade('');
      loadReports();
    } catch (err) {
      alert(err instanceof Error ? err.message : 'Failed to save review');
    } finally {
      setSaving(false);
    }
  };

  const handleCancel = () => {
    setReviewingId(null);
    setFeedback('');
    setGrade('');
  };

  if (loading) {
    return <div className="text-center py-12 text-gray-500">Loading reports...</div>;
  }

  if (reports.length === 0) {
    return (
      <div className="text-center py-12">
        <FileText className="w-16 h-16 text-gray-300 mx-auto mb-4" />
        <p className="text-gray-500">No reports to review yet</p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <h2 className="text-2xl font-bold text-gray-900">Review Reports</h2>

      <div className="space-y-4">
        {reports.map((report) => (
          <div key={report.id} className="border border-gray-200 rounded-lg p-6 hover:shadow-md transition-shadow">
            <div className="flex justify-between items-start mb-4">
              <div className="flex-1">
                <div className="flex items-center space-x-3 mb-2">
                  <h3 className="text-xl font-semibold text-gray-900">{report.internship.title}</h3>
                  <span className={`px-3 py-1 rounded-full text-xs font-medium ${
                    report.status === 'submitted' ? 'bg-blue-100 text-blue-800' : 'bg-green-100 text-green-800'
                  }`}>
                    {report.status.charAt(0).toUpperCase() + report.status.slice(1)}
                  </span>
                </div>
                <p className="text-sm text-gray-600 mb-2">
                  Student: <span className="font-medium">{report.student.full_name}</span>
                </p>
                <p className="text-sm text-gray-600 mb-4">
                  Submitted: {new Date(report.submitted_at).toLocaleDateString()}
                </p>

                <div className="bg-gray-50 p-4 rounded-lg mb-4">
                  <p className="text-sm font-medium text-gray-700 mb-2">Report Content:</p>
                  <p className="text-gray-700 whitespace-pre-wrap">{report.content}</p>
                </div>

                {reviewingId === report.id ? (
                  <div className="space-y-4">
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        Feedback
                      </label>
                      <textarea
                        value={feedback}
                        onChange={(e) => setFeedback(e.target.value)}
                        placeholder="Provide feedback to the student..."
                        className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                        rows={4}
                        required
                      />
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        Grade
                      </label>
                      <input
                        type="text"
                        value={grade}
                        onChange={(e) => setGrade(e.target.value)}
                        placeholder="e.g., A+, 95/100, Excellent"
                        className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                        required
                      />
                    </div>

                    <div className="flex space-x-2">
                      <button
                        onClick={() => handleSaveReview(report.id)}
                        disabled={saving || !feedback.trim() || !grade.trim()}
                        className="flex items-center space-x-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                      >
                        <Save className="w-4 h-4" />
                        <span>{saving ? 'Saving...' : 'Save Review'}</span>
                      </button>
                      <button
                        onClick={handleCancel}
                        className="flex items-center space-x-2 px-4 py-2 bg-gray-200 text-gray-700 rounded-lg hover:bg-gray-300 transition-colors"
                      >
                        <X className="w-4 h-4" />
                        <span>Cancel</span>
                      </button>
                    </div>
                  </div>
                ) : (
                  <>
                    {report.faculty_feedback && (
                      <div className="bg-blue-50 p-4 rounded-lg mb-2">
                        <p className="text-sm font-medium text-blue-900 mb-2">Your Feedback:</p>
                        <p className="text-blue-800 whitespace-pre-wrap">{report.faculty_feedback}</p>
                      </div>
                    )}
                    {report.grade && (
                      <p className="text-sm font-medium text-gray-700 mb-4">Grade: {report.grade}</p>
                    )}
                    <button
                      onClick={() => handleReview(report)}
                      className="flex items-center space-x-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
                    >
                      <Edit2 className="w-4 h-4" />
                      <span>{report.status === 'reviewed' ? 'Edit Review' : 'Review Report'}</span>
                    </button>
                  </>
                )}
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
