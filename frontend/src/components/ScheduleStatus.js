import React, { useState, useEffect } from 'react';
import axios from 'axios';

function ScheduleStatus({ onRefresh }) {
  const [scheduleData, setScheduleData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [testingPart, setTestingPart] = useState(null);

  useEffect(() => {
    fetchScheduleStatus();
  }, []);

  const fetchScheduleStatus = async () => {
    setLoading(true);
    try {
      const response = await axios.get('http://localhost:5000/api/schedule/status');
      if (response.data.success) {
        setScheduleData(response.data);
      }
    } catch (error) {
      console.error('Error fetching schedule:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleRefresh = () => {
    fetchScheduleStatus();
    if (onRefresh) onRefresh();
  };

  const handleTestPost = async (partNumber) => {
    if (!window.confirm(`Trigger posting for Part ${partNumber} now? This will post the next pending clip.`)) {
      return;
    }

    setTestingPart(partNumber);
    try {
      const response = await axios.post(`http://localhost:5000/api/schedule/trigger/${partNumber}`);
      if (response.data.success) {
        alert(`✅ Triggered posting for Part ${partNumber}`);
        setTimeout(handleRefresh, 2000);
      }
    } catch (error) {
      console.error('Error triggering post:', error);
      alert('❌ Failed to trigger post');
    } finally {
      setTestingPart(null);
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center py-12">
        <div className="text-center">
          <div className="animate-spin text-4xl mb-4">⏳</div>
          <p className="text-gray-600">Loading schedule...</p>
        </div>
      </div>
    );
  }

  if (!scheduleData) {
    return (
      <div className="text-center py-12">
        <p className="text-gray-600">Failed to load schedule data</p>
      </div>
    );
  }

  const { stats, queue, scheduleTimes } = scheduleData;

  return (
    <div className="space-y-6">
      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        <div className="bg-white rounded-lg shadow p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-600">Total Videos</p>
              <p className="text-3xl font-bold text-gray-900 mt-1">{stats.totalVideos}</p>
            </div>
            <div className="text-4xl">🎬</div>
          </div>
        </div>

        <div className="bg-white rounded-lg shadow p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-600">Total Clips</p>
              <p className="text-3xl font-bold text-gray-900 mt-1">{stats.totalClips}</p>
            </div>
            <div className="text-4xl">📹</div>
          </div>
        </div>

        <div className="bg-white rounded-lg shadow p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-600">Posted</p>
              <p className="text-3xl font-bold text-success mt-1">{stats.postedClips}</p>
            </div>
            <div className="text-4xl">✅</div>
          </div>
        </div>

        <div className="bg-white rounded-lg shadow p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-600">Pending</p>
              <p className="text-3xl font-bold text-warning mt-1">{stats.pendingClips}</p>
            </div>
            <div className="text-4xl">⏰</div>
          </div>
        </div>
      </div>

      {/* Schedule Times */}
      <div className="bg-white rounded-lg shadow p-6">
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-lg font-semibold text-gray-900">📅 Daily Posting Schedule</h3>
          <button
            onClick={handleRefresh}
            className="px-4 py-2 text-sm bg-gray-100 hover:bg-gray-200 rounded-lg transition-colors"
          >
            🔄 Refresh
          </button>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="p-4 bg-blue-50 rounded-lg border border-blue-200">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-blue-600 font-medium">Part 1</p>
                <p className="text-2xl font-bold text-blue-900 mt-1">{scheduleTimes.part1}</p>
              </div>
              <button
                onClick={() => handleTestPost(1)}
                disabled={testingPart !== null}
                className="px-3 py-1 text-xs bg-blue-600 text-white rounded hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {testingPart === 1 ? '⏳' : '▶️ Test'}
              </button>
            </div>
          </div>
          <div className="p-4 bg-purple-50 rounded-lg border border-purple-200">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-purple-600 font-medium">Part 2</p>
                <p className="text-2xl font-bold text-purple-900 mt-1">{scheduleTimes.part2}</p>
              </div>
              <button
                onClick={() => handleTestPost(2)}
                disabled={testingPart !== null}
                className="px-3 py-1 text-xs bg-purple-600 text-white rounded hover:bg-purple-700 disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {testingPart === 2 ? '⏳' : '▶️ Test'}
              </button>
            </div>
          </div>
          <div className="p-4 bg-pink-50 rounded-lg border border-pink-200">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-pink-600 font-medium">Part 3</p>
                <p className="text-2xl font-bold text-pink-900 mt-1">{scheduleTimes.part3}</p>
              </div>
              <button
                onClick={() => handleTestPost(3)}
                disabled={testingPart !== null}
                className="px-3 py-1 text-xs bg-pink-600 text-white rounded hover:bg-pink-700 disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {testingPart === 3 ? '⏳' : '▶️ Test'}
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Video Queue */}
      <div className="bg-white rounded-lg shadow p-6">
        <h3 className="text-lg font-semibold text-gray-900 mb-4">📋 Video Queue</h3>
        
        {queue.length === 0 ? (
          <div className="text-center py-12">
            <div className="text-6xl mb-4">📭</div>
            <p className="text-gray-600">No videos in queue</p>
            <p className="text-sm text-gray-500 mt-2">Upload a video to get started</p>
          </div>
        ) : (
          <div className="space-y-4">
            {queue.map((video, index) => (
              <div key={video.videoId} className="border border-gray-200 rounded-lg p-4">
                <div className="flex items-start justify-between mb-3">
                  <div>
                    <h4 className="font-medium text-gray-900">{video.originalFilename}</h4>
                    <p className="text-sm text-gray-500 mt-1">
                      Uploaded: {new Date(video.processedAt).toLocaleString()}
                    </p>
                  </div>
                  <span className="px-3 py-1 text-xs font-medium bg-gray-100 text-gray-700 rounded-full">
                    Video #{index + 1}
                  </span>
                </div>
                
                <div className="grid grid-cols-3 gap-3">
                  {video.clips.map((clip) => (
                    <div
                      key={clip.partNumber}
                      className={`p-3 rounded-lg border-2 ${
                        clip.posted
                          ? 'bg-green-50 border-green-300'
                          : 'bg-gray-50 border-gray-300'
                      }`}
                    >
                      <div className="flex items-center justify-between mb-2">
                        <span className="text-sm font-medium text-gray-700">
                          Part {clip.partNumber}
                        </span>
                        <span className="text-lg">
                          {clip.posted ? '✅' : '⏳'}
                        </span>
                      </div>
                      <p className="text-xs text-gray-600">{clip.filename}</p>
                      {clip.posted && clip.postedAt && (
                        <p className="text-xs text-green-600 mt-1">
                          Posted: {new Date(clip.postedAt).toLocaleString()}
                        </p>
                      )}
                    </div>
                  ))}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Info */}
      <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4">
        <p className="text-sm text-yellow-800">
          <strong>💡 Tip:</strong> Videos are posted automatically at the scheduled times. 
          Use the "Test" buttons above to manually trigger posting for testing purposes.
        </p>
      </div>
    </div>
  );
}

export default ScheduleStatus;
