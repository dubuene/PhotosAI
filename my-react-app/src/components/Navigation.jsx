import { useState } from 'react';
import '../styles/Navigation.css';

export function Navigation({ currentPage, setCurrentPage }) {
  return (
    <nav className="navigation">
      <button
        className={`nav-link ${currentPage === 'upload' ? 'active' : ''}`}
        onClick={() => setCurrentPage('upload')}
      >
        📸 Single Image
      </button>
      <button
        className={`nav-link ${currentPage === 'multiple' ? 'active' : ''}`}
        onClick={() => setCurrentPage('multiple')}
      >
        📁 Multiple Upload
      </button>
      <button
        className={`nav-link ${currentPage === 'gallery' ? 'active' : ''}`}
        onClick={() => setCurrentPage('gallery')}
      >
        🖼️ Gallery
      </button>
    </nav>
  );
}
