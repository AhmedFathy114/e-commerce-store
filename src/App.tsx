import { Navigate, Route, Routes } from "react-router";
import { Toaster } from "react-hot-toast";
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
const Login = lazy(() => import("./pages/loginPage"));
const NotFound = lazy(() => import("./pages/notFoundPage"));


function App() {
  return (
    <>
      <Toaster
        position="top-center"
        gutter={10}
        toastOptions={{
          duration: 3000,
          style: {
            fontSize: "14px",
            borderRadius: "10px",
            border: "1px solid #e2e8f0",
            background: "#ffffff",
            color: "#0f172a",
            padding: "10px 14px",
            boxShadow: "0 4px 12px rgba(15, 23, 42, 0.08)",
          },
        }}
      />
      <Suspense fallback={<div>loading...</div>}></Suspense>
      <Routes>
        <Route path="/login" element={<Login />} />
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
