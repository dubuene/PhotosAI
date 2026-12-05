import '../styles/Navigation.css';

export function Navigation({ currentPage, setCurrentPage, isAdmin }) {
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
      <button
        className={`nav-link review-link ${currentPage === 'review' ? 'active' : ''}`}
        onClick={() => setCurrentPage('review')}
      >
        📋 Review
      </button>
      {isAdmin && (
        <button
          className={`nav-link admin-link ${currentPage === 'admin' ? 'active' : ''}`}
          onClick={() => setCurrentPage('admin')}
        >
          📊 Admin
        </button>
      )}
    </nav>
  );
}
