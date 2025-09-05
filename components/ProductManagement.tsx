import React, { useState, useEffect } from 'react';
import { Plus, RefreshCw } from 'lucide-react';
import ProductDisplay from './ProductDisplay';
import AddProductForm from './AddProductForm';
import axios from 'axios';

interface Product {
  _id: string;
  name: string;
  category: string;
  description: string;
  imageUrl: string;
  detailImageUrl: string;
  features: string[];
  price: string;
  viewCount: number;
  interestCount: number;
  isActive: boolean;
  createdAt: string;
}

interface ProductManagementProps {
  title?: string;
}

const ProductManagement: React.FC<ProductManagementProps> = ({ title = "Manage Products" }) => {
  const [showAddForm, setShowAddForm] = useState(false);
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [refreshTrigger, setRefreshTrigger] = useState(0);

  useEffect(() => {
    const fetchProducts = async () => {
      try {
        setLoading(true);
        const userInfo = localStorage.getItem('userInfo');
        if (!userInfo) {
          throw new Error('Authentication required');
        }

        const { token } = JSON.parse(userInfo);
        const response = await axios.get('/api/products', {
          headers: { Authorization: `Bearer ${token}` }
        });

        // Ensure we're setting an array of products, not objects
        const productsData = response.data.products || [];
        console.log('Products fetched:', productsData);
        setProducts(Array.isArray(productsData) ? productsData : []);
        setError(null);
      } catch (err: any) {
        console.error('Error fetching products:', err);
        setError(err.message || 'Failed to fetch products');
      } finally {
        setLoading(false);
      }
    };

    fetchProducts();
  }, [refreshTrigger]);

  const handleAddSuccess = () => {
    setShowAddForm(false);
    setRefreshTrigger(prev => prev + 1); // Trigger a refresh
  };

  const handleRefresh = () => {
    setRefreshTrigger(prev => prev + 1);
  };

  if (loading) {
    return (
      <div className="bg-gray-50 p-6 rounded-lg">
        <div className="flex justify-center items-center h-64">
          <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-blue-500"></div>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="bg-gray-50 p-6 rounded-lg">
        <div className="bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded">
          <p>Error: {error}</p>
          <button
            onClick={handleRefresh}
            className="mt-2 px-4 py-2 bg-red-600 text-white rounded hover:bg-red-700"
          >
            Try Again
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="bg-gray-50 p-6 rounded-lg">
      <div className="flex justify-between items-center mb-6">
        <h2 className="text-2xl font-bold text-gray-800">{title}</h2>
        <div className="flex space-x-2">
          <button
            onClick={handleRefresh}
            className="p-2 text-gray-600 hover:text-gray-800 rounded-full hover:bg-gray-100 transition-colors"
            title="Refresh products"
          >
            <RefreshCw size={20} />
          </button>
          <button
            onClick={() => setShowAddForm(true)}
            className="flex items-center px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 transition-colors"
          >
            <Plus size={18} className="mr-1" />
            Add Product
          </button>
        </div>
      </div>

      {showAddForm ? (
        <AddProductForm 
          onSuccess={handleAddSuccess} 
          onCancel={() => setShowAddForm(false)} 
        />
      ) : (
        <div className="bg-white rounded-lg shadow-lg">
          <ProductDisplay 
            title="Your Products" 
            showLikes={true} 
            showActions={true} 
            products={products} 
          />
        </div>
      )}
    </div>
  );
};

export default ProductManagement;