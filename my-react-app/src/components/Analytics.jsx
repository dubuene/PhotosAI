import { useState, useEffect } from 'react';
import { collection, query, where, getDocs, onSnapshot, orderBy, limit } from 'firebase/firestore';
import { db } from '../firebase';
import '../styles/Analytics.css';

function LineChart({ data }) {
  if (!data || data.length < 2) return null;

  const max = Math.max(...data.map(d => d.count), 1);
  const height = 200;
  const width = 500;

  const points = data.map((v, i) => {
    const x = (i / (data.length - 1)) * width;
    const y = height - ((v.count / max) * height * 0.8);
    return `${x},${y}`;
  }).join(' ');

  return (
    <svg viewBox={`0 0 ${width} ${height}`} className="chart-svg">
      {/* Grid lines */}
      <line x1="0" y1="40" x2={width} y2="40" stroke="#f0f0f0" strokeWidth="1" />
      <line x1="0" y1="100" x2={width} y2="100" stroke="#f0f0f0" strokeWidth="1" />
      <line x1="0" y1="160" x2={width} y2="160" stroke="#f0f0f0" strokeWidth="1" />

      {/* Area fill */}
      <polygon
        points={`0,${height} ${points} ${width},${height}`}
        fill="url(#lineGradient)"
      />

      {/* Gradient definition */}
      <defs>
        <linearGradient id="lineGradient" x1="0%" y1="0%" x2="0%" y2="100%">
          <stop offset="0%" stopColor="#00a9b5" stopOpacity="0.3" />
          <stop offset="100%" stopColor="#00a9b5" stopOpacity="0" />
        </linearGradient>
      </defs>

      {/* Line */}
      <polyline
        points={points}
        fill="none"
        stroke="#00a9b5"
        strokeWidth="3"
        strokeLinecap="round"
        strokeLinejoin="round"
      />

      {/* Data points */}
      {data.map((m, i) => {
        const x = (i / (data.length - 1)) * width;
        const y = height - ((m.count / max) * height * 0.8);
        return (
          <circle key={i} cx={x} cy={y} r="4" fill="#00a9b5" stroke="white" strokeWidth="2" />
        );
      })}
    </svg>
  );
}

function PieChart({ data }) {
  if (!data || Object.keys(data).length === 0) return null;

  const total = Object.values(data).reduce((a, b) => a + b, 0);
  if (total === 0) return null;

  const colors = ['#00a9b5', '#008a93', '#006b7d'];
  const entries = Object.entries(data).sort((a, b) => b[1] - a[1]);

  let currentAngle = 0;
  const slices = entries.map(([label, value], idx) => {
    const percentage = value / total;
    const angle = percentage * 360;
    const startAngle = currentAngle;
    const endAngle = currentAngle + angle;

    const radius = 80;
    const startRad = (startAngle * Math.PI) / 180;
    const endRad = (endAngle * Math.PI) / 180;

    const x1 = 100 + radius * Math.cos(startRad);
    const y1 = 100 + radius * Math.sin(startRad);
    const x2 = 100 + radius * Math.cos(endRad);
    const y2 = 100 + radius * Math.sin(endRad);

    const largeArc = angle > 180 ? 1 : 0;
    const path = `M 100 100 L ${x1} ${y1} A ${radius} ${radius} 0 ${largeArc} 1 ${x2} ${y2} Z`;

    currentAngle = endAngle;

    return (
      <g key={label}>
        <path d={path} fill={colors[idx % colors.length]} opacity="0.9" />
      </g>
    );
  });

  return (
    <div className="pie-container">
      <svg viewBox="0 0 200 200" className="pie-chart">
        {slices}
      </svg>
      <div className="pie-legend">
        {entries.map(([label, value], idx) => (
          <div key={label} className="legend-item">
            <span className="legend-color" style={{ backgroundColor: colors[idx % colors.length] }} />
            <span className="legend-label">{label}</span>
            <span className="legend-value">{value}</span>
          </div>
        ))}
      </div>
    </div>
  );
}

