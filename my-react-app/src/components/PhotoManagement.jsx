import { useState, useEffect } from 'react';
import { collection, onSnapshot, query, orderBy, updateDoc, deleteDoc, doc } from 'firebase/firestore';
import { db } from '../firebase';
import '../styles/PhotoManagement.css';

export function PhotoManagement() {
  const [allPhotos, setAllPhotos] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filterType, setFilterType] = useState('all'); // 'all', 'flagged', 'approved'
  const [selectedPhoto, setSelectedPhoto] = useState(null);
  const [editMode, setEditMode] = useState(false);
  const [editTitle, setEditTitle] = useState('');
  const [editDescription, setEditDescription] = useState('');
  const [updating, setUpdating] = useState(false);

  useEffect(() => {
    const unsubscribe = onSnapshot(
      query(collection(db, 'photos'), orderBy('uploadedAt', 'desc')),
      (snapshot) => {
        const photos = snapshot.docs.map(doc => ({
          id: doc.id,
          ...doc.data()
        }));
        setAllPhotos(photos);
        setLoading(false);
      }
    );

    return unsubscribe;
  }, []);

  const getFilteredPhotos = () => {
    if (filterType === 'flagged') {
      return allPhotos.filter(p => p.flagged);
    } else if (filterType === 'approved') {
      return allPhotos.filter(p => !p.flagged);
    }
    return allPhotos;
  };

  const handleFlag = async (photoId) => {
    if (!window.confirm('Flag this photo for review?')) return;

    setUpdating(true);
    try {
      await updateDoc(doc(db, 'photos', photoId), {
        flagged: true,
        flaggedAt: new Date().toISOString()
      });
      setSelectedPhoto(null);
    } catch (err) {
      alert('Error flagging photo: ' + err.message);
    } finally {
      setUpdating(false);
    }
  };

  const handleUnflag = async (photoId) => {
    if (!window.confirm('Approve this photo?')) return;

    setUpdating(true);
    try {
      await updateDoc(doc(db, 'photos', photoId), {
        flagged: false,
        flaggedAt: null
      });
      setSelectedPhoto(null);
    } catch (err) {
      alert('Error approving photo: ' + err.message);
    } finally {
      setUpdating(false);
    }
  };

  const handleDelete = async (photoId) => {
    if (!window.confirm('Delete this photo permanently?')) return;

    setUpdating(true);
    try {
      await deleteDoc(doc(db, 'photos', photoId));
      setSelectedPhoto(null);
    } catch (err) {
      alert('Error deleting photo: ' + err.message);
    } finally {
      setUpdating(false);
    }
  };

  const handleEditSave = async () => {
    if (!selectedPhoto) return;

    setUpdating(true);
    try {
      await updateDoc(doc(db, 'photos', selectedPhoto.id), {
        title: editTitle,
        description: editDescription
      });
      setEditMode(false);
      setSelectedPhoto(null);
    } catch (err) {
      alert('Error updating photo: ' + err.message);
    } finally {
      setUpdating(false);
    }
  };

  const openPhoto = (photo) => {
    setSelectedPhoto(photo);
    setEditTitle(photo.title);
    setEditDescription(photo.description || '');
    setEditMode(false);
  };

  const filteredPhotos = getFilteredPhotos();
  const flaggedCount = allPhotos.filter(p => p.flagged).length;

  if (loading) {
    return <div className="loading">Loading photos...</div>;
  }

  return (
    <div className="photo-management">
      <h2>📸 Photo Management</h2>

      {/* Filter Tabs */}
      <div className="filter-tabs">
        <button
          className={`tab ${filterType === 'all' ? 'active' : ''}`}
          onClick={() => setFilterType('all')}
        >
          All Photos ({allPhotos.length})
        </button>
        <button
          className={`tab ${filterType === 'approved' ? 'active' : ''}`}
          onClick={() => setFilterType('approved')}
        >
          Approved ({allPhotos.filter(p => !p.flagged).length})
        </button>
        <button
          className={`tab warning ${filterType === 'flagged' ? 'active' : ''}`}
          onClick={() => setFilterType('flagged')}
        >
          ⚠️ Flagged ({flaggedCount})
        </button>
      </div>

      {/* Photos Grid */}
      <div className="photos-grid">
        {filteredPhotos.length === 0 ? (
          <div className="empty-state">
            {filterType === 'flagged' ? 'No flagged photos' : 'No photos to manage'}
          </div>
        ) : (
          filteredPhotos.map((photo) => (
            <div
              key={photo.id}
              className={`photo-card ${photo.flagged ? 'flagged' : ''}`}
              onClick={() => openPhoto(photo)}
            >
              <img src={photo.imageData} alt={photo.title} />
              <div className="photo-overlay">
                <h4>{photo.title}</h4>
                {photo.flagged && <span className="flag-badge">⚠️ FLAGGED</span>}
              </div>
            </div>
          ))
        )}
      </div>

      {/* Detail Modal */}
      {selectedPhoto && (
        <div className="modal-overlay" onClick={() => setSelectedPhoto(null)}>
          <div className="modal-content" onClick={(e) => e.stopPropagation()}>
            <button className="close-btn" onClick={() => setSelectedPhoto(null)}>✕</button>

            <div className="modal-grid">
              <div className="modal-image">
                <img src={selectedPhoto.imageData} alt={selectedPhoto.title} />
                {selectedPhoto.flagged && (
                  <div className="flagged-badge">⚠️ FLAGGED FOR REVIEW</div>
                )}
              </div>

              <div className="modal-details">
                {!editMode ? (
                  <>
                    <div className="detail-section">
                      <label>Title:</label>
                      <p>{selectedPhoto.title}</p>
                    </div>

                    <div className="detail-section">
                      <label>Description:</label>
                      <p>{selectedPhoto.description || '(No description)'}</p>
                    </div>

                    <div className="detail-section">
                      <label>Uploaded by:</label>
                      <p>{selectedPhoto.uploadedBy}</p>
                    </div>

                    <div className="detail-section">
                      <label>Date:</label>
                      <p>{new Date(selectedPhoto.uploadedAt).toLocaleString()}</p>
                    </div>

                    <div className="action-buttons">
                      <button
                        className="btn-edit"
                        onClick={() => setEditMode(true)}
                        disabled={updating}
                      >
                        ✏️ Edit
                      </button>
                      {selectedPhoto.flagged ? (
                        <button
                          className="btn-approve"
                          onClick={() => handleUnflag(selectedPhoto.id)}
                          disabled={updating}
                        >
                          ✓ Approve
                        </button>
                      ) : (
                        <button
                          className="btn-flag"
                          onClick={() => handleFlag(selectedPhoto.id)}
                          disabled={updating}
                        >
                          ⚠️ Flag
                        </button>
                      )}
                      <button
                        className="btn-delete"
                        onClick={() => handleDelete(selectedPhoto.id)}
                        disabled={updating}
                      >
                        🗑️ Delete
                      </button>
                    </div>
                  </>
                ) : (
                  <>
                    <div className="edit-section">
                      <label>Title:</label>
                      <input
                        type="text"
                        value={editTitle}
                        onChange={(e) => setEditTitle(e.target.value)}
                        disabled={updating}
                      />
                    </div>

                    <div className="edit-section">
                      <label>Description:</label>
                      <textarea
                        value={editDescription}
                        onChange={(e) => setEditDescription(e.target.value)}
                        rows="4"
                        disabled={updating}
                      />
                    </div>

                    <div className="edit-buttons">
                      <button
                        className="btn-save"
                        onClick={handleEditSave}
                        disabled={updating}
                      >
                        {updating ? 'Saving...' : 'Save Changes'}
                      </button>
                      <button
                        className="btn-cancel"
                        onClick={() => setEditMode(false)}
                        disabled={updating}
                      >
                        Cancel
                      </button>
                    </div>
                  </>
                )}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
