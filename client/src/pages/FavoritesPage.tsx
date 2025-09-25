import React from 'react';
import { useSelector } from 'react-redux';
import { RootState } from '../store/store';
import { ProductCard } from '../components/ProductCard';
import { HeartIcon } from '@heroicons/react/24/outline';

const FavoritesPage: React.FC = () => {
  const { items: favorites } = useSelector((state: RootState) => state.favorites);

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900 mb-2">Favorite Products</h1>
          <p className="text-gray-600">
            {favorites.length} {favorites.length === 1 ? 'product' : 'products'} saved
          </p>
        </div>

        {favorites.length === 0 ? (
          <div className="text-center py-16">
            <HeartIcon className="h-16 w-16 text-gray-400 mx-auto mb-4" />
            <h2 className="text-xl font-semibold text-gray-900 mb-2">No favorites yet</h2>
            <p className="text-gray-600 mb-8 max-w-md mx-auto">
              Start browsing monitors and save the ones you like to see them here.
            </p>
            <a
              href="/search"
              className="btn-primary"
            >
              Browse Products
            </a>
          </div>
        ) : (
          <div className="product-grid">
            {favorites.map((product) => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default FavoritesPage;
