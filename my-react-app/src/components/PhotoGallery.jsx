import { useState, useEffect } from 'react';
import { useFirestore } from '../hooks/useFirestore';
import { deleteDoc, doc } from 'firebase/firestore';
import { db } from '../firebase';
import '../styles/PhotoGallery.css';

export function PhotoGallery() {
  const { getDocuments, loading, error } = useFirestore('photos');
  const [photos, setPhotos] = useState([]);
  const [deleteError, setDeleteError] = useState(null);
  const [selectedPhoto, setSelectedPhoto] = useState(null);

  useEffect(() => {
    loadPhotos();
  }, []);

  const loadPhotos = async () => {
    try {
      const docs = await getDocuments();
      setPhotos(docs.sort((a, b) =>
        new Date(b.uploadedAt) - new Date(a.uploadedAt)
      ));
    } catch (err) {
      console.error('Error loading photos:', err);
    }
  };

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
                <h3>{selectedPhoto.title}</h3>
                {selectedPhoto.description && (
                  <p className="description">{selectedPhoto.description}</p>
                )}
                <div className="photo-metadata">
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
