import { useState, useEffect } from 'react';
import { collection, onSnapshot, query, orderBy } from 'firebase/firestore';
import { db } from '../firebase';
import { PhotoManagement } from './PhotoManagement';
import { UserManagement } from './UserManagement';
import { Analytics } from './Analytics';
import '../styles/AdminDashboard.css';

export function AdminDashboard() {
  const [activeTab, setActiveTab] = useState('dashboard');
  const [stats, setStats] = useState({
    totalPhotos: 0,
    totalUsers: new Set(),
    totalStorage: 0,
    recentPhotos: [],
    photosByUser: {},
    uploadsByDate: {}
  });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    setLoading(true);

    const unsubscribe = onSnapshot(
      query(collection(db, 'photos'), orderBy('uploadedAt', 'desc')),
      (snapshot) => {
        let totalPhotos = 0;
        let totalStorage = 0;
        const users = new Set();
        const photosByUser = {};
        const uploadsByDate = {};
        const recentPhotos = [];

        snapshot.docs.forEach((doc) => {
          const photo = doc.data();
          totalPhotos++;

          // Calculate storage (rough estimate from base64 size)
          const imageSizeBytes = Math.ceil((photo.imageData.length * 0.75) / 1024);
          totalStorage += imageSizeBytes;

          // Track users
          users.add(photo.uploadedBy);
          photosByUser[photo.uploadedBy] = (photosByUser[photo.uploadedBy] || 0) + 1;

          // Track uploads by date
          const date = new Date(photo.uploadedAt).toLocaleDateString();
          uploadsByDate[date] = (uploadsByDate[date] || 0) + 1;

          // Keep recent photos (last 10)
          if (recentPhotos.length < 10) {
            recentPhotos.push({
              id: doc.id,
              ...photo
            });
          }
        });

        setStats({
          totalPhotos,
          totalUsers: users,
          totalStorage,
          recentPhotos,
          photosByUser,
          uploadsByDate
        });
        setLoading(false);
      },
      (error) => {
        console.error('Error fetching stats:', error);
        setLoading(false);
      }
    );

    return unsubscribe;
  }, []);

  const formatFileSize = (bytes) => {
    if (bytes === 0) return '0 Bytes';
    const k = 1024;
    const sizes = ['Bytes', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return Math.round((bytes / Math.pow(k, i)) * 100) / 100 + ' ' + sizes[i];
  };

  const formatDate = (dateString) => {
    return new Date(dateString).toLocaleString();
  };

  if (loading) {
    return <div className="admin-loading">Loading dashboard...</div>;
  }

  return (
    <div className="admin-dashboard">
      <h1>📊 Admin Dashboard</h1>

      {/* Tabs */}
      <div className="admin-tabs">
        <button
          className={`admin-tab ${activeTab === 'analytics' ? 'active' : ''}`}
          onClick={() => setActiveTab('analytics')}
        >
          Analytics
        </button>
        <button
          className={`admin-tab ${activeTab === 'dashboard' ? 'active' : ''}`}
          onClick={() => setActiveTab('dashboard')}
        >
          Dashboard
        </button>
        <button
          className={`admin-tab ${activeTab === 'photos' ? 'active' : ''}`}
          onClick={() => setActiveTab('photos')}
        >
          Photo Management
        </button>
        <button
          className={`admin-tab ${activeTab === 'users' ? 'active' : ''}`}
          onClick={() => setActiveTab('users')}
        >
          User Management
        </button>
      </div>

      {activeTab === 'dashboard' && (
      <>
      {/* Summary Cards */}
      <div className="stats-grid">
        <div className="stat-card">
          <h3>Total Photos</h3>
          <p className="stat-value">{stats.totalPhotos}</p>
        </div>

        <div className="stat-card">
          <h3>Total Users</h3>
          <p className="stat-value">{stats.totalUsers.size}</p>
        </div>

        <div className="stat-card">
          <h3>Total Storage</h3>
          <p className="stat-value">{formatFileSize(stats.totalStorage * 1024)}</p>
        </div>

        <div className="stat-card">
          <h3>Avg Photo Size</h3>
          <p className="stat-value">
            {stats.totalPhotos > 0
              ? formatFileSize((stats.totalStorage * 1024) / stats.totalPhotos)
              : '0 KB'}
          </p>
        </div>
      </div>

      {/* Photos by User */}
      {Object.keys(stats.photosByUser).length > 0 && (
        <div className="dashboard-section">
          <h2>Photos by User</h2>
          <div className="user-stats">
            {Object.entries(stats.photosByUser)
              .sort((a, b) => b[1] - a[1])
              .map(([user, count]) => (
                <div key={user} className="user-stat">
                  <span className="user-email">{user}</span>
                  <div className="progress-bar">
                    <div
                      className="progress-fill"
                      style={{
                        width: `${(count / stats.totalPhotos) * 100}%`
                      }}
                    />
                  </div>
                  <span className="user-count">{count} photos</span>
                </div>
              ))}
          </div>
        </div>
      )}

      {/* Recent Uploads */}
      {stats.recentPhotos.length > 0 && (
        <div className="dashboard-section">
          <h2>Recent Uploads</h2>
          <div className="recent-uploads">
            {stats.recentPhotos.map((photo) => (
              <div key={photo.id} className="upload-item">
                <img src={photo.imageData} alt={photo.title} />
                <div className="upload-info">
                  <h4>{photo.title}</h4>
                  <p className="upload-user">Uploaded by: {photo.uploadedBy}</p>
                  <p className="upload-date">{formatDate(photo.uploadedAt)}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Empty State */}
      {stats.totalPhotos === 0 && (
        <div className="empty-state">
          <p>No photos yet. Users will upload photos here.</p>
        </div>
      )}
      </>
      )}

      {activeTab === 'analytics' && <Analytics />}

      {activeTab === 'photos' && <PhotoManagement />}

      {activeTab === 'users' && <UserManagement />}
    </div>
  );
}