export function Analytics() {
  const [stats, setStats] = useState({
    totalPhotos: 0,
    activeMembers: 0,
    photosThisMonth: 0,
    flaggedPhotos: 0,
    monthlyTrend: [],
    categoryBreakdown: { Midjourney: 0, Leonardo: 0, 'Personal Digital': 0 },
    recentPhotos: [],
    topUploader: null
  });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchAnalytics = async () => {
      try {
        // Total photos
        const photosSnapshot = await getDocs(collection(db, 'photos'));
        const totalPhotos = photosSnapshot.size;

        // Active members
        const usersSnapshot = await getDocs(collection(db, 'users'));
        const activeMembers = usersSnapshot.size;

        // Photos this month
        const now = new Date();
        const monthStart = new Date(now.getFullYear(), now.getMonth(), 1);
        const monthlyQ = query(
          collection(db, 'photos'),
          where('uploadedAt', '>=', monthStart.toISOString())
        );
        const monthlySnapshot = await getDocs(monthlyQ);
        const photosThisMonth = monthlySnapshot.size;

        // Flagged photos
        const flaggedQ = query(collection(db, 'photos'), where('flagged', '==', true));
        const flaggedSnapshot = await getDocs(flaggedQ);
        const flaggedPhotos = flaggedSnapshot.size;

        // Category breakdown
        const categoryBreakdown = { Midjourney: 0, Leonardo: 0, 'Personal Digital': 0 };
        const uploaderCounts = {};

        photosSnapshot.forEach(doc => {
          const data = doc.data();
          const category = data.category || 'Personal Digital';
          if (categoryBreakdown[category] !== undefined) {
            categoryBreakdown[category]++;
          }

          const uploader = data.uploadedBy;
          uploaderCounts[uploader] = (uploaderCounts[uploader] || 0) + 1;
        });

        // Top uploader
        const topUploaderEntry = Object.entries(uploaderCounts).sort((a, b) => b[1] - a[1])[0];
        const topUploader = topUploaderEntry ? { email: topUploaderEntry[0], count: topUploaderEntry[1] } : null;

        // Monthly trend
        const monthlyTrend = generateMonthlyTrend(photosSnapshot.docs);

        // Recent photos
        const recentQ = query(
          collection(db, 'photos'),
          orderBy('uploadedAt', 'desc'),
          limit(5)
        );
        const recentSnapshot = await getDocs(recentQ);
        const recentPhotos = recentSnapshot.docs.map(doc => ({
          id: doc.id,
          title: doc.data().title,
          uploadedBy: doc.data().uploadedBy,
          uploadedAt: doc.data().uploadedAt,
          category: doc.data().category || 'Personal Digital'
        }));

        setStats({
          totalPhotos,
          activeMembers,
          photosThisMonth,
          flaggedPhotos,
          monthlyTrend,
          categoryBreakdown,
          recentPhotos,
          topUploader
        });
      } catch (err) {
        console.error('Error fetching analytics:', err);
      } finally {
        setLoading(false);
      }
    };

    fetchAnalytics();

    const unsubscribe = onSnapshot(collection(db, 'photos'), () => {
      fetchAnalytics();
    });

    return unsubscribe;
  }, []);

  const generateMonthlyTrend = (photoDocs) => {
    const months = {};
    const monthNames = ['Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec', 'Jan', 'Feb', 'Mar', 'Apr', 'May'];

    for (let i = 11; i >= 0; i--) {
      const date = new Date();
      date.setMonth(date.getMonth() - i);
      const monthKey = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}`;
      const monthLabel = monthNames[date.getMonth()];
      months[monthKey] = { label: monthLabel, count: 0 };
    }

    photoDocs.forEach(doc => {
      const uploadDate = new Date(doc.data().uploadedAt);
      const monthKey = `${uploadDate.getFullYear()}-${String(uploadDate.getMonth() + 1).padStart(2, '0')}`;
      if (months[monthKey]) {
        months[monthKey].count++;
      }
    });

    return Object.values(months);
  };

  if (loading) {
    return <div className="analytics-loading">Loading analytics...</div>;
  }

  const monthlyGrowth = stats.monthlyTrend.length > 0
    ? stats.monthlyTrend[stats.monthlyTrend.length - 1].count - stats.monthlyTrend[0].count
    : 0;
  const growthTrend = monthlyGrowth >= 0 ? '↑' : '↓';

  return (
    <div className="analytics-wrapper">
      <div className="analytics-header">
        <h1>Gallery Analytics Dashboard</h1>
        <p className="analytics-subtitle">Real-time insights into your photo gallery</p>
      </div>

      {/* KPI Cards Grid */}
      <div className="kpi-cards-grid">
        <div className="kpi-card large">
          <div className="kpi-icon">📸</div>
          <div className="kpi-info">
            <p className="kpi-label">Total Photos</p>
            <p className="kpi-value">{stats.totalPhotos}</p>
            <p className="kpi-meta">{stats.photosThisMonth} this month</p>
          </div>
        </div>

        <div className="kpi-card large">
          <div className="kpi-icon">👥</div>
          <div className="kpi-info">
            <p className="kpi-label">Active Members</p>
            <p className="kpi-value">{stats.activeMembers}</p>
            <p className="kpi-meta">Registered users</p>
          </div>
        </div>

        <div className="kpi-card large">
          <div className="kpi-icon">📈</div>
          <div className="kpi-info">
            <p className="kpi-label">Growth Rate</p>
            <p className="kpi-value">{stats.monthlyTrend.length > 0 ? Math.round(stats.monthlyTrend[stats.monthlyTrend.length - 1].count / Math.max(stats.monthlyTrend[0].count, 1) * 100) : 0}%</p>
            <p className="kpi-meta">{growthTrend} {Math.abs(monthlyGrowth)} from start</p>
          </div>
        </div>

        <div className="kpi-card large">
          <div className="kpi-icon">🚩</div>
          <div className="kpi-info">
            <p className="kpi-label">Flagged Photos</p>
            <p className="kpi-value">{stats.flaggedPhotos}</p>
            <p className="kpi-meta">Pending review</p>
          </div>
        </div>
      </div>

      {/* Charts Grid */}
      <div className="charts-grid">
        {/* Upload Trend */}
        <div className="chart-card">
          <h3>Upload Trend (12 Months)</h3>
          <div className="chart-container">
            <LineChart data={stats.monthlyTrend} />
          </div>
          <div className="chart-labels">
            {stats.monthlyTrend.map((m, i) => (
              <span key={i} className={i % 2 === 0 ? 'visible' : 'hidden'}>
                {m.label}
              </span>
            ))}
          </div>
        </div>

        {/* Category Distribution */}
        <div className="chart-card">
          <h3>Category Distribution</h3>
          <div className="chart-container">
            <PieChart data={stats.categoryBreakdown} />
          </div>
        </div>
      </div>

      {/* Activity Sections */}
      <div className="activity-grid">
        {/* Recent Uploads */}
        <div className="activity-card">
          <h3>Recent Uploads</h3>
          <div className="activity-list">
            {stats.recentPhotos.length > 0 ? (
              stats.recentPhotos.map((photo, idx) => (
                <div key={idx} className="activity-item">
                  <div className="activity-icon">📸</div>
                  <div className="activity-details">
                    <p className="activity-title">{photo.title}</p>
                    <p className="activity-meta">{photo.uploadedBy}</p>
                    <p className="activity-time">{new Date(photo.uploadedAt).toLocaleDateString()}</p>
                  </div>
                  <span className="activity-category">{photo.category}</span>
                </div>
              ))
            ) : (
              <p className="empty-state">No uploads yet</p>
            )}
          </div>
        </div>

        {/* Top Contributor */}
        <div className="activity-card">
          <h3>Gallery Insights</h3>
          <div className="insights-box">
            {stats.topUploader ? (
              <>
                <div className="insight-row">
                  <span className="insight-label">Top Uploader</span>
                  <span className="insight-value">{stats.topUploader.email}</span>
                </div>
                <div className="insight-row">
                  <span className="insight-label">Their Photos</span>
                  <span className="insight-value">{stats.topUploader.count}</span>
                </div>
                <div className="insight-row">
                  <span className="insight-label">Avg Per Member</span>
                  <span className="insight-value">{stats.activeMembers > 0 ? (stats.totalPhotos / stats.activeMembers).toFixed(1) : 0}</span>
                </div>
                <div className="insight-row">
                  <span className="insight-label">Moderation Rate</span>
                  <span className="insight-value">{stats.totalPhotos > 0 ? ((stats.flaggedPhotos / stats.totalPhotos) * 100).toFixed(1) : 0}%</span>
                </div>
              </>
            ) : (
              <p className="empty-state">No data available</p>
            )}
          </div>
        </div>
      </div>

      {/* Footer */}
      <div className="analytics-footer">
        <p>Last updated: {new Date().toLocaleString()} · Data synced from Firestore</p>
      </div>
    </div>
  );
}
