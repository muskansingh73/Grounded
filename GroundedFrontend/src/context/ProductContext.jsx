import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { api } from '../api.js';
import { useAuth } from './AuthContext.jsx';

const ProductContext = createContext(null);

// Products now live on the server (MongoDB).
//   products     what the shop shows (only products switched on)
//   allProducts  admin only: includes hidden products
export function ProductProvider({ children }) {
  const { isAdmin } = useAuth();
  const [products, setProducts] = useState([]);
  const [allProducts, setAllProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [adminLoading, setAdminLoading] = useState(false);
  const [error, setError] = useState('');

  const loadShop = useCallback(async () => {
    try {
      const data = await api.get('/api/products');
      setProducts(data.products);
      setError('');
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, []);

  const loadAdmin = useCallback(async () => {
    if (!isAdmin) {
      setAllProducts([]);
      return;
    }
    setAdminLoading(true);
    try {
      const data = await api.get('/api/admin/products');
      setAllProducts(data.products);
    } catch {
      setAllProducts([]);
    } finally {
      setAdminLoading(false);
    }
  }, [isAdmin]);

  useEffect(() => {
    loadShop();
  }, [loadShop]);

  useEffect(() => {
    loadAdmin();
  }, [loadAdmin]);

  const reload = useCallback(() => Promise.all([loadShop(), loadAdmin()]), [loadShop, loadAdmin]);

  // ---------- Admin actions (they refresh the shop afterwards) ----------
  async function addProduct(data) {
    const { product } = await api.post('/api/admin/products', data);
    await reload();
    return product;
  }

  async function updateProduct(id, patch) {
    const { product } = await api.patch(`/api/admin/products/${id}`, patch);
    await reload();
    return product;
  }

  async function deleteProduct(id) {
    await api.delete(`/api/admin/products/${id}`);
    await reload();
  }

  // Sends the photo to the server and returns its address (like /uploads/abc.webp).
  async function uploadPhoto(file) {
    const form = new FormData();
    form.append('image', file);
    const { url } = await api.upload('/api/admin/uploads', form);
    return url;
  }

  const categories = useMemo(() => [...new Set(products.map((p) => p.type))], [products]);
  const allCategories = useMemo(() => [...new Set(allProducts.map((p) => p.type))], [allProducts]);

  const value = {
    products,
    categories,
    allProducts,
    allCategories,
    loading,
    adminLoading,
    error,
    reload,
    addProduct,
    updateProduct,
    deleteProduct,
    uploadPhoto,
  };

  return <ProductContext.Provider value={value}>{children}</ProductContext.Provider>;
}

export function useProducts() {
  const ctx = useContext(ProductContext);
  if (!ctx) throw new Error('useProducts must be used inside a ProductProvider');
  return ctx;
}