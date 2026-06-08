import { useContext } from "react";
import { Link, useLocation } from "react-router-dom";
import { AuthContext } from "../contexts/AuthContext";

const adminMenus = [
    { path: "/admin", label: "Dashboard", icon: "🏠" },
    { path: "/admin/users", label: "Users", icon: "👥" },
    { path: "/admin/couriers", label: "Couriers", icon: "🚴" },
    { path: "/admin/orders", label: "Orders", icon: "📦" },
    { path: "/admin/packages", label: "Packages", icon: "🗃️" },
    { path: "/admin/shipping-rates", label: "Shipping Rates", icon: "🚚" },
    { path: "/admin/tracking", label: "Tracking", icon: "📍" },
];

const courierMenus = [
    { path: "/courier", label: "Dashboard", icon: "🏠" },
];

export default function SidebarComp() {
    const { user } = useContext(AuthContext);
    const location = useLocation();

    const menus = user?.role === "admin" ? adminMenus : courierMenus;

    return (
        <div className="w-56 min-h-screen bg-white border-r border-sky-100 py-6 px-3 flex flex-col">
            <div className="text-xs text-sky-400 uppercase tracking-widest px-3 mb-3">
                Menu
            </div>
            {menus.map((menu) => {
                const isActive = location.pathname === menu.path;
                return (
                    <Link
                        key={menu.path}
                        to={menu.path}
                        className={`flex items-center gap-3 px-3 py-2.5 rounded-xl mb-1 text-sm font-medium transition ${isActive
                                ? "bg-sky-100 text-sky-700"
                                : "text-gray-500 hover:bg-sky-50 hover:text-sky-700"
                            }`}
                    >
                        <span className="text-base">{menu.icon}</span>
                        {menu.label}
                    </Link>
                );
            })}
        </div>
    );
}