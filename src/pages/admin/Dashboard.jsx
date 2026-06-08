import { useEffect, useState } from "react";
import { Spinner, Badge } from "flowbite-react";
import { fetchAPI } from "../../utils/api";
import NavbarComp from "../../components/NavbarComp";
import SidebarComp from "../../components/SidebarComp";

export default function Dashboard() {
    const [stats, setStats] = useState({
        totalOrders: 0,
        activeCouriers: 0,
        delivered: 0,
        totalRevenue: 0,
    });
    const [recentOrders, setRecentOrders] = useState([]);
    const [loading, setLoading] = useState(true);

    async function getData() {
        try {
            const [ordersRes, couriersRes] = await Promise.all([
                fetchAPI("/orders?limit=100"),
                fetchAPI("/couriers"),
            ]);

            if (ordersRes.status === 200) {
                const orders = ordersRes.data.data;
                const delivered = orders.filter((o) => o.status === "delivered");
                const revenue = orders.reduce(
                    (sum, o) => sum + Number(o.total_price),
                    0
                );
                setStats((prev) => ({
                    ...prev,
                    totalOrders: ordersRes.data.total,
                    delivered: delivered.length,
                    totalRevenue: revenue,
                }));
                setRecentOrders(orders.slice(0, 5));
            }

            if (couriersRes.status === 200) {
                const active = couriersRes.data.data.filter(
                    (c) => c.status === "available" || c.status === "on_delivery"
                );
                setStats((prev) => ({ ...prev, activeCouriers: active.length }));
            }
        } catch (error) {
            console.log(error.message);
        } finally {
            setLoading(false);
        }
    }

    useEffect(() => {
        getData();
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

    if (loading) {
        return (
            <>
                <NavbarComp />
                <div className="flex">
                    <SidebarComp />
                    <div className="flex-1 flex justify-center items-center h-screen">
                        <Spinner />
                        <span className="ml-2 text-sky-700">Loading...</span>
                    </div>
                </div>
            </>
        );
    }

    return (
        <>
            <NavbarComp />
            <div className="flex min-h-screen bg-sky-50">
                <SidebarComp />
                <main className="flex-1 p-6">
                    <h1 className="text-2xl font-bold text-sky-900 mb-6">Dashboard</h1>

                    {/* Stats */}
                    <div className="grid grid-cols-4 gap-4 mb-6">
                        <div className="bg-white rounded-xl border border-sky-100 p-5">
                            <div className="text-sm text-sky-600 mb-1">Total orders</div>
                            <div className="text-3xl font-bold text-sky-900">
                                {stats.totalOrders}
                            </div>
                        </div>
                        <div className="bg-white rounded-xl border border-sky-100 p-5">
                            <div className="text-sm text-sky-600 mb-1">Active couriers</div>
                            <div className="text-3xl font-bold text-sky-900">
                                {stats.activeCouriers}
                            </div>
                        </div>
                        <div className="bg-white rounded-xl border border-sky-100 p-5">
                            <div className="text-sm text-sky-600 mb-1">Delivered</div>
                            <div className="text-3xl font-bold text-green-600">
                                {stats.delivered}
                            </div>
                        </div>
                        <div className="bg-white rounded-xl border border-sky-100 p-5">
                            <div className="text-sm text-sky-600 mb-1">Revenue</div>
                            <div className="text-2xl font-bold text-sky-900">
                                Rp {(stats.totalRevenue / 1000000).toFixed(1)}M
                            </div>
                        </div>
                    </div>

                    {/* Recent orders */}
                    <div className="bg-white rounded-2xl border border-sky-100 p-6">
                        <h2 className="text-lg font-bold text-sky-900 mb-4">
                            Recent orders
                        </h2>
                        <div className="overflow-x-auto">
                            <table className="w-full text-sm">
                                <thead>
                                    <tr className="bg-sky-50 text-sky-600 text-left">
                                        <th className="px-4 py-3 rounded-l-lg">ID</th>
                                        <th className="px-4 py-3">Customer</th>
                                        <th className="px-4 py-3">Route</th>
                                        <th className="px-4 py-3">Status</th>
                                        <th className="px-4 py-3 rounded-r-lg">Total</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {recentOrders.map((order) => (
                                        <tr
                                            key={order.id}
                                            className="border-t border-sky-50 hover:bg-sky-50 transition"
                                        >
                                            <td className="px-4 py-3 text-gray-400 font-mono text-xs">
                                                #ORD-{String(order.id).padStart(3, "0")}
                                            </td>
                                            <td className="px-4 py-3 font-medium text-sky-900">
                                                {order.User?.name || "-"}
                                            </td>
                                            <td className="px-4 py-3 text-sky-600 text-xs">
                                                {order.sender_address?.split(",")[1]?.trim() ||
                                                    order.sender_address}{" "}
                                                →{" "}
                                                {order.receiver_address?.split(",")[1]?.trim() ||
                                                    order.receiver_address}
                                            </td>
                                            <td className="px-4 py-3">
                                                <Badge
                                                    color={getStatusBadge(order.status)}
                                                    className="capitalize"
                                                >
                                                    {order.status?.replace("_", " ")}
                                                </Badge>
                                            </td>
                                            <td className="px-4 py-3 font-semibold text-sky-800">
                                                Rp{" "}
                                                {Number(order.total_price).toLocaleString("id-ID")}
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    </div>
                </main>
            </div>
        </>
    );
}