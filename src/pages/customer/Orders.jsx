import { useEffect, useState } from "react";
import { Spinner, Button, Badge, Label, TextInput, Select, Modal, ModalHeader, ModalBody, Alert } from "flowbite-react";
import { fetchAPI } from "../../utils/api";
import NavbarComp from "../../components/NavbarComp";

export default function Orders() {
    const [orders, setOrders] = useState([]);
    const [shippingRates, setShippingRates] = useState([]);
    const [couriers, setCouriers] = useState([]);
    const [loading, setLoading] = useState(true);
    const [submitLoading, setSubmitLoading] = useState(false);
    const [error, setError] = useState(null);
    const [success, setSuccess] = useState(null);
    const [showModal, setShowModal] = useState(false);
    const [formData, setFormData] = useState({
        user_id: "",
        shipping_rate_id: "",
        courier_id: "",
        sender_address: "",
        receiver_address: "",
        total_price: "",
        method: "transfer",
    });

    async function getOrders() {
        try {
            const result = await fetchAPI("/orders");
            if (result.status === 200) setOrders(result.data.data);
        } catch (error) {
            console.log(error.message);
        } finally {
            setLoading(false);
        }
    }

    async function getShippingRates() {
        try {
            const result = await fetchAPI("/shipping-rates");
            if (result.status === 200) setShippingRates(result.data.data);
        } catch (error) {
            console.log(error.message);
        }
    }

    async function getCouriers() {
        try {
            const result = await fetchAPI("/couriers");
            if (result.status === 200) setCouriers(result.data.data);
        } catch (error) {
            console.log(error.message);
        }
    }

    useEffect(() => {
        const user = JSON.parse(localStorage.getItem("user"));
        setFormData((prev) => ({ ...prev, user_id: user?.id }));
        getOrders();
        getShippingRates();
        getCouriers();
    }, []);

    function handleChange(e) {
        setFormData({ ...formData, [e.target.name]: e.target.value });
    }

    async function handleSubmit(e) {
        e.preventDefault();
        setSubmitLoading(true);
        setError(null);
        setSuccess(null);

        try {
            const result = await fetchAPI("/orders", "POST", formData);
            if (result.status === 201) {
                setSuccess("Order berhasil dibuat!");
                setShowModal(false);
                setFormData({
                    user_id: JSON.parse(localStorage.getItem("user"))?.id,
                    shipping_rate_id: "",
                    courier_id: "",
                    sender_address: "",
                    receiver_address: "",
                    total_price: "",
                    method: "transfer",
                });
                getOrders();
            } else {
                setError(result.message || "Gagal membuat order");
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
            delivered: "success",
            cancelled: "failure",
        };
        return map[status] || "gray";
    }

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
                <div className="max-w-4xl mx-auto">

                    {/* Header */}
                    <div className="flex justify-between items-center mb-6">
                        <h1 className="text-2xl font-bold text-sky-900">My Orders</h1>
                        <Button
                            color="blue"
                            className="bg-sky-600"
                            onClick={() => setShowModal(true)}
                        >
                            + New order
                        </Button>
                    </div>

                    {/* Alerts */}
                    {success && (
                        <Alert color="success" className="mb-4" onDismiss={() => setSuccess(null)}>
                            {success}
                        </Alert>
                    )}
                    {error && (
                        <Alert color="failure" className="mb-4" onDismiss={() => setError(null)}>
                            {error}
                        </Alert>
                    )}

                    {/* Orders list */}
                    {orders.length === 0 ? (
                        <div className="bg-white rounded-2xl border border-sky-100 p-10 text-center text-gray-400">
                            No orders yet. Create your first order!
                        </div>
                    ) : (
                        <div className="flex flex-col gap-4">
                            {orders.map((order) => (
                                <div
                                    key={order.id}
                                    className="bg-white rounded-2xl border border-sky-100 p-5"
                                >
                                    <div className="flex justify-between items-start">
                                        <div>
                                            <div className="font-bold text-sky-900">
                                                #ORD-{String(order.id).padStart(3, "0")}
                                            </div>
                                            <div className="text-sm text-sky-600 mt-1">
                                                {order.sender_address} → {order.receiver_address}
                                            </div>
                                            <div className="text-sm text-gray-500 mt-1">
                                                Courier: {order.Courier?.stationed_at || "-"} ·{" "}
                                                Rp {Number(order.total_price).toLocaleString("id-ID")}
                                            </div>
                                            <div className="text-sm text-gray-500">
                                                Payment: {order.Payment?.method || "-"} ·{" "}
                                                <span className="capitalize">{order.Payment?.status || "-"}</span>
                                            </div>
                                        </div>
                                        <Badge color={getStatusBadge(order.status)} className="capitalize">
                                            {order.status?.replace("_", " ")}
                                        </Badge>
                                    </div>
                                </div>
                            ))}
                        </div>
                    )}
                </div>
            </div>

            {/* Modal create order */}
            <Modal show={showModal} onClose={() => setShowModal(false)} size="lg">
                <ModalHeader className="text-sky-800">Send a package</ModalHeader>
                <ModalBody>
                    {error && (
                        <Alert color="failure" className="mb-4">
                            {error}
                        </Alert>
                    )}
                    <form onSubmit={handleSubmit} className="flex flex-col gap-4">
                        <div className="grid grid-cols-2 gap-4">
                            <div>
                                <Label value="Sender address" className="text-sky-800 mb-1" />
                                <TextInput
                                    name="sender_address"
                                    placeholder="Jl. Margonda No. 1, Depok"
                                    value={formData.sender_address}
                                    onChange={handleChange}
                                    required
                                />
                            </div>
                            <div>
                                <Label value="Receiver address" className="text-sky-800 mb-1" />
                                <TextInput
                                    name="receiver_address"
                                    placeholder="Jl. Kenanga No. 10, Surabaya"
                                    value={formData.receiver_address}
                                    onChange={handleChange}
                                    required
                                />
                            </div>
                            <div>
                                <Label value="Shipping rate" className="text-sky-800 mb-1" />
                                <Select
                                    name="shipping_rate_id"
                                    value={formData.shipping_rate_id}
                                    onChange={handleChange}
                                    required
                                >
                                    <option value="">Select shipping rate</option>
                                    {shippingRates.map((rate) => (
                                        <option key={rate.id} value={rate.id}>
                                            {rate.origin_city} → {rate.destination_city} ({rate.estimated_days} days) — Rp{" "}
                                            {Number(rate.price_per_kg).toLocaleString("id-ID")}/kg
                                        </option>
                                    ))}
                                </Select>
                            </div>
                            <div>
                                <Label value="Courier" className="text-sky-800 mb-1" />
                                <Select
                                    name="courier_id"
                                    value={formData.courier_id}
                                    onChange={handleChange}
                                    required
                                >
                                    <option value="">Select courier</option>
                                    {couriers.map((courier) => (
                                        <option key={courier.id} value={courier.id}>
                                            {courier.User?.name || "Courier"} ({courier.stationed_at}) —{" "}
                                            {courier.status}
                                        </option>
                                    ))}
                                </Select>
                            </div>
                            <div>
                                <Label value="Total price (Rp)" className="text-sky-800 mb-1" />
                                <TextInput
                                    name="total_price"
                                    type="number"
                                    placeholder="35000"
                                    value={formData.total_price}
                                    onChange={handleChange}
                                    required
                                />
                            </div>
                            <div>
                                <Label value="Payment method" className="text-sky-800 mb-1" />
                                <Select
                                    name="method"
                                    value={formData.method}
                                    onChange={handleChange}
                                    required
                                >
                                    <option value="transfer">Transfer</option>
                                    <option value="cash">Cash</option>
                                    <option value="ewallet">E-wallet</option>
                                </Select>
                            </div>
                        </div>

                        <div className="flex justify-end gap-3 mt-2">
                            <Button color="gray" onClick={() => setShowModal(false)}>
                                Cancel
                            </Button>
                            <Button
                                type="submit"
                                color="blue"
                                className="bg-sky-600"
                                disabled={submitLoading}
                            >
                                {submitLoading ? (
                                    <div className="flex items-center gap-2">
                                        <Spinner size="sm" />
                                        <span>Placing order...</span>
                                    </div>
                                ) : (
                                    "Place order"
                                )}
                            </Button>
                        </div>
                    </form>
                </ModalBody>
            </Modal>
        </>
    );
}