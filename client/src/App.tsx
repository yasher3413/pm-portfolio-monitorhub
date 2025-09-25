import React from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import { Provider } from 'react-redux';
import { store } from './store/store';

// Simple placeholder components
const Navbar = () => (
  <nav className="bg-white shadow-lg border-b border-gray-200">
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
      <div className="flex justify-between items-center h-16">
        <h1 className="text-2xl font-bold text-blue-600">MonitorHub</h1>
        <div className="flex items-center space-x-4">
          <a href="/search" className="text-gray-700 hover:text-blue-600">Browse</a>
          <a href="/api/auth/google" className="bg-blue-600 text-white px-4 py-2 rounded">Sign In</a>
        </div>
      </div>
    </div>
  </nav>
);

const Footer = () => (
  <footer className="bg-gray-800 text-white py-8">
    <div className="max-w-7xl mx-auto px-4 text-center">
      <p>© 2024 MonitorHub. All rights reserved.</p>
    </div>
  </footer>
);

const HomePage = () => (
  <div className="min-h-screen bg-gray-50">
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
      <div className="text-center">
        <h1 className="text-4xl font-bold text-gray-900 mb-6">
          Find Your Perfect Monitor
        </h1>
        <p className="text-xl text-gray-600 mb-8">
          Compare prices, read reviews, and discover the best deals from top retailers
        </p>
        <a
          href="/search"
          className="inline-block bg-blue-600 text-white px-8 py-3 rounded-lg font-semibold text-lg hover:bg-blue-700"
        >
          Browse Monitors
        </a>
      </div>
    </div>
  </div>
);

const SearchPage = () => (
  <div className="min-h-screen bg-gray-50">
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <h1 className="text-3xl font-bold text-gray-900 mb-8">Search Monitors</h1>
      <p className="text-gray-600">Search functionality coming soon...</p>
    </div>
  </div>
);

const ProductDetailPage = () => (
  <div className="min-h-screen bg-gray-50">
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <h1 className="text-3xl font-bold text-gray-900 mb-8">Product Details</h1>
      <p className="text-gray-600">Product details coming soon...</p>
    </div>
  </div>
);

const ProfilePage = () => (
  <div className="min-h-screen bg-gray-50">
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <h1 className="text-3xl font-bold text-gray-900 mb-8">Profile</h1>
      <p className="text-gray-600">Profile page coming soon...</p>
    </div>
  </div>
);

const FavoritesPage = () => (
  <div className="min-h-screen bg-gray-50">
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <h1 className="text-3xl font-bold text-gray-900 mb-8">Favorites</h1>
      <p className="text-gray-600">Favorites page coming soon...</p>
    </div>
  </div>
);

const AuthCallbackPage = () => (
  <div className="min-h-screen bg-gray-50 flex items-center justify-center">
    <div className="text-center">
      <h1 className="text-2xl font-bold text-gray-900 mb-4">Signing you in...</h1>
      <p className="text-gray-600">Please wait while we complete your sign-in.</p>
    </div>
  </div>
);

function App() {
  return (
    <Provider store={store}>
      <Router>
        <div className="min-h-screen bg-gray-50 flex flex-col">
          <Navbar />
          
          <main className="flex-grow">
            <Routes>
              <Route path="/" element={<HomePage />} />
              <Route path="/search" element={<SearchPage />} />
              <Route path="/product/:id" element={<ProductDetailPage />} />
              <Route path="/profile" element={<ProfilePage />} />
              <Route path="/favorites" element={<FavoritesPage />} />
              <Route path="/auth/callback" element={<AuthCallbackPage />} />
            </Routes>
          </main>
          
          <Footer />
        </div>
      </Router>
    </Provider>
  );
}

export default App;