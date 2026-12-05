import { useState, useEffect } from 'react';
import { collection, onSnapshot, query, orderBy, deleteDoc, doc, updateDoc } from 'firebase/firestore';
import { db } from '../firebase';
import { useAuth } from '../hooks/useAuth';
import '../styles/PhotoGallery.css';

export function PhotoGallery() {
  const { user } = useAuth();
  const [photos, setPhotos] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [deleteError, setDeleteError] = useState(null);
  const [selectedPhoto, setSelectedPhoto] = useState(null);
  const [flagging, setFlagging] = useState(false);

  useEffect(() => {
    setLoading(true);
    try {
      const q = query(
        collection(db, 'photos'),
        orderBy('uploadedAt', 'desc')
      );

      const unsubscribe = onSnapshot(q, (snapshot) => {
        const docs = snapshot.docs
          .filter(doc => !doc.data().flagged) // Hide flagged photos
          .map(doc => ({
            id: doc.id,
            ...doc.data()
          }));
        setPhotos(docs);
        setLoading(false);
      }, (err) => {
        setError(err.message);
        setLoading(false);
      });

      return unsubscribe;
    } catch (err) {
      setError(err.message);
      setLoading(false);
    }
  }, []);

  const handleDelete = async (photoId) => {
    if (!window.confirm('Are you sure you want to delete this photo?')) {
      return;
    }

    try {
      setDeleteError(null);
      await deleteDoc(doc(db, 'photos', photoId));
      setPhotos(photos.filter(p => p.id !== photoId));
      setSelectedPhoto(null);
    } catch (err) {
      setDeleteError(err.message);
    }
  };

  const handleFlag = async (photoId) => {
    if (!user) {
      alert('Please log in to report photos');
      return;
    }

    if (!window.confirm('Report this photo for inappropriate content?')) {
      return;
    }

    setFlagging(true);
    try {
      setDeleteError(null);
      await updateDoc(doc(db, 'photos', photoId), {
        flagged: true,
        flaggedAt: new Date().toISOString(),
        flaggedBy: user.email
      });
      setPhotos(photos.filter(p => p.id !== photoId));
      setSelectedPhoto(null);
      alert('Thank you! This photo has been reported and hidden pending review.');
    } catch (err) {
      setDeleteError(err.message);
    } finally {
      setFlagging(false);
    }
  };

  const formatDate = (dateString) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  if (loading) {
    return <div className="gallery-loading">Loading photos...</div>;
  }

  return (
    <div className="photo-gallery-container">
      <h2>Photo Gallery</h2>

      {error && <div className="error-message">{error}</div>}
      {deleteError && <div className="error-message">{deleteError}</div>}

      {photos.length === 0 ? (
        <div className="empty-gallery">
          <p>No photos yet. Upload your first photo!</p>
        </div>
      ) : (
        <>
          <div className="gallery-grid">
            {photos.map((photo) => (
              <div
                key={photo.id}
                className={`photo-card ${selectedPhoto?.id === photo.id ? 'selected' : ''}`}
                onClick={() => setSelectedPhoto(photo)}
              >
                <img src={photo.imageData} alt={photo.title} />
                <div className="photo-card-overlay">
                  <h3>{photo.title}</h3>
                  {photo.category && <span className="category-badge">{photo.category}</span>}
                </div>
              </div>
            ))}
          </div>

          {selectedPhoto && (
            <div className="photo-details">
              <div className="detail-image">
                <img src={selectedPhoto.imageData} alt={selectedPhoto.title} />
              </div>
              <div className="detail-info">
                <div className="detail-header">
                  <h3>{selectedPhoto.title}</h3>
                  {selectedPhoto.flagged && <span className="review-badge">📋 REVIEW</span>}
                </div>
                {selectedPhoto.description && (
                  <p className="description">{selectedPhoto.description}</p>
                )}
                <div className="photo-metadata">
                  {selectedPhoto.category && (
                    <p><strong>Category:</strong> {selectedPhoto.category}</p>
                  )}
                  <p><strong>Uploaded by:</strong> {selectedPhoto.uploadedBy}</p>
                  <p><strong>Date:</strong> {formatDate(selectedPhoto.uploadedAt)}</p>
                </div>
                <button
                  onClick={() => handleDelete(selectedPhoto.id)}
                  className="delete-btn"
                >
                  Delete Photo
                </button>
                <button
                  onClick={() => handleFlag(selectedPhoto.id)}
                  className="flag-btn"
                  disabled={flagging}
                >
                  {flagging ? 'Reporting...' : '⚠️ Report'}
                </button>
                <button
                  onClick={() => setSelectedPhoto(null)}
                  className="close-btn"
                >
                  Close
                </button>
              </div>
            </div>
          )}
        </>
      )}
    </div>
  );
}
