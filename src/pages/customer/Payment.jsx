import { useEffect, useState } from "react";
import { Spinner, Badge } from "flowbite-react";
import { fetchAPI } from "../../utils/api";
import NavbarComp from "../../components/NavbarComp";

export default function Payment() {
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

    function getPaymentBadge(status) {
        const map = {
            unpaid: "warning",
            paid: "success",
            failed: "failure",
            refunded: "gray",
        };
        return map[status] || "gray";
    }

    function getOrderBadge(status) {
        const map = {
            pending: "warning",
            picked_up: "indigo",
            in_transit: "blue",
            delivered: "success",
            cancelled: "failure",
        };
        return map[status] || "gray";
    }

    function getMethodIcon(method) {
        const map = {
            transfer: "🏦",
            cash: "💵",
            ewallet: "📱",
        };
        return map[method] || "💳";
    }

    const totalUnpaid = orders.filter(
        (o) => o.Payment?.status === "unpaid"
    ).length;

    const totalPaid = orders.filter(
        (o) => o.Payment?.status === "paid"
    ).length;

    if (loading) {
        return (
            <>
                <NavbarComp />
                <div className="flex justify-center items-center h-screen">
                    <Spinner />
                    <span className="ml-2 text-sky-700">Loading...</span>
                </div>
            </>
        );
    }

    return (
        <>
            <NavbarComp />
            <div className="min-h-screen bg-sky-50 p-6">
                <div className="max-w-3xl mx-auto">
                    <h1 className="text-2xl font-bold text-sky-900 mb-6">My payments</h1>

                    {/* Stats */}
                    <div className="grid grid-cols-2 gap-4 mb-6">
                        <div className="bg-white rounded-xl border border-sky-100 p-5 flex items-center gap-4">
                            <div className="bg-yellow-100 rounded-lg p-3 text-2xl">⏳</div>
                            <div>
                                <div className="text-2xl font-bold text-yellow-600">
                                    {totalUnpaid}
                                </div>
                                <div className="text-sm text-gray-500">Unpaid</div>
                            </div>
                        </div>
                        <div className="bg-white rounded-xl border border-sky-100 p-5 flex items-center gap-4">
                            <div className="bg-green-100 rounded-lg p-3 text-2xl">✅</div>
                            <div>
                                <div className="text-2xl font-bold text-green-600">
                                    {totalPaid}
                                </div>
                                <div className="text-sm text-gray-500">Paid</div>
                            </div>
                        </div>
                    </div>

                    {/* Payment list */}
                    {orders.length === 0 ? (
                        <div className="bg-white rounded-2xl border border-sky-100 p-10 text-center text-gray-400">
                            No payments yet.
                        </div>
                    ) : (
                        <div className="flex flex-col gap-4">
                            {orders.map((order) => (
                                <div
                                    key={order.id}
                                    className="bg-white rounded-2xl border border-sky-100 p-5"
                                >
                                    <div className="flex justify-between items-start">
                                        <div className="flex-1">
                                            {/* Order info */}
                                            <div className="flex items-center gap-2 mb-2">
                                                <span className="font-bold text-sky-900">
                                                    #ORD-{String(order.id).padStart(3, "0")}
                                                </span>
                                                <Badge
                                                    color={getOrderBadge(order.status)}
                                                    className="capitalize text-xs"
                                                >
                                                    {order.status?.replace("_", " ")}
                                                </Badge>
                                            </div>
                                            <div className="text-sm text-sky-600 mb-3">
                                                {order.sender_address} → {order.receiver_address}
                                            </div>

                                            {/* Payment info */}
                                            {order.Payment ? (
                                                <div className="bg-sky-50 rounded-xl p-3 flex justify-between items-center">
                                                    <div>
                                                        <div className="flex items-center gap-2">
                                                            <span className="text-lg">
                                                                {getMethodIcon(order.Payment.method)}
                                                            </span>
                                                            <span className="text-sm font-semibold text-sky-800 capitalize">
                                                                {order.Payment.method}
                                                            </span>
                                                        </div>
                                                        <div className="text-lg font-bold text-sky-900 mt-1">
                                                            Rp{" "}
                                                            {Number(order.Payment.amount).toLocaleString(
                                                                "id-ID"
                                                            )}
                                                        </div>
                                                        {order.Payment.paid_at && (
                                                            <div className="text-xs text-gray-400 mt-1">
                                                                {new Date(
                                                                    order.Payment.paid_at
                                                                ).toLocaleDateString("id-ID", {
                                                                    day: "2-digit",
                                                                    month: "short",
                                                                    year: "numeric",
                                                                })}
                                                            </div>
                                                        )}
                                                    </div>
                                                    <Badge
                                                        color={getPaymentBadge(order.Payment.status)}
                                                        className="capitalize text-sm"
                                                    >
                                                        {order.Payment.status}
                                                    </Badge>
                                                </div>
                                            ) : (
                                                <div className="text-sm text-gray-400 italic">
                                                    No payment data
                                                </div>
                                            )}
                                        </div>
                                    </div>
                                </div>
                            ))}
                        </div>
                    )}
                </div>
            </div>
        </>
    );
}