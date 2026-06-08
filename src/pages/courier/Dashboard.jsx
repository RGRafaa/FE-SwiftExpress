import { useContext, useEffect, useState } from "react";
import { Spinner, Badge, Button, Modal, Label, Select, TextInput, Alert, ModalHeader, ModalBody } from "flowbite-react";
import { AuthContext } from "../../contexts/AuthContext";
import { fetchAPI } from "../../utils/api";
import NavbarComp from "../../components/NavbarComp";
import SidebarComp from "../../components/SidebarComp";

const STATUSES = ["pending", "picked_up", "in_transit", "out_for_delivery", "delivered"];

export default function CourierDashboard() {
    const { user } = useContext(AuthContext);
    const [orders, setOrders] = useState([]);
    const [loading, setLoading] = useState(true);
    const [submitLoading, setSubmitLoading] = useState(false);
    const [error, setError] = useState(null);
    const [success, setSuccess] = useState(null);
    const [showModal, setShowModal] = useState(false);
    const [selectedOrder, setSelectedOrder] = useState(null);
    const [courierInfo, setCourierInfo] = useState(null);
    const [formData, setFormData] = useState({
        status: "",
        location: "",
        notes: "",
    });

    async function getCourierInfo() {
        try {
            const result = await fetchAPI("/couriers?limit=100");
            if (result.status === 200) {
                const courier = result.data.data.find(
                    (c) => c.user_id === user?.id
                );
                setCourierInfo(courier);
            }
        } catch (error) {
            console.log(error.message);
        }
    }

    async function getOrders() {
        setLoading(true);
        try {
            const result = await fetchAPI("/orders?limit=100");
            if (result.status === 200) {
                const myOrders = result.data.data.filter(
                    (o) => o.courier_id === courierInfo?.id
                );
                setOrders(myOrders);
            }
        } catch (error) {
            console.log(error.message);
        } finally {
            setLoading(false);
        }
    }

    useEffect(() => {
        getCourierInfo();
    }, []);

    useEffect(() => {
        if (courierInfo) getOrders();
    }, [courierInfo]);

    function handleChange(e) {
        setFormData({ ...formData, [e.target.name]: e.target.value });
    }

    function openTracking(order) {
        setSelectedOrder(order);
        setFormData({
            status: order.status || "pending",
            location: "",
            notes: "",
        });
        setError(null);
        setShowModal(true);
    }

    async function handleSubmit(e) {
        e.preventDefault();
        setSubmitLoading(true);
        setError(null);

        try {
            const result = await fetchAPI(`/tracking/${selectedOrder.id}`, "POST", {
                status: formData.status,
                location: formData.location,
                notes: formData.notes,
            });

            if (result.status === 201) {
                setSuccess("Tracking berhasil diupdate!");
                setShowModal(false);
                getOrders();
            } else {
                setError(result.message || "Terjadi kesalahan");
            }
        } catch (err) {
            setError("Terjadi kesalahan, coba lagi");
        } finally {
            setSubmitLoading(false);
        }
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

    const activeOrders = orders.filter(
        (o) => o.status !== "delivered" && o.status !== "cancelled"
    );
    const deliveredOrders = orders.filter((o) => o.status === "delivered");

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

                    {/* Welcome */}
                    <div className="bg-sky-700 text-white rounded-2xl p-6 mb-6">
                        <h1 className="text-2xl font-bold mb-1">
                            Welcome, {user?.name} 👋
                        </h1>
                        <p className="text-sky-100 text-sm">
                            Stationed at: {courierInfo?.stationed_at || "-"} ·{" "}
                            Status:{" "}
                            <span className="capitalize">
                                {courierInfo?.status?.replace("_", " ") || "-"}
                            </span>
                        </p>
                    </div>

                    {success && (
                        <Alert color="success" className="mb-4" onDismiss={() => setSuccess(null)}>
                            {success}
                        </Alert>
                    )}

                    {/* Stats */}
                    <div className="grid grid-cols-2 gap-4 mb-6">
                        <div className="bg-white rounded-xl border border-sky-100 p-5 flex items-center gap-4">
                            <div className="bg-sky-100 rounded-lg p-3 text-2xl">🚴</div>
                            <div>
                                <div className="text-2xl font-bold text-sky-700">{activeOrders.length}</div>
                                <div className="text-sm text-gray-500">Active deliveries</div>
                            </div>
                        </div>
                        <div className="bg-white rounded-xl border border-sky-100 p-5 flex items-center gap-4">
                            <div className="bg-green-100 rounded-lg p-3 text-2xl">✅</div>
                            <div>
                                <div className="text-2xl font-bold text-green-600">{deliveredOrders.length}</div>
                                <div className="text-sm text-gray-500">Delivered</div>
                            </div>
                        </div>
                    </div>

                    {/* Orders table */}
                    <div className="bg-white rounded-2xl border border-sky-100 p-6">
                        <h2 className="text-lg font-bold text-sky-900 mb-4">My deliveries</h2>
                        {orders.length === 0 ? (
                            <div className="text-center py-10 text-gray-400">
                                No deliveries assigned yet
                            </div>
                        ) : (
                            <table className="w-full text-sm">
                                <thead>
                                    <tr className="bg-sky-50 text-sky-600 text-left">
                                        <th className="px-4 py-3">Order</th>
                                        <th className="px-4 py-3">Customer</th>
                                        <th className="px-4 py-3">Route</th>
                                        <th className="px-4 py-3">Status</th>
                                        <th className="px-4 py-3">Action</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {orders.map((order) => (
                                        <tr key={order.id} className="border-t border-sky-50 hover:bg-sky-50 transition">
                                            <td className="px-4 py-3 text-sky-700 font-medium">
                                                #ORD-{String(order.id).padStart(3, "0")}
                                            </td>
                                            <td className="px-4 py-3 text-gray-500">
                                                {order.User?.name || "-"}
                                            </td>
                                            <td className="px-4 py-3 text-xs text-sky-600">
                                                {order.sender_address?.split(",")[1]?.trim() || order.sender_address}{" "}
                                                →{" "}
                                                {order.receiver_address?.split(",")[1]?.trim() || order.receiver_address}
                                            </td>
                                            <td className="px-4 py-3">
                                                <Badge color={getStatusBadge(order.status)} className="capitalize">
                                                    {order.status?.replace("_", " ")}
                                                </Badge>
                                            </td>
                                            <td className="px-4 py-3">
                                                {order.status !== "delivered" && order.status !== "cancelled" && (
                                                    <Button
                                                        size="xs"
                                                        color="blue"
                                                        onClick={() => openTracking(order)}
                                                    >
                                                        Update tracking
                                                    </Button>
                                                )}
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        )}
                    </div>
                </main>
            </div>

            {/* Update Tracking Modal */}
            <Modal show={showModal} onClose={() => setShowModal(false)} size="md">
                <ModalHeader className="text-sky-800">
                    Update tracking — #ORD-{String(selectedOrder?.id).padStart(3, "0")}
                </ModalHeader>
                <ModalBody>
                    {error && <Alert color="failure" className="mb-4">{error}</Alert>}
                    <form onSubmit={handleSubmit} className="flex flex-col gap-4">
                        <div>
                            <Label value="Status" className="text-sky-800 mb-1" />
                            <Select name="status" value={formData.status} onChange={handleChange} required>
                                {STATUSES.map((s) => (
                                    <option key={s} value={s}>{s.replace("_", " ")}</option>
                                ))}
                            </Select>
                        </div>
                        <div>
                            <Label value="Current location" className="text-sky-800 mb-1" />
                            <TextInput
                                name="location"
                                placeholder="Jakarta"
                                value={formData.location}
                                onChange={handleChange}
                                required
                            />
                        </div>
                        <div>
                            <Label value="Notes" className="text-sky-800 mb-1" />
                            <TextInput
                                name="notes"
                                placeholder="Paket sedang dalam perjalanan"
                                value={formData.notes}
                                onChange={handleChange}
                            />
                        </div>
                        <div className="flex justify-end gap-3 mt-2">
                            <Button color="gray" onClick={() => setShowModal(false)}>Cancel</Button>
                            <Button type="submit" color="blue" className="bg-sky-600" disabled={submitLoading}>
                                {submitLoading ? <Spinner size="sm" /> : "Update"}
                            </Button>
                        </div>
                    </form>
                </ModalBody>
            </Modal>
        </>
    );
}