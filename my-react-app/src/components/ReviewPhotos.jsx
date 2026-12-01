import { useState, useEffect } from 'react';
import { collection, onSnapshot, query, where, updateDoc, deleteDoc, doc } from 'firebase/firestore';
import { db } from '../firebase';
import '../styles/ReviewPhotos.css';

export function ReviewPhotos() {
  const [flaggedPhotos, setFlaggedPhotos] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedPhoto, setSelectedPhoto] = useState(null);
  const [updating, setUpdating] = useState(false);
  const [message, setMessage] = useState('');

  useEffect(() => {
    setLoading(true);
    const q = query(collection(db, 'photos'), where('flagged', '==', true));

    const unsubscribe = onSnapshot(q, (snapshot) => {
      const photos = snapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data()
      })).sort((a, b) => new Date(b.flaggedAt) - new Date(a.flaggedAt));

      setFlaggedPhotos(photos);
      setLoading(false);
    });

    return unsubscribe;
  }, []);

  const handleRemoveFlag = async (photoId) => {
    if (!window.confirm('Remove flag and restore photo to gallery?')) return;

    setUpdating(true);
    setMessage('');
    try {
      await updateDoc(doc(db, 'photos', photoId), {
        flagged: false,
        flaggedAt: null,
        flaggedBy: null
      });
      setMessage('✓ Photo restored to gallery');
      setSelectedPhoto(null);
      setTimeout(() => setMessage(''), 3000);
    } catch (err) {
      setMessage(`Error: ${err.message}`);
    } finally {
      setUpdating(false);
    }
  };

  const handleDelete = async (photoId) => {
    if (!window.confirm('Permanently delete this photo?')) return;

    setUpdating(true);
    setMessage('');
    try {
      await deleteDoc(doc(db, 'photos', photoId));
      setMessage('✓ Photo deleted permanently');
      setSelectedPhoto(null);
      setTimeout(() => setMessage(''), 3000);
    } catch (err) {
      setMessage(`Error: ${err.message}`);
    } finally {
      setUpdating(false);
    }
  };

  const formatDate = (dateString) => {
    return new Date(dateString).toLocaleString();
  };

  if (loading) {
    return <div className="review-loading">Loading flagged photos...</div>;
  }

  return (
    <div className="review-container">
      <h1>📋 Review Flagged Photos</h1>

      {message && <div className={`message ${message.startsWith('✓') ? 'success' : 'error'}`}>{message}</div>}

      {flaggedPhotos.length === 0 ? (
        <div className="empty-review">
          <p>✨ No flagged photos to review!</p>
          <p className="text-muted">All photos are good to go.</p>
        </div>
      ) : (
        <div className="review-content">
          {/* Photos List */}
          <div className="review-list">
            <h2>Flagged ({flaggedPhotos.length})</h2>
            <div className="photos-list">
              {flaggedPhotos.map((photo) => (
                <div
                  key={photo.id}
                  className={`review-item ${selectedPhoto?.id === photo.id ? 'active' : ''}`}
                  onClick={() => setSelectedPhoto(photo)}
                >
                  <img src={photo.imageData} alt={photo.title} />
                  <div className="item-info">
                    <h4>{photo.title}</h4>
                    {photo.category && <p className="item-category">📂 {photo.category}</p>}
                    <p className="flagged-label">🚩 Flagged by: {photo.flaggedBy || 'Unknown'}</p>
                    <p className="flagged-date">{formatDate(photo.flaggedAt)}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Review Detail */}
          {selectedPhoto && (
            <div className="review-detail">
              <div className="detail-image">
                <img src={selectedPhoto.imageData} alt={selectedPhoto.title} />
                <div className="flagged-banner">🚩 FLAGGED FOR REVIEW</div>
              </div>

              <div className="detail-content">
                <h2>{selectedPhoto.title}</h2>

                <div className="detail-section">
                  <label>Description:</label>
                  <p>{selectedPhoto.description || '(No description)'}</p>
                </div>

                {selectedPhoto.category && (
                  <div className="detail-section">
                    <label>Category:</label>
                    <p>{selectedPhoto.category}</p>
                  </div>
                )}

                <div className="detail-section">
                  <label>Uploaded by:</label>
                  <p>{selectedPhoto.uploadedAt}</p>
                </div>

                <div className="detail-section">
                  <label>Flagged by:</label>
                  <p>{selectedPhoto.flaggedBy || 'Unknown user'}</p>
                </div>

                <div className="detail-section">
                  <label>Flagged at:</label>
                  <p>{formatDate(selectedPhoto.flaggedAt)}</p>
                </div>

                <div className="review-actions">
                  <button
                    onClick={() => handleRemoveFlag(selectedPhoto.id)}
                    disabled={updating}
                    className="btn-restore"
                  >
                    ✓ Remove Flag
                  </button>
                  <button
                    onClick={() => handleDelete(selectedPhoto.id)}
                    disabled={updating}
                    className="btn-delete-review"
                  >
                    🗑️ Delete
                  </button>
                </div>
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
