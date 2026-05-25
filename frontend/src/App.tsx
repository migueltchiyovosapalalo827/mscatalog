import { Navigate, Route, Routes } from 'react-router-dom';
import { CatalogPublicPage } from './pages/CatalogPublicPage';
import { LoginPage } from './pages/LoginPage';
import { DashboardHomePage } from './pages/DashboardHomePage';
import { DashboardProductsPage } from './pages/DashboardProductsPage';
import { DashboardCategoriesPage } from './pages/DashboardCategoriesPage';
import { DashboardUsersPage } from './pages/DashboardUsersPage';
import { PrivateRoute } from './auth/PrivateRoute';
import { WebLayout } from './layout/WebLayout';

export default function App() {
  return (
    <Routes>
      <Route element={<WebLayout variant="public" />}>
        <Route path="/" element={<CatalogPublicPage />} />
        <Route path="/login" element={<LoginPage />} />
      </Route>

      <Route path="/dashboard" element={<PrivateRoute requiredRoles={['OPERATOR', 'ADMIN']} />}>
        <Route element={<WebLayout variant="dashboard" />}>
          <Route index element={<DashboardHomePage />} />
          <Route path="products" element={<DashboardProductsPage />} />
          <Route path="categories" element={<DashboardCategoriesPage />} />
          <Route path="users" element={<DashboardUsersPage />} />
        </Route>
      </Route>

      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}
