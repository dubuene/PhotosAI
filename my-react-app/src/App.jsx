import { useState } from 'react';
import { Login } from './components/Login'
import { Navigation } from './components/Navigation'
import { PhotoUpload } from './components/PhotoUpload'
import { MultipleUpload } from './components/MultipleUpload'
import { PhotoGallery } from './components/PhotoGallery'
import './App.css'

function App() {
  const [currentPage, setCurrentPage] = useState('upload');

  return (
    <div className="app-container">
      <header className="app-header">
        <h1>📸 PhotosAI Gallery</h1>
        <div className="header-right">
          <Navigation currentPage={currentPage} setCurrentPage={setCurrentPage} />
          <Login />
        </div>
      </header>

      <main className="app-main">
        {currentPage === 'upload' && <PhotoUpload />}
        {currentPage === 'multiple' && <MultipleUpload />}
        {currentPage === 'gallery' && <PhotoGallery />}
      </main>

      <footer className="app-footer">
        <p>Built with React, Vite, and Firebase</p>
      </footer>
    </div>
  )
}

export default App
