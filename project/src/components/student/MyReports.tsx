import { useState, useEffect } from 'react';
import { supabase, Report, Internship, Application } from '../../lib/supabase';
import { useAuth } from '../../contexts/AuthContext';
import { FileText, Save, Send } from 'lucide-react';

export function MyReports() {
  const { profile } = useAuth();
  const [reports, setReports] = useState<(Report & { internship: Internship })[]>([]);
  const [acceptedInternships, setAcceptedInternships] = useState<Internship[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedInternship, setSelectedInternship] = useState<string | null>(null);
  const [content, setContent] = useState('');
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    loadData();
  }, [profile?.id]);

  const loadData = async () => {
    if (!profile?.id) return;

    const [reportsResult, applicationsResult] = await Promise.all([
      supabase
        .from('reports')
        .select(`
          *,
          internship:internships(*)
        `)
        .eq('student_id', profile.id),
      supabase
        .from('applications')
        .select('internship:internships(*)')
        .eq('student_id', profile.id)
        .eq('status', 'accepted')
    ]);

    if (reportsResult.data && !reportsResult.error) {
      setReports(reportsResult.data as any);
    }

    if (applicationsResult.data && !applicationsResult.error) {
      const internships = applicationsResult.data
        .map(app => app.internship)
        .filter(Boolean) as Internship[];
      setAcceptedInternships(internships);
    }

    setLoading(false);
  };

  const saveReport = async (status: 'draft' | 'submitted') => {
    if (!profile?.id || !selectedInternship || !content.trim()) return;

    setSaving(true);
    try {
      const existingReport = reports.find(r => r.internship_id === selectedInternship);

      if (existingReport) {
        const { error } = await supabase
          .from('reports')
          .update({ content, status })
          .eq('id', existingReport.id);

        if (error) throw error;
      } else {
        const { error } = await supabase
          .from('reports')
          .insert({
            internship_id: selectedInternship,
            student_id: profile.id,
            content,
            status,
          });

        if (error) throw error;
      }

      if (status === 'submitted') {
        const internship = acceptedInternships.find(i => i.id === selectedInternship);
        if (internship) {
          await supabase.from('notifications').insert({
            user_id: internship.faculty_id,
            type: 'report_submitted',
            title: 'New Report Submitted',
            message: `${profile.full_name} has submitted their report for ${internship.title}`,
            related_id: selectedInternship,
          });
        }
      }

      alert(status === 'draft' ? 'Report saved as draft' : 'Report submitted successfully');
      setSelectedInternship(null);
      setContent('');
      loadData();
    } catch (err) {
      alert(err instanceof Error ? err.message : 'Failed to save report');
    } finally {
      setSaving(false);
    }
  };

  const loadReportForEdit = (report: Report) => {
    setSelectedInternship(report.internship_id);
    setContent(report.content);
  };

  if (loading) {
    return <div className="text-center py-12 text-gray-500">Loading reports...</div>;
  }

  return (
    <div className="space-y-6">
      {acceptedInternships.length > 0 && !selectedInternship && (
        <div className="border border-gray-200 rounded-lg p-6">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">Create New Report</h3>
          <div className="space-y-2">
            {acceptedInternships.map((internship) => {
              const existingReport = reports.find(r => r.internship_id === internship.id);
              return (
                <button
                  key={internship.id}
                  onClick={() => {
                    setSelectedInternship(internship.id);
                    if (existingReport) {
                      setContent(existingReport.content);
                    }
                  }}
                  className="w-full text-left p-4 border border-gray-200 rounded-lg hover:bg-gray-50 transition-colors"
                >
                  <div className="flex justify-between items-center">
                    <span className="font-medium text-gray-900">{internship.title}</span>
                    {existingReport && (
                      <span className="text-sm text-gray-500">
                        {existingReport.status === 'draft' ? 'Draft saved' : 'Submitted'}
                      </span>
                    )}
                  </div>
                </button>
              );
            })}
          </div>
        </div>
      )}

      {selectedInternship && (
        <div className="border border-gray-200 rounded-lg p-6">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">Write Report</h3>
          <textarea
            value={content}
            onChange={(e) => setContent(e.target.value)}
            placeholder="Write your internship report here..."
            className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            rows={12}
            required
          />
          <div className="flex space-x-2 mt-4">
            <button
              onClick={() => saveReport('draft')}
              disabled={saving || !content.trim()}
              className="flex items-center space-x-2 px-6 py-2 bg-gray-600 text-white rounded-lg hover:bg-gray-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
            >
              <Save className="w-4 h-4" />
              <span>Save Draft</span>
            </button>
            <button
              onClick={() => saveReport('submitted')}
              disabled={saving || !content.trim()}
              className="flex items-center space-x-2 px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
            >
              <Send className="w-4 h-4" />
              <span>Submit Report</span>
            </button>
            <button
              onClick={() => {
                setSelectedInternship(null);
                setContent('');
              }}
              className="px-6 py-2 bg-gray-200 text-gray-700 rounded-lg hover:bg-gray-300 transition-colors"
            >
              Cancel
            </button>
          </div>
        </div>
      )}

      {reports.length > 0 && (
        <div className="space-y-4">
          <h3 className="text-lg font-semibold text-gray-900">Your Reports</h3>
          {reports.map((report) => (
            <div key={report.id} className="border border-gray-200 rounded-lg p-6 hover:shadow-md transition-shadow">
              <div className="flex justify-between items-start mb-4">
                <div className="flex-1">
                  <h4 className="text-xl font-semibold text-gray-900 mb-2">{report.internship.title}</h4>
                  <p className="text-sm text-gray-600 mb-3">
                    Submitted: {new Date(report.submitted_at).toLocaleDateString()}
                  </p>
                  <div className="bg-gray-50 p-4 rounded-lg mb-4">
                    <p className="text-gray-700 whitespace-pre-wrap">{report.content}</p>
                  </div>
                  {report.faculty_feedback && (
                    <div className="bg-blue-50 p-4 rounded-lg mb-2">
                      <p className="text-sm font-medium text-blue-900 mb-2">Faculty Feedback:</p>
                      <p className="text-blue-800 whitespace-pre-wrap">{report.faculty_feedback}</p>
                    </div>
                  )}
                  {report.grade && (
                    <p className="text-sm font-medium text-gray-700">Grade: {report.grade}</p>
                  )}
                </div>
                <div className="flex flex-col items-end space-y-2">
                  <span className={`px-3 py-1 rounded-full text-xs font-medium ${
                    report.status === 'draft' ? 'bg-gray-100 text-gray-800' :
                    report.status === 'submitted' ? 'bg-blue-100 text-blue-800' :
                    'bg-green-100 text-green-800'
                  }`}>
                    {report.status.charAt(0).toUpperCase() + report.status.slice(1)}
                  </span>
                  {report.status === 'draft' && (
                    <button
                      onClick={() => loadReportForEdit(report)}
                      className="text-sm text-blue-600 hover:text-blue-700"
                    >
                      Edit
                    </button>
                  )}
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {reports.length === 0 && acceptedInternships.length === 0 && (
        <div className="text-center py-12">
          <FileText className="w-16 h-16 text-gray-300 mx-auto mb-4" />
          <p className="text-gray-500">No reports yet. Get accepted to an internship first!</p>
        </div>
      )}
    </div>
  );
}
