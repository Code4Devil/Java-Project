import { useState, useEffect } from 'react';
import { useAuth } from '../../contexts/AuthContext';
import { supabase } from '../../lib/supabase';
import { Briefcase, FileText, Users, CheckSquare, Bell, LogOut } from 'lucide-react';
import { MyInternships } from './MyInternships';
import { ManageApplications } from './ManageApplications';
import { ManageTasks } from './ManageTasks';
import { ReviewReports } from './ReviewReports';
import { Notifications } from '../shared/Notifications';

type Tab = 'internships' | 'applications' | 'tasks' | 'reports';

export function FacultyDashboard() {
  const { profile, signOut } = useAuth();
  const [activeTab, setActiveTab] = useState<Tab>('internships');
  const [unreadCount, setUnreadCount] = useState(0);
  const [showNotifications, setShowNotifications] = useState(false);

  useEffect(() => {
    loadUnreadCount();
    const subscription = supabase
      .channel('notifications')
      .on('postgres_changes', {
        event: '*',
        schema: 'public',
        table: 'notifications',
        filter: `user_id=eq.${profile?.id}`,
      }, () => {
        loadUnreadCount();
      })
      .subscribe();

    return () => {
      subscription.unsubscribe();
    };
  }, [profile?.id]);

  const loadUnreadCount = async () => {
    if (!profile?.id) return;
    const { count } = await supabase
      .from('notifications')
      .select('*', { count: 'exact', head: true })
      .eq('user_id', profile.id)
      .eq('read', false);
    setUnreadCount(count || 0);
  };

  const tabs = [
    { id: 'internships' as Tab, label: 'My Internships', icon: Briefcase },
    { id: 'applications' as Tab, label: 'Applications', icon: Users },
    { id: 'tasks' as Tab, label: 'Manage Tasks', icon: CheckSquare },
    { id: 'reports' as Tab, label: 'Review Reports', icon: FileText },
  ];

  return (
    <div className="min-h-screen bg-gray-50">
      <nav className="bg-white shadow-sm border-b border-gray-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            <div className="flex items-center space-x-3">
              <Briefcase className="w-8 h-8 text-blue-600" />
              <div>
                <h1 className="text-xl font-bold text-gray-900">Faculty Portal</h1>
                <p className="text-sm text-gray-500">{profile?.full_name}</p>
              </div>
            </div>
            <div className="relative flex items-center space-x-4">
              <button
                onClick={() => setShowNotifications(prev => !prev)}
                className="relative p-2 text-gray-600 hover:text-blue-600 transition-colors"
              >
                <Bell className="w-6 h-6" />
                {unreadCount > 0 && (
                  <span className="absolute top-0 right-0 bg-red-500 text-white text-xs rounded-full w-5 h-5 flex items-center justify-center">
                    {unreadCount}
                  </span>
                )}
              </button>
              {showNotifications && (
                <div className="absolute top-12 right-0 mt-2 w-96 bg-white rounded-lg shadow-xl border z-20">
                  <div className="p-4 max-h-96 overflow-y-auto">
                    <Notifications />
                  </div>
                </div>
              )}
              <button
                onClick={signOut}
                className="flex items-center space-x-2 px-4 py-2 text-gray-700 hover:text-red-600 transition-colors"
              >
                <LogOut className="w-5 h-5" />
                <span>Sign Out</span>
              </button>
            </div>
          </div>
        </div>
      </nav>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden">
          <div className="border-b border-gray-200">
            <nav className="flex -mb-px">
              {tabs.map((tab) => {
                const Icon = tab.icon;
                return (
                  <button
                    key={tab.id}
                    onClick={() => setActiveTab(tab.id)}
                    className={`flex items-center space-x-2 px-6 py-4 border-b-2 font-medium text-sm transition-colors ${
                      activeTab === tab.id
                        ? 'border-blue-600 text-blue-600'
                        : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                    }`}
                  >
                    <Icon className="w-5 h-5" />
                    <span>{tab.label}</span>
                  </button>
                );
              })}
            </nav>
          </div>

          <div className="p-6">
            {activeTab === 'internships' && <MyInternships />}
            {activeTab === 'applications' && <ManageApplications />}
            {activeTab === 'tasks' && <ManageTasks />}
            {activeTab === 'reports' && <ReviewReports />}
          </div>
        </div>
      </div>
    </div>
  );
}