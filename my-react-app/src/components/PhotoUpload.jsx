import { useState } from 'react';
import { useAuth } from '../hooks/useAuth';
import { useFirestore } from '../hooks/useFirestore';
import { compressImage } from '../utils/imageCompression';
import '../styles/PhotoUpload.css';

export function PhotoUpload() {
  const { user } = useAuth();
  const { addDocument, loading, error } = useFirestore('photos');
  const [preview, setPreview] = useState(null);
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [category, setCategory] = useState('Personal Digital');
  const [uploadError, setUploadError] = useState(null);
  const [dragActive, setDragActive] = useState(false);

  const categories = [
    { value: 'Midjourney', label: 'Midjourney', icon: '/midjourney.jpg' },
    { value: 'Leonardo', label: 'Leonardo', icon: '/leonardo.png' },
    { value: 'Personal Digital', label: 'Digital', icon: '/camera.svg' }
  ];

  const processFile = async (file) => {
    if (!file) return;

    if (!file.type.startsWith('image/')) {
      setUploadError('Please select an image file');
      return;
    }

    if (file.size > 5 * 1024 * 1024) {
      setUploadError('File size must be less than 5MB');
      return;
    }

    try {
      const compressedImage = await compressImage(file);
      setPreview(compressedImage);
      setUploadError(null);
    } catch (err) {
      setUploadError('Error processing image. Please try again.');
    }
  };

  const handleFileSelect = async (e) => {
    const file = e.target.files[0];
    await processFile(file);
  };

  const handleDrag = (e) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === 'dragenter' || e.type === 'dragover') {
      setDragActive(true);
    } else if (e.type === 'dragleave') {
      setDragActive(false);
    }
  };

  const handleDrop = async (e) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);

    const file = e.dataTransfer.files[0];
    await processFile(file);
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
        category: category,
        imageData: preview,
        uploadedBy: user.email,
        uploadedAt: new Date().toISOString()
      });

      setPreview(null);
      setTitle('');
      setDescription('');
      setCategory('Personal Digital');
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
        <div
          className={`drag-drop-zone ${dragActive ? 'active' : ''}`}
          onDragEnter={handleDrag}
          onDragLeave={handleDrag}
          onDragOver={handleDrag}
          onDrop={handleDrop}
        >
          <svg className="upload-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor">
            <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"></path>
            <polyline points="17 8 12 3 7 8"></polyline>
            <line x1="12" y1="3" x2="12" y2="15"></line>
          </svg>
          <h3>Drag and drop your photo here</h3>
          <p>or</p>
          <label htmlFor="photo-input" className="file-input-label">
            Click to browse
          </label>
          <input
            id="photo-input"
            type="file"
            accept="image/*"
            onChange={handleFileSelect}
            disabled={!user || loading}
            className="hidden-input"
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

        <div className="category-section">
          <label>Category:</label>
          <div className="category-buttons">
            {categories.map(cat => (
              <button
                key={cat.value}
                type="button"
                className={`category-btn ${category === cat.value ? 'active' : ''}`}
                onClick={() => setCategory(cat.value)}
                disabled={!user || loading}
              >
                {cat.icon && (
                  <img src={cat.icon} alt={cat.label} className="category-icon" />
                )}
                <span className="category-label">{cat.label}</span>
              </button>
            ))}
          </div>
        </div>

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
