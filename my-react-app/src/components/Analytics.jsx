import { useState, useEffect } from 'react';
import { collection, query, where, getDocs, onSnapshot } from 'firebase/firestore';
import { db } from '../firebase';
import '../styles/Analytics.css';

function Sparkline({ data }) {
  if (!data || data.length === 0) return null;

  const max = Math.max(...data.map(d => d.count), 1);
  const min = 0;
  const range = max - min || 1;
  const height = 40;
  const width = 300;

  const points = data
    .map((v, i) => {
      const x = (i / (data.length - 1)) * width;
      const y = height - ((v.count - min) / range) * height;
      return `${x},${y}`;
    })
    .join(' ');

  return (
    <svg viewBox={`0 0 ${width} ${height}`} className="sparkline-svg">
      <polyline
        points={points}
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

export function Analytics() {
  const [stats, setStats] = useState({
    totalPhotos: 0,
    activeMembers: 0,
    photosThisMonth: 0,
    flaggedPhotos: 0,
    monthlyTrend: [],
    categoryBreakdown: { Midjourney: 0, Leonardo: 0, 'Personal Digital': 0 }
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
        const q = query(
          collection(db, 'photos'),
          where('uploadedAt', '>=', monthStart.toISOString())
        );
        const monthlySnapshot = await getDocs(q);
        const photosThisMonth = monthlySnapshot.size;

        // Flagged photos
        const flaggedQ = query(collection(db, 'photos'), where('flagged', '==', true));
        const flaggedSnapshot = await getDocs(flaggedQ);
        const flaggedPhotos = flaggedSnapshot.size;

        // Category breakdown
        const categoryBreakdown = { Midjourney: 0, Leonardo: 0, 'Personal Digital': 0 };
        photosSnapshot.forEach(doc => {
          const category = doc.data().category || 'Personal Digital';
          if (categoryBreakdown[category] !== undefined) {
            categoryBreakdown[category]++;
          }
        });

        // Monthly trend
        const monthlyTrend = generateMonthlyTrend(photosSnapshot.docs);

        setStats({
          totalPhotos,
          activeMembers,
          photosThisMonth,
          flaggedPhotos,
          monthlyTrend,
          categoryBreakdown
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

  const topCategory = Object.entries(stats.categoryBreakdown).sort((a, b) => b[1] - a[1])[0];
  const monthlyGrowth = stats.monthlyTrend.length > 0
    ? stats.monthlyTrend[stats.monthlyTrend.length - 1].count - stats.monthlyTrend[0].count
    : 0;

  return (
    <div className="analytics-wrapper">
      <div className="analytics-header">
        <h1>Gallery Analytics</h1>
        <p className="analytics-subtitle">Track your photo gallery performance</p>
      </div>

      {/* KPI Grid */}
      <div className="kpi-grid">
        <div className="kpi-card">
          <p className="kpi-label">Total Photos</p>
          <p className="kpi-value">{stats.totalPhotos}</p>
          <p className="kpi-meta">{stats.activeMembers} members</p>
        </div>

        <div className="kpi-card">
          <p className="kpi-label">This Month</p>
          <p className="kpi-value">{stats.photosThisMonth}</p>
          <div className="kpi-trend">
            {monthlyGrowth > 0 ? '↑' : '↓'} {Math.abs(monthlyGrowth)} from last period
          </div>
        </div>

        <div className="kpi-card">
          <p className="kpi-label">Top Category</p>
          <p className="kpi-value">{topCategory ? topCategory[0] : 'N/A'}</p>
          <p className="kpi-meta">{topCategory ? topCategory[1] : 0} photos</p>
        </div>

        <div className="kpi-card">
          <p className="kpi-label">Flagged</p>
          <p className="kpi-value">{stats.flaggedPhotos}</p>
          <p className="kpi-meta">pending review</p>
        </div>
      </div>

      {/* Trend Chart */}
      <div className="trend-card">
        <h3>Upload Trend (12 Months)</h3>
        <div className="sparkline-container">
          <Sparkline data={stats.monthlyTrend} />
        </div>
        <div className="trend-labels">
          {stats.monthlyTrend.map((m, i) => (
            <span key={i} className={i % 3 === 0 ? 'visible' : 'hidden'}>
              {m.label}
            </span>
          ))}
        </div>
        <p className="trend-description">
          Total uploads grew from {stats.monthlyTrend.length > 0 ? stats.monthlyTrend[0].count : 0} to {stats.monthlyTrend.length > 0 ? stats.monthlyTrend[stats.monthlyTrend.length - 1].count : 0} over the last 12 months.
        </p>
      </div>

      {/* Footer */}
      <p className="analytics-footer">
        Last updated: {new Date().toLocaleDateString()} · Synced from Firestore
      </p>
    </div>
  );
}
