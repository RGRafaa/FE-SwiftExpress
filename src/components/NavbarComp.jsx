import { useContext, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { Dropdown, DropdownHeader, DropdownItem, DropdownDivider, Avatar } from "flowbite-react";
import { AuthContext } from "../contexts/AuthContext";

export default function NavbarComp() {
    const { isLogin, user, logout } = useContext(AuthContext);
    const navigate = useNavigate();
    const [menuOpen, setMenuOpen] = useState(false);

    function handleLogout() {
        logout();
        navigate("/login");
    }

    function getDashboardLink() {
        if (user?.role === "admin") return "/admin";
        if (user?.role === "courier") return "/courier";
        return "/home";
    }

    return (
        <nav className="bg-sky-700 px-6 py-3">
            <div className="flex items-center justify-between">
                {/* Logo */}
                <Link to="/" className="text-white text-xl font-bold tracking-wide">
                    SwiftExpress
                </Link>

                {/* Desktop links */}
                <div className="hidden md:flex items-center gap-6">
                    {isLogin && user?.role === "customer" && (
                        <>
                            <Link to="/home" className="text-sky-100 hover:text-white text-sm">Home</Link>
                            <Link to="/orders" className="text-sky-100 hover:text-white text-sm">Orders</Link>
                            <Link to="/tracking" className="text-sky-100 hover:text-white text-sm">Tracking</Link>
                            <Link to="/payment" className="text-sky-100 hover:text-white text-sm">Payment</Link>
                        </>
                    )}
                    {isLogin && (user?.role === "admin" || user?.role === "courier") && (
                        <Link to={getDashboardLink()} className="text-sky-100 hover:text-white text-sm">
                            Dashboard
                        </Link>
                    )}
                </div>

                {/* Right side */}
                <div className="flex items-center gap-3">
                    {isLogin ? (
                        <Dropdown
                            arrowIcon={false}
                            inline
                            label={
                                <Avatar
                                    placeholderInitials={user?.name?.charAt(0).toUpperCase() || "U"}
                                    rounded
                                    className="cursor-pointer"
                                />
                            }
                        >
                            <DropdownHeader>
                                <span className="block text-sm font-semibold">{user?.name}</span>
                                <span className="block text-xs text-gray-500">{user?.email}</span>
                                <span className="block text-xs text-sky-600 capitalize mt-1">{user?.role}</span>
                            </DropdownHeader>
                            <DropdownItem as={Link} to={getDashboardLink()}>
                                Dashboard
                            </DropdownItem>
                            <DropdownDivider />
                            <DropdownItem onClick={handleLogout} className="text-red-500">
                                Logout
                            </DropdownItem>
                        </Dropdown>
                    ) : (
                        <Link to="/login">
                            <button className="border border-white text-white text-sm font-medium rounded-lg px-4 py-1.5 hover:bg-white hover:text-sky-700 transition-all duration-300">
                                Login
                            </button>
                        </Link>
                    )}

                    {/* Mobile toggle */}
                    <button
                        className="md:hidden text-white"
                        onClick={() => setMenuOpen(!menuOpen)}
                    >
                        ☰
                    </button>
                </div>
            </div>

            {/* Mobile menu */}
            {menuOpen && isLogin && (
                <div className="md:hidden mt-3 flex flex-col gap-2 pb-2">
                    {user?.role === "customer" && (
                        <>
                            <Link to="/home" className="text-sky-100 hover:text-white text-sm py-1">Home</Link>
                            <Link to="/orders" className="text-sky-100 hover:text-white text-sm py-1">Orders</Link>
                            <Link to="/tracking" className="text-sky-100 hover:text-white text-sm py-1">Tracking</Link>
                            <Link to="/payment" className="text-sky-100 hover:text-white text-sm py-1">Payment</Link>
                        </>
                    )}
                    {(user?.role === "admin" || user?.role === "courier") && (
                        <Link to={getDashboardLink()} className="text-sky-100 hover:text-white text-sm py-1">Dashboard</Link>
                    )}
                </div>
            )}
        </nav>
    );
}