import { useState, useEffect } from 'react';
import { supabase, Internship, Profile } from '../../lib/supabase';
import { useAuth } from '../../contexts/AuthContext';
import { Briefcase, Calendar, User } from 'lucide-react';

export function InternshipList() {
  const { profile } = useAuth();
  const [internships, setInternships] = useState<(Internship & { faculty: Profile })[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedInternship, setSelectedInternship] = useState<string | null>(null);
  const [coverLetter, setCoverLetter] = useState('');
  const [applying, setApplying] = useState(false);

  useEffect(() => {
    loadInternships();
  }, []);

  const loadInternships = async () => {
    const { data, error } = await supabase
      .from('internships')
      .select(`
        *,
        faculty:profiles!internships_faculty_id_fkey(*)
      `)
      .eq('status', 'open')
      .order('created_at', { ascending: false });

    if (data && !error) {
      setInternships(data as any);
    }
    setLoading(false);
  };

  const handleApply = async (internshipId: string) => {
    if (!profile?.id || !coverLetter.trim()) return;

    setApplying(true);
    try {
      const { error } = await supabase
        .from('applications')
        .insert({
          internship_id: internshipId,
          student_id: profile.id,
          cover_letter: coverLetter,
        });

      if (error) throw error;

      const internship = internships.find(i => i.id === internshipId);
      await supabase.from('notifications').insert({
        user_id: internship!.faculty_id,
        type: 'new_application',
        title: 'New Application Received',
        message: `${profile.full_name} has applied to ${internship!.title}`,
        related_id: internshipId,
      });

      alert('Application submitted successfully!');
      setSelectedInternship(null);
      setCoverLetter('');
    } catch (err) {
      alert(err instanceof Error ? err.message : 'Failed to submit application');
    } finally {
      setApplying(false);
    }
  };

  if (loading) {
    return <div className="text-center py-12 text-gray-500">Loading internships...</div>;
  }

  if (internships.length === 0) {
    return (
      <div className="text-center py-12">
        <Briefcase className="w-16 h-16 text-gray-300 mx-auto mb-4" />
        <p className="text-gray-500">No internships available at the moment</p>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      {internships.map((internship) => (
        <div key={internship.id} className="border border-gray-200 rounded-lg p-6 hover:shadow-md transition-shadow">
          <div className="flex justify-between items-start mb-4">
            <div className="flex-1">
              <h3 className="text-xl font-semibold text-gray-900 mb-2">{internship.title}</h3>
              <div className="flex items-center space-x-4 text-sm text-gray-600 mb-3">
                <div className="flex items-center space-x-1">
                  <User className="w-4 h-4" />
                  <span>{internship.faculty.full_name}</span>
                </div>
                <div className="flex items-center space-x-1">
                  <Calendar className="w-4 h-4" />
                  <span>{new Date(internship.created_at).toLocaleDateString()}</span>
                </div>
              </div>
              <p className="text-gray-700 whitespace-pre-wrap">{internship.description}</p>
              <p className="text-sm text-gray-500 mt-2">Max Students: {internship.max_students}</p>
            </div>
          </div>

          {selectedInternship === internship.id ? (
            <div className="mt-4 space-y-3">
              <textarea
                value={coverLetter}
                onChange={(e) => setCoverLetter(e.target.value)}
                placeholder="Write your cover letter here..."
                className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                rows={6}
                required
              />
              <div className="flex space-x-2">
                <button
                  onClick={() => handleApply(internship.id)}
                  disabled={applying || !coverLetter.trim()}
                  className="px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  {applying ? 'Submitting...' : 'Submit Application'}
                </button>
                <button
                  onClick={() => {
                    setSelectedInternship(null);
                    setCoverLetter('');
                  }}
                  className="px-6 py-2 bg-gray-200 text-gray-700 rounded-lg hover:bg-gray-300 transition-colors"
                >
                  Cancel
                </button>
              </div>
            </div>
          ) : (
            <button
              onClick={() => setSelectedInternship(internship.id)}
              className="mt-4 px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
            >
              Apply Now
            </button>
          )}
        </div>
      ))}
    </div>
  );
}
