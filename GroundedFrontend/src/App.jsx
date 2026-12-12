import { useLocation } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext.jsx';
import { ProductProvider } from './context/ProductContext.jsx';
import { CartProvider } from './context/CartContext.jsx';
import { OrderProvider } from './context/OrderContext.jsx';
import { SeoProvider } from './context/SeoContext.jsx';
import SeoHead from './components/SeoHead.jsx';
import SiteShell from './SiteShell.jsx';
import AdminRoutes from './admin/AdminRoutes.jsx';

export default function App() {
  const { pathname } = useLocation();
  const isAdmin = pathname.startsWith('/admin');

  return (
    <SeoProvider>
      <AuthProvider>
        <ProductProvider>
          <CartProvider>
            <OrderProvider>
              <SeoHead />
              {isAdmin ? <AdminRoutes /> : <SiteShell />}
            </OrderProvider>
          </CartProvider>
        </ProductProvider>
      </AuthProvider>
    </SeoProvider>
  );
}