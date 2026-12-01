import { useState } from 'react';
import { useAuth } from '../hooks/useAuth';
import { useFirestore } from '../hooks/useFirestore';
import { compressImage } from '../utils/imageCompression';
import '../styles/MultipleUpload.css';

export function MultipleUpload() {
  const { user } = useAuth();
  const { addDocument, loading } = useFirestore('photos');
  const [files, setFiles] = useState([]);
  const [dragActive, setDragActive] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [uploadError, setUploadError] = useState(null);
  const [defaultCategory, setDefaultCategory] = useState('Personal Digital');

  const categories = [
    { value: 'Midjourney', label: 'Midjourney', icon: '/midjourney.jpg' },
    { value: 'Leonardo', label: 'Leonardo', icon: '/leonardo.png' },
    { value: 'Personal Digital', label: 'Digital', icon: '/camera.svg' }
  ];

  const validateFile = (file) => {
    if (!file.type.startsWith('image/')) {
      return 'File is not an image';
    }
    if (file.size > 5 * 1024 * 1024) {
      return 'File size must be less than 5MB';
    }
    return null;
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

  const processFiles = async (fileList) => {
    const validFiles = [];
    const errors = [];

    for (let i = 0; i < fileList.length; i++) {
      const file = fileList[i];
      const error = validateFile(file);

      if (error) {
        errors.push(`${file.name}: ${error}`);
      } else {
        validFiles.push(file);
      }
    }

    if (errors.length > 0) {
      setUploadError(errors.join(', '));
    }

    const newFiles = [];

    for (const file of validFiles) {
      try {
        const compressedImage = await compressImage(file);

        newFiles.push({
          id: Math.random(),
          name: file.name,
          imageData: compressedImage,
          title: file.name.replace(/\.[^/.]+$/, ''),
          description: '',
          category: defaultCategory
        });
      } catch (err) {
        console.error(`Error processing ${file.name}:`, err);
      }
    }

    setFiles(prev => [...prev, ...newFiles]);
  };

  const handleDrop = async (e) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);
    setUploadError(null);
    await processFiles(e.dataTransfer.files);
  };

  const handleFileSelect = async (e) => {
    setUploadError(null);
    await processFiles(e.target.files);
  };

  const removeFile = (id) => {
    setFiles(files.filter(f => f.id !== id));
  };

  const updateFile = (id, field, value) => {
    setFiles(files.map(f =>
      f.id === id ? { ...f, [field]: value } : f
    ));
  };

  const handleUploadAll = async () => {
    if (files.length === 0) {
      setUploadError('Please select photos to upload');
      return;
    }

    if (!user) {
      setUploadError('Please log in to upload photos');
      return;
    }

    setUploading(true);
    setUploadError(null);

    let successCount = 0;
    let failureCount = 0;

    for (const file of files) {
      try {
        await addDocument({
          title: file.title.trim() || file.name,
          description: file.description.trim(),
          category: file.category,
          imageData: file.imageData,
          uploadedBy: user.email,
          uploadedAt: new Date().toISOString()
        });
        successCount++;
      } catch (err) {
        console.error(`Failed to upload ${file.name}:`, err);
        failureCount++;
      }
    }

    setUploading(false);

    if (successCount > 0) {
      alert(`${successCount} photo(s) uploaded successfully!`);
      setFiles([]);
    }

    if (failureCount > 0) {
      setUploadError(`Failed to upload ${failureCount} photo(s). Please try again.`);
    }
  };

  return (
    <div className="multiple-upload-container">
      <h2>Upload Multiple Photos</h2>

      {!user && (
        <div className="warning">
          Please log in to upload photos
        </div>
      )}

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
        <h3>Drag and drop multiple photos here</h3>
        <p>or</p>
        <label htmlFor="multiple-input" className="file-input-label">
          Click to browse
        </label>
        <input
          id="multiple-input"
          type="file"
          accept="image/*"
          multiple
          onChange={handleFileSelect}
          disabled={!user || uploading}
          className="hidden-input"
        />
      </div>

      {uploadError && (
        <div className="error-message">
          {uploadError}
        </div>
      )}

      {/* Category Selection */}
      <div className="category-section">
        <label>Default Category for All Photos:</label>
        <div className="category-buttons">
          {categories.map(cat => (
            <button
              key={cat.value}
              type="button"
              className={`category-btn ${defaultCategory === cat.value ? 'active' : ''}`}
              onClick={() => setDefaultCategory(cat.value)}
              disabled={!user || uploading}
            >
              {cat.icon && (
                <img src={cat.icon} alt={cat.label} className="category-icon" />
              )}
              <span className="category-label">{cat.label}</span>
            </button>
          ))}
        </div>
      </div>

      {files.length > 0 && (
        <div className="files-list">
          <h3>Selected Photos ({files.length})</h3>
          <div className="file-items">
            {files.map((file) => (
              <div key={file.id} className="file-item">
                <img src={file.imageData} alt={file.name} className="file-thumbnail" />
                <div className="file-details">
                  <input
                    type="text"
                    value={file.title}
                    onChange={(e) => updateFile(file.id, 'title', e.target.value)}
                    placeholder="Photo title"
                    disabled={uploading}
                  />
                  <textarea
                    value={file.description}
                    onChange={(e) => updateFile(file.id, 'description', e.target.value)}
                    placeholder="Description (optional)"
                    rows="2"
                    disabled={uploading}
                  />
                </div>
                <button
                  type="button"
                  className="remove-btn"
                  onClick={() => removeFile(file.id)}
                  disabled={uploading}
                >
                  ✕
                </button>
              </div>
            ))}
          </div>
        </div>
      )}

      <div className="action-buttons">
        {files.length > 0 && (
          <button
            onClick={() => setFiles([])}
            className="clear-all-btn"
            disabled={uploading}
          >
            Clear All
          </button>
        )}
        <button
          onClick={handleUploadAll}
          className="upload-all-btn"
          disabled={!user || uploading || files.length === 0}
        >
          {uploading ? `Uploading ${files.length} photos...` : `Upload ${files.length} Photo${files.length !== 1 ? 's' : ''}`}
        </button>
      </div>
    </div>
  );
}
