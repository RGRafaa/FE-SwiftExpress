import { createBrowserRouter } from "react-router-dom";
import App from "../App";
import Login from "../pages/login";
import CustomerHome from "../pages/customer/Home";
import CustomerOrders from "../pages/customer/Orders";
import CustomerTracking from "../pages/customer/Tracking";
import CustomerPayment from "../pages/customer/Payment";
import AdminDashboard from "../pages/admin/Dashboard";
import AdminUsers from "../pages/admin/Users";
import AdminCouriers from "../pages/admin/Couriers";
import AdminOrders from "../pages/admin/Orders";
import AdminPackages from "../pages/admin/Packages";
import AdminShippingRates from "../pages/admin/ShippingRates";
import AdminTracking from "../pages/admin/Tracking";
import CourierDashboard from "../pages/courier/Dashboard";
import { auth, authAdmin, authCourier } from "../middleware/auth";

export const router = createBrowserRouter([
    // public
    { path: "/", element: <App /> },
    { path: "/login", element: <Login /> },

    // customer
    { path: "/home", element: <CustomerHome />, loader: auth },
    { path: "/orders", element: <CustomerOrders />, loader: auth },
    { path: "/tracking", element: <CustomerTracking />, loader: auth },
    { path: "/payment", element: <CustomerPayment />, loader: auth },

    // admin
    { path: "/admin", element: <AdminDashboard />, loader: authAdmin },
    { path: "/admin/users", element: <AdminUsers />, loader: authAdmin },
    { path: "/admin/couriers", element: <AdminCouriers />, loader: authAdmin },
    { path: "/admin/orders", element: <AdminOrders />, loader: authAdmin },
    { path: "/admin/packages", element: <AdminPackages />, loader: authAdmin },
    { path: "/admin/shipping-rates", element: <AdminShippingRates />, loader: authAdmin },
    { path: "/admin/tracking", element: <AdminTracking />, loader: authAdmin },

    // courier
    { path: "/courier", element: <CourierDashboard />, loader: authCourier },
]);