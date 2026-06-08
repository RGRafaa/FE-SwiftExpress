import { useEffect, useState } from "react";
import { Spinner, Badge, Select, Label } from "flowbite-react";
import { fetchAPI } from "../../utils/api";
import NavbarComp from "../../components/NavbarComp";

const STATUSES = [
    { key: "pending", label: "Pending" },
    { key: "picked_up", label: "Picked up" },
    { key: "in_transit", label: "In transit" },
    { key: "out_for_delivery", label: "Out for delivery" },
    { key: "delivered", label: "Delivered" },
];

export default function Tracking() {
    const [orders, setOrders] = useState([]);
    const [selectedOrder, setSelectedOrder] = useState(null);
    const [trackingData, setTrackingData] = useState([]);
    const [loading, setLoading] = useState(true);
    const [trackingLoading, setTrackingLoading] = useState(false);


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

    async function getTracking(orderId) {
        setTrackingLoading(true);
        try {
            const result = await fetchAPI(`/tracking/${orderId}`);
            if (result.status === 200) {
                setTrackingData(result.data.data);
            }
        } catch (error) {
            console.log(error.message);
        } finally {
            setTrackingLoading(false);
        }
    }

    function handleSelectOrder(e) {
        const orderId = e.target.value;
        const order = orders.find((o) => String(o.id) === orderId);
        setSelectedOrder(order || null);
        setTrackingData([]);
        if (orderId) getTracking(orderId);
    }

    function getCurrentStatus() {
        if (trackingData.length === 0) return selectedOrder?.status || null;
        return trackingData[trackingData.length - 1]?.status;
    }

    function getStatusIndex(statusKey) {
        return STATUSES.findIndex((s) => s.key === statusKey);
    }

    function getCityForStatus(statusKey) {
        const entry = trackingData.find((t) => t.status === statusKey);
        return entry?.location || null;
    }

    function getTimeForStatus(statusKey) {
        const entry = trackingData.find((t) => t.status === statusKey);
        if (!entry) return null;
        return new Date(entry.timestamp || entry.createdAt).toLocaleString("id-ID", {
            day: "2-digit",
            month: "short",
            year: "numeric",
            hour: "2-digit",
            minute: "2-digit",
        });
    }

    function getDotClass(statusKey) {
        const currentIndex = getStatusIndex(getCurrentStatus());
        const thisIndex = getStatusIndex(statusKey);

        if (selectedOrder?.status === "cancelled") return "cancelled";
        if (thisIndex < currentIndex) return "done";
        if (thisIndex === currentIndex) return "active";
        return "inactive";
    }

    function getLineClass(statusKey) {
        const currentIndex = getStatusIndex(getCurrentStatus());
        const thisIndex = getStatusIndex(statusKey);

        if (selectedOrder?.status === "cancelled") return "inactive";
        if (thisIndex < currentIndex) return "done";
        if (thisIndex === currentIndex) return "active";
        return "inactive";
    }

    function getStatusBadge(status) {
        const map = {
            pending: "warning",
            picked_up: "indigo",
            in_transit: "blue",
            out_for_delivery: "purple",
            delivered: "success",
            cancelled: "failure",
        };
        return map[status] || "gray";
    }

    useEffect(() => {
        getOrders();
    }, []);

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
                <div className="max-w-2xl mx-auto">
                    <h1 className="text-2xl font-bold text-sky-900 mb-6">
                        Shipment tracking
                    </h1>

                    {/* Select order */}
                    <div className="bg-white rounded-2xl border border-sky-100 p-5 mb-6">
                        <Label value="Select order" className="text-sky-800 mb-2" />
                        <Select onChange={handleSelectOrder} defaultValue="">
                            <option value="">-- Choose an order --</option>
                            {orders.map((order) => (
                                <option key={order.id} value={order.id}>
                                    #ORD-{String(order.id).padStart(3, "0")} · {order.sender_address} →{" "}
                                    {order.receiver_address}
                                </option>
                            ))}
                        </Select>
                    </div>

                    {/* Order info */}
                    {selectedOrder && (
                        <div className="bg-white rounded-2xl border border-sky-100 p-5 mb-6 flex justify-between items-center">
                            <div>
                                <div className="font-bold text-sky-900">
                                    #ORD-{String(selectedOrder.id).padStart(3, "0")}
                                </div>
                                <div className="text-sm text-sky-600 mt-1">
                                    {selectedOrder.sender_address} → {selectedOrder.receiver_address}
                                </div>
                                <div className="text-sm text-gray-500 mt-1">
                                    Courier: {selectedOrder.Courier?.stationed_at || "-"}
                                </div>
                            </div>
                            <Badge
                                color={getStatusBadge(selectedOrder.status)}
                                className="capitalize"
                            >
                                {selectedOrder.status?.replace("_", " ")}
                            </Badge>
                        </div>
                    )}

                    {/* Tracking timeline */}
                    {selectedOrder && (
                        <div className="bg-white rounded-2xl border border-sky-100 p-6">
                            <h2 className="font-bold text-sky-900 mb-5">Tracking history</h2>

                            {trackingLoading ? (
                                <div className="flex justify-center py-6">
                                    <Spinner />
                                    <span className="ml-2 text-sky-700">Loading tracking...</span>
                                </div>
                            ) : selectedOrder.status === "cancelled" ? (
                                // cancelled state
                                <div className="flex flex-col items-center py-6 gap-3">
                                    <div className="text-4xl">❌</div>
                                    <div className="font-semibold text-red-600">Order cancelled</div>
                                    <div className="text-sm text-gray-400">
                                        This order has been cancelled
                                    </div>
                                </div>
                            ) : (
                                // timeline
                                <div>
                                    {STATUSES.map((status, index) => {
                                        const dotClass = getDotClass(status.key);
                                        const lineClass = getLineClass(status.key);
                                        const city = getCityForStatus(status.key);
                                        const time = getTimeForStatus(status.key);
                                        const isLast = index === STATUSES.length - 1;

                                        return (
                                            <div key={status.key} className="flex gap-4">
                                                {/* dot + line */}
                                                <div className="flex flex-col items-center w-5 flex-shrink-0">
                                                    <div
                                                        className={`w-3 h-3 rounded-full mt-1 flex-shrink-0 ${dotClass === "done"
                                                                ? "bg-green-500"
                                                                : dotClass === "active"
                                                                    ? "bg-sky-500 ring-4 ring-sky-100"
                                                                    : dotClass === "cancelled"
                                                                        ? "bg-red-400"
                                                                        : "bg-gray-300"
                                                            }`}
                                                    />
                                                    {!isLast && (
                                                        <div
                                                            className={`w-0.5 flex-1 min-h-6 ${lineClass === "done"
                                                                    ? "bg-green-500"
                                                                    : lineClass === "active"
                                                                        ? "bg-sky-400"
                                                                        : "bg-gray-200"
                                                                }`}
                                                        />
                                                    )}
                                                </div>

                                                {/* content */}
                                                <div className="pb-6">
                                                    <div
                                                        className={`font-semibold text-sm ${dotClass === "inactive"
                                                                ? "text-gray-400"
                                                                : dotClass === "done"
                                                                    ? "text-green-700"
                                                                    : dotClass === "active"
                                                                        ? "text-sky-700"
                                                                        : "text-gray-400"
                                                            }`}
                                                    >
                                                        {status.label}
                                                    </div>
                                                    {city && (
                                                        <div className="text-xs text-sky-600 mt-0.5">
                                                            📍 {city}
                                                        </div>
                                                    )}
                                                    {time && (
                                                        <div className="text-xs text-gray-400 mt-0.5">
                                                            {time}
                                                        </div>
                                                    )}
                                                    {!city && dotClass === "inactive" && (
                                                        <div className="text-xs text-gray-300 mt-0.5">—</div>
                                                    )}
                                                </div>
                                            </div>
                                        );
                                    })}
                                </div>
                            )}
                        </div>
                    )}
                </div>
            </div>
        </>
    );
}