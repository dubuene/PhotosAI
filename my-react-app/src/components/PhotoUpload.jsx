import { useState } from 'react';
import { useAuth } from '../hooks/useAuth';
import { useFirestore } from '../hooks/useFirestore';
import '../styles/PhotoUpload.css';

export function PhotoUpload() {
  const { user } = useAuth();
  const { addDocument, loading, error } = useFirestore('photos');
  const [preview, setPreview] = useState(null);
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [uploadError, setUploadError] = useState(null);

  const handleFileSelect = (e) => {
    const file = e.target.files[0];
    if (!file) return;

    if (!file.type.startsWith('image/')) {
      setUploadError('Please select an image file');
      return;
    }

    if (file.size > 5 * 1024 * 1024) {
      setUploadError('File size must be less than 5MB');
      return;
    }

    const reader = new FileReader();
    reader.onload = (event) => {
      setPreview(event.target.result);
      setUploadError(null);
    };
    reader.readAsDataURL(file);
  };

  const handleUpload = async (e) => {
    e.preventDefault();

    if (!user) {
      setUploadError('Please log in to upload photos');
      return;
    }

    if (!preview || !title.trim()) {
      setUploadError('Please select a photo and enter a title');
      return;
    }

    try {
      await addDocument({
        title: title.trim(),
        description: description.trim(),
        imageData: preview,
        uploadedBy: user.email,
        uploadedAt: new Date().toISOString()
      });

      setPreview(null);
      setTitle('');
      setDescription('');
      setUploadError(null);
      alert('Photo uploaded successfully!');
    } catch (err) {
      setUploadError(err.message);
    }
  };

  return (
    <div className="photo-upload-container">
      <h2>Upload Photo</h2>

      {!user && (
        <div className="warning">
          Please log in to upload photos
        </div>
      )}

      <form onSubmit={handleUpload}>
        <div className="form-group">
          <label htmlFor="photo-input">Select Photo:</label>
          <input
            id="photo-input"
            type="file"
            accept="image/*"
            onChange={handleFileSelect}
            disabled={!user || loading}
          />
        </div>

        {preview && (
          <div className="preview-container">
            <img src={preview} alt="Preview" className="preview-image" />
            <button
              type="button"
              onClick={() => setPreview(null)}
              className="clear-btn"
            >
              Clear Preview
            </button>
          </div>
        )}

        <div className="form-group">
          <label htmlFor="title">Title:</label>
          <input
            id="title"
            type="text"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="Enter photo title"
            disabled={!user || loading}
          />
        </div>

        <div className="form-group">
          <label htmlFor="description">Description:</label>
          <textarea
            id="description"
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder="Enter photo description (optional)"
            rows="4"
            disabled={!user || loading}
          />
        </div>

        {(uploadError || error) && (
          <div className="error-message">
            {uploadError || error}
          </div>
        )}

        <button
          type="submit"
          className="upload-btn"
          disabled={!user || loading || !preview}
        >
          {loading ? 'Uploading...' : 'Upload Photo'}
        </button>
      </form>
    </div>
  );
}
