import { Login } from './components/Login'
import { PhotoUpload } from './components/PhotoUpload'
import { PhotoGallery } from './components/PhotoGallery'
import './App.css'

function App() {
  return (
    <div className="app-container">
      <header className="app-header">
        <h1>📸 PhotosAI Gallery</h1>
        <Login />
      </header>

      <main className="app-main">
        <PhotoUpload />
        <PhotoGallery />
      </main>

      <footer className="app-footer">
        <p>Built with React, Vite, and Firebase</p>
      </footer>
    </div>
  )
}

export default App
