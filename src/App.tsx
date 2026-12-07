import { Navigate, Route, Routes } from "react-router";
import "./App.css";
import { lazy, Suspense } from "react";

const AppLayout = lazy(() => import("./components/AppLayout"));
const Dashboard = lazy(() => import("./pages/dashboardPage"));
const Products = lazy(() => import("./pages/productPage"));
const Categories = lazy(() => import("./pages/categoriesPage"));
const Inventory = lazy(() => import("./pages/inventoryPage"));
const SalesOrders = lazy(() => import("./pages/salesOrdersPage"));
const Purchases = lazy(() => import("./pages/purchasesPage"));
const Suppliers = lazy(() => import("./pages/suppliersPage"));
const Customers = lazy(() => import("./pages/customersPage"));
const Reports = lazy(() => import("./pages/reportsPage"));
const Settings = lazy(() => import("./pages/settingsPage"));
const NotFound = lazy(() => import("./pages/notFoundPage"));


function App() {
  return (
    <>
      <Suspense fallback={<div>loading...</div>}></Suspense>
      <Routes>
        <Route element={<AppLayout />}>
          <Route index element={<Navigate to="/dashboard" replace />} />
          <Route path="/dashboard" element={<Dashboard />} />
          <Route path="/products" element={<Products />} />
          <Route path="/categories" element={<Categories />} />
          <Route path="/inventory" element={<Inventory />} />
          <Route path="/sales-orders" element={<SalesOrders />} />
          <Route path="/purchases" element={<Purchases />} />
          <Route path="/suppliers" element={<Suppliers />} />
          <Route path="/customers" element={<Customers />} />
          <Route path="/reports" element={<Reports />} />
          <Route path="/settings" element={<Settings />} />
          <Route path="*" element={<NotFound />} />
        </Route>
      </Routes>
    </>
  );
}

export default App;
