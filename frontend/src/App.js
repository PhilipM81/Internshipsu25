import React, { useState, useEffect } from 'react';
import VideoUploader from './components/VideoUploader';
import ScheduleStatus from './components/ScheduleStatus';
import './index.css';

function App() {
  const [activeTab, setActiveTab] = useState('upload');
  const [stats, setStats] = useState(null);
  const [refreshTrigger, setRefreshTrigger] = useState(0);

  useEffect(() => {
    fetchStats();
  }, [refreshTrigger]);

  const fetchStats = async () => {
    try {
      const response = await fetch('http://localhost:5000/api/schedule/status');
      const data = await response.json();
      if (data.success) {
        setStats(data.stats);
      }
    } catch (error) {
      console.error('Error fetching stats:', error);
    }
  };

  const handleUploadSuccess = () => {
    setRefreshTrigger(prev => prev + 1);
    setActiveTab('schedule');
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-purple-50 via-blue-50 to-pink-50">
      {/* Header */}
      <header className="bg-white shadow-sm border-b border-gray-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-3xl font-bold text-gray-900">
                🎬 TikTok Auto-Poster
              </h1>
              <p className="mt-1 text-sm text-gray-600">
                Upload videos and automatically post them in 3 parts daily
              </p>
            </div>
            {stats && (
              <div className="flex gap-4">
                <div className="text-center">
                  <div className="text-2xl font-bold text-primary">{stats.totalVideos}</div>
                  <div className="text-xs text-gray-600">Videos</div>
                </div>
                <div className="text-center">
                  <div className="text-2xl font-bold text-success">{stats.postedClips}</div>
                  <div className="text-xs text-gray-600">Posted</div>
                </div>
                <div className="text-center">
                  <div className="text-2xl font-bold text-warning">{stats.pendingClips}</div>
                  <div className="text-xs text-gray-600">Pending</div>
                </div>
              </div>
            )}
          </div>
        </div>
      </header>

      {/* Navigation Tabs */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mt-6">
        <div className="flex gap-2 border-b border-gray-200">
          <button
            onClick={() => setActiveTab('upload')}
            className={`px-6 py-3 font-medium text-sm transition-colors ${
              activeTab === 'upload'
                ? 'text-primary border-b-2 border-primary'
                : 'text-gray-600 hover:text-gray-900'
            }`}
          >
            📤 Upload Video
          </button>
          <button
            onClick={() => setActiveTab('schedule')}
            className={`px-6 py-3 font-medium text-sm transition-colors ${
              activeTab === 'schedule'
                ? 'text-primary border-b-2 border-primary'
                : 'text-gray-600 hover:text-gray-900'
            }`}
          >
            📅 Schedule & Status
          </button>
        </div>
      </div>

      {/* Content */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {activeTab === 'upload' && (
          <VideoUploader onUploadSuccess={handleUploadSuccess} />
        )}
        {activeTab === 'schedule' && (
          <ScheduleStatus onRefresh={() => setRefreshTrigger(prev => prev + 1)} />
        )}
      </main>

      {/* Footer */}
      <footer className="mt-12 py-6 text-center text-sm text-gray-600">
        <p>⚠️ Note: TikTok automation may violate TikTok's Terms of Service. Use responsibly.</p>
      </footer>
    </div>
  );
}

export default App;
