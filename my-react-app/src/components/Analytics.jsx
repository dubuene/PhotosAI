import { useState, useEffect } from 'react';
import { collection, query, where, getDocs, onSnapshot, orderBy } from 'firebase/firestore';
import { db } from '../firebase';
import '../styles/Analytics.css';

export function Analytics() {
  const [stats, setStats] = useState({
    totalPhotos: 0,
    activeMembers: 0,
    photosThisMonth: 0,
    flaggedPhotos: 0,
    categoryBreakdown: { Midjourney: 0, Leonardo: 0, 'Personal Digital': 0 },
    monthlyTrend: [],
    adminActions: 0
  });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchAnalytics = async () => {
      try {
        // Total photos
        const photosSnapshot = await getDocs(collection(db, 'photos'));
        const totalPhotos = photosSnapshot.size;

        // Active members (unique users)
        const usersSnapshot = await getDocs(collection(db, 'users'));
        const activeMembers = usersSnapshot.size;

        // Photos this month
        const now = new Date();
        const monthStart = new Date(now.getFullYear(), now.getMonth(), 1);
        const q = query(
          collection(db, 'photos'),
          where('uploadedAt', '>=', monthStart.toISOString())
        );
        const monthlySnapshot = await getDocs(q);
        const photosThisMonth = monthlySnapshot.size;

        // Category breakdown
        const categoryBreakdown = { Midjourney: 0, Leonardo: 0, 'Personal Digital': 0 };
        photosSnapshot.forEach(doc => {
          const category = doc.data().category || 'Personal Digital';
          if (categoryBreakdown[category] !== undefined) {
            categoryBreakdown[category]++;
          }
        });

        // Flagged photos
        const flaggedQ = query(collection(db, 'photos'), where('flagged', '==', true));
        const flaggedSnapshot = await getDocs(flaggedQ);
        const flaggedPhotos = flaggedSnapshot.size;

        // Monthly trend (last 12 months)
        const monthlyTrend = generateMonthlyTrend(photosSnapshot.docs);

        // Admin actions (approximate from deleted/flagged)
        const adminActions = flaggedPhotos; // Simplified metric

        setStats({
          totalPhotos,
          activeMembers,
          photosThisMonth,
          flaggedPhotos,
          categoryBreakdown,
          monthlyTrend,
          adminActions
        });
      } catch (err) {
        console.error('Error fetching analytics:', err);
      } finally {
        setLoading(false);
      }
    };

    fetchAnalytics();

    // Real-time listener for photos
    const unsubscribe = onSnapshot(collection(db, 'photos'), () => {
      fetchAnalytics();
    });

    return unsubscribe;
  }, []);

  const generateMonthlyTrend = (photoDocs) => {
    const months = {};
    const monthNames = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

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

  const categoryEntries = Object.entries(stats.categoryBreakdown).sort((a, b) => b[1] - a[1]);
  const maxCount = Math.max(...stats.monthlyTrend.map(m => m.count), 1);

  return (
    <div className="analytics-container">
      <h2>📊 Gallery Analytics</h2>

      {/* KPI Grid */}
      <div className="kpi-grid">
        <div className="kpi-card">
          <div className="kpi-icon">📸</div>
          <div className="kpi-content">
            <div className="kpi-value">{stats.totalPhotos}</div>
            <div className="kpi-label">Total Photos</div>
          </div>
        </div>

        <div className="kpi-card">
          <div className="kpi-icon">👥</div>
          <div className="kpi-content">
            <div className="kpi-value">{stats.activeMembers}</div>
            <div className="kpi-label">Active Members</div>
          </div>
        </div>

        <div className="kpi-card">
          <div className="kpi-icon">📈</div>
          <div className="kpi-content">
            <div className="kpi-value">{stats.photosThisMonth}</div>
            <div className="kpi-label">This Month</div>
          </div>
        </div>

        <div className="kpi-card">
          <div className="kpi-icon">🚩</div>
          <div className="kpi-content">
            <div className="kpi-value">{stats.flaggedPhotos}</div>
            <div className="kpi-label">Flagged</div>
          </div>
        </div>
      </div>

      {/* Charts Grid */}
      <div className="charts-grid">
        {/* Category Distribution */}
        <div className="chart-card">
          <h3>Category Distribution</h3>
          <div className="category-bars">
            {categoryEntries.map(([category, count]) => (
              <div key={category} className="category-bar-item">
                <div className="category-label-row">
                  <span className="category-name">{category}</span>
                  <span className="category-count">{count}</span>
                </div>
                <div className="bar-container">
                  <div
                    className="bar"
                    style={{
                      width: stats.totalPhotos > 0 ? `${(count / stats.totalPhotos) * 100}%` : '0%'
                    }}
                  />
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Monthly Trend */}
        <div className="chart-card">
          <h3>Upload Trend (12 months)</h3>
          <div className="sparkline-chart">
            <svg viewBox="0 0 400 100" preserveAspectRatio="xMidYMid meet">
              {/* Grid lines */}
              <line x1="0" y1="80" x2="400" y2="80" stroke="#e0e0e0" strokeWidth="1" />
              <line x1="0" y1="40" x2="400" y2="40" stroke="#e0e0e0" strokeWidth="1" />

              {/* Line chart */}
              <polyline
                points={stats.monthlyTrend
                  .map((m, i) => `${(i / (stats.monthlyTrend.length - 1)) * 400},${80 - (m.count / maxCount) * 60}`)
                  .join(' ')}
                fill="none"
                stroke="#00a9b5"
                strokeWidth="2"
              />

              {/* Area fill */}
              <polygon
                points={`0,80 ${stats.monthlyTrend
                  .map((m, i) => `${(i / (stats.monthlyTrend.length - 1)) * 400},${80 - (m.count / maxCount) * 60}`)
                  .join(' ')} 400,80`}
                fill="rgba(0, 169, 181, 0.1)"
              />

              {/* Data points */}
              {stats.monthlyTrend.map((m, i) => (
                <circle
                  key={i}
                  cx={(i / (stats.monthlyTrend.length - 1)) * 400}
                  cy={80 - (m.count / maxCount) * 60}
                  r="3"
                  fill="#00a9b5"
                />
              ))}
            </svg>
            <div className="chart-labels">
              {stats.monthlyTrend.map((m, i) => (
                <span key={i} className={i % 3 === 0 ? 'visible' : 'hidden'}>
                  {m.label}
                </span>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Summary Stats */}
      <div className="summary-stats">
        <div className="summary-item">
          <label>Avg Photos/Month</label>
          <span className="summary-value">
            {Math.round(stats.totalPhotos / 12)}
          </span>
        </div>
        <div className="summary-item">
          <label>Photos/Member</label>
          <span className="summary-value">
            {stats.activeMembers > 0 ? (stats.totalPhotos / stats.activeMembers).toFixed(1) : 0}
          </span>
        </div>
        <div className="summary-item">
          <label>Moderation Rate</label>
          <span className="summary-value">
            {stats.totalPhotos > 0 ? ((stats.flaggedPhotos / stats.totalPhotos) * 100).toFixed(1) : 0}%
          </span>
        </div>
      </div>
    </div>
  );
}
