import { Routes, Route } from 'react-router-dom';
import AdminLayout from './AdminLayout.jsx';
import AdminDashboard from './AdminDashboard.jsx';
import AdminOrders from './AdminOrders.jsx';
import AdminOrderDetail from './AdminOrderDetail.jsx';
import AdminAddOrder from './AdminAddOrder.jsx';
import AdminProducts from './AdminProducts.jsx';
import { AdminProductNew, AdminProductEdit } from './AdminProductForm.jsx';
import AdminSeo from './AdminSeo.jsx';

export default function AdminRoutes() {
  return (
    <Routes>
      <Route path="/admin" element={<AdminLayout />}>
        <Route index element={<AdminDashboard />} />
        <Route path="orders" element={<AdminOrders />} />
        <Route path="orders/new" element={<AdminAddOrder />} />
        <Route path="orders/:orderId" element={<AdminOrderDetail />} />
        <Route path="products" element={<AdminProducts />} />
        <Route path="products/new" element={<AdminProductNew />} />
        <Route path="products/:productId/edit" element={<AdminProductEdit />} />
        <Route path="seo" element={<AdminSeo />} />
      </Route>
    </Routes>
  );
}