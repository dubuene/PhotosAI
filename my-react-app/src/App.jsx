import { useState } from 'react';
import { Login } from './components/Login'
import { Navigation } from './components/Navigation'
import { Hero } from './components/Hero'
import { PhotoUpload } from './components/PhotoUpload'
import { MultipleUpload } from './components/MultipleUpload'
import { PhotoGallery } from './components/PhotoGallery'
import { ReviewPhotos } from './components/ReviewPhotos'
import { AdminDashboard } from './components/AdminDashboard'
import { useAdmin } from './hooks/useAdmin'
import './styles/buttons.css'
import './App.css'

function App() {
  const [currentPage, setCurrentPage] = useState('upload');
  const { isAdmin } = useAdmin();

  return (
    <div className="app-container">
      <header className="app-header">
        <h1>📸 PhotosAI Gallery</h1>
        <div className="header-right">
          <Navigation currentPage={currentPage} setCurrentPage={setCurrentPage} isAdmin={isAdmin} />
          <Login />
        </div>
      </header>

      <main className="app-main">
        {currentPage !== 'admin' && currentPage !== 'review' && <Hero />}
        {currentPage === 'upload' && <PhotoUpload />}
        {currentPage === 'multiple' && <MultipleUpload />}
        {currentPage === 'gallery' && <PhotoGallery />}
        {currentPage === 'review' && <ReviewPhotos />}
        {currentPage === 'admin' && isAdmin && <AdminDashboard />}
      </main>

      <footer className="app-footer">
        <p>Built with React, Vite, and Firebase</p>
      </footer>
    </div>
  )
}

export default App
