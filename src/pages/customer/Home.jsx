import { useContext, useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { Spinner, Badge, Button } from "flowbite-react";
import { AuthContext } from "../../contexts/AuthContext";
import { fetchAPI } from "../../utils/api";
import NavbarComp from "../../components/NavbarComp";

export default function Home() {
    const { user } = useContext(AuthContext);
    const [orders, setOrders] = useState([]);
    const [loading, setLoading] = useState(true);

    async function getOrders() {
        try {
            const result = await fetchAPI("/orders");
            if (result.status === 200) {
                setOrders(result.data.data);
            }
        } catch (error) {
            console.log(error.message);
        } finally {
            setLoading(false);
        }
    }

    useEffect(() => {
        getOrders();
    }, []);

    function getStatusBadge(status) {
        const map = {
            pending: "warning",
            picked_up: "indigo",
            in_transit: "blue",
            delivered: "success",
            cancelled: "failure",
        };
        return map[status] || "gray";
    }

    const activeOrders = orders.filter(
        (o) => o.status !== "delivered" && o.status !== "cancelled"
    );
    const deliveredOrders = orders.filter((o) => o.status === "delivered");

    if (loading) {
        return (
            <>
                <NavbarComp />
                <div className="flex justify-center items-center h-screen">
                    <Spinner aria-label="Loading" />
                    <span className="ml-2 text-sky-700">Loading...</span>
                </div>
            </>
        );
    }

    return (
        <>
            <NavbarComp />
            <div className="min-h-screen bg-sky-50 p-6">
                <div className="max-w-4xl mx-auto">

                    {/* Welcome banner */}
                    <div className="bg-sky-700 text-white rounded-2xl p-6 mb-6">
                        <h1 className="text-2xl font-bold mb-1">
                            Welcome back, {user?.name} 👋
                        </h1>
                        <p className="text-sky-100 text-sm">
                            Track your packages and manage your shipments
                        </p>
                    </div>

                    {/* Stats */}
                    <div className="grid grid-cols-2 gap-4 mb-6">
                        <div className="bg-white rounded-xl border border-sky-100 p-5 flex items-center gap-4">
                            <div className="bg-sky-100 rounded-lg p-3 text-2xl">📦</div>
                            <div>
                                <div className="text-2xl font-bold text-sky-700">
                                    {activeOrders.length}
                                </div>
                                <div className="text-sm text-gray-500">Active orders</div>
                            </div>
                        </div>
                        <div className="bg-white rounded-xl border border-sky-100 p-5 flex items-center gap-4">
                            <div className="bg-green-100 rounded-lg p-3 text-2xl">✅</div>
                            <div>
                                <div className="text-2xl font-bold text-green-600">
                                    {deliveredOrders.length}
                                </div>
                                <div className="text-sm text-gray-500">Delivered</div>
                            </div>
                        </div>
                    </div>

                    {/* Recent orders */}
                    <div className="bg-white rounded-2xl border border-sky-100 p-6">
                        <div className="flex justify-between items-center mb-4">
                            <h2 className="text-lg font-bold text-sky-900">Recent orders</h2>
                            <Link to="/orders">
                                <Button color="blue" size="xs" className="bg-sky-600">
                                    + New order
                                </Button>
                            </Link>
                        </div>

                        {orders.length === 0 ? (
                            <div className="text-center text-gray-400 py-8">
                                No orders yet.{" "}
                                <Link to="/orders" className="text-sky-600 hover:underline">
                                    Create your first order
                                </Link>
                            </div>
                        ) : (
                            <div className="flex flex-col gap-3">
                                {orders.slice(0, 5).map((order) => (
                                    <div
                                        key={order.id}
                                        className="flex justify-between items-center p-4 bg-sky-50 rounded-xl border border-sky-100"
                                    >
                                        <div>
                                            <div className="font-semibold text-sky-900 text-sm">
                                                #ORD-{String(order.id).padStart(3, "0")} ·{" "}
                                                {order.sender_address?.split(",")[1]?.trim() ||
                                                    order.sender_address}{" "}
                                                →{" "}
                                                {order.receiver_address?.split(",")[1]?.trim() ||
                                                    order.receiver_address}
                                            </div>
                                            <div className="text-xs text-sky-600 mt-1">
                                                Rp {Number(order.total_price).toLocaleString("id-ID")} ·{" "}
                                                {order.Payment?.method || "-"}
                                            </div>
                                        </div>
                                        <Badge color={getStatusBadge(order.status)} className="capitalize">
                                            {order.status?.replace("_", " ")}
                                        </Badge>
                                    </div>
                                ))}
                            </div>
                        )}
                    </div>

                    {/* Quick links */}
                    <div className="grid grid-cols-3 gap-4 mt-6">
                        <Link to="/orders">
                            <div className="bg-white rounded-xl border border-sky-100 p-4 text-center hover:bg-sky-50 transition cursor-pointer">
                                <div className="text-2xl mb-2">📦</div>
                                <div className="text-sm font-semibold text-sky-800">Send package</div>
                            </div>
                        </Link>
                        <Link to="/tracking">
                            <div className="bg-white rounded-xl border border-sky-100 p-4 text-center hover:bg-sky-50 transition cursor-pointer">
                                <div className="text-2xl mb-2">📍</div>
                                <div className="text-sm font-semibold text-sky-800">Track package</div>
                            </div>
                        </Link>
                        <Link to="/payment">
                            <div className="bg-white rounded-xl border border-sky-100 p-4 text-center hover:bg-sky-50 transition cursor-pointer">
                                <div className="text-2xl mb-2">💳</div>
                                <div className="text-sm font-semibold text-sky-800">Payments</div>
                            </div>
                        </Link>
                    </div>

                </div>
            </div>
        </>
    );
}