import { useEffect, useState } from "react";
import {
    Spinner, Badge, Button, Modal, ModalHeader, ModalBody, Label,
    TextInput, Select, Alert
} from "flowbite-react";
import { fetchAPI, exportExcel } from "../../utils/api";
import NavbarComp from "../../components/NavbarComp";
import SidebarComp from "../../components/SidebarComp";

export default function Orders() {
    const [orders, setOrders] = useState([]);
    const [couriers, setCouriers] = useState([]);
    const [loading, setLoading] = useState(true);
    const [submitLoading, setSubmitLoading] = useState(false);
    const [error, setError] = useState(null);
    const [success, setSuccess] = useState(null);
    const [showModal, setShowModal] = useState(false);
    const [showDeleteModal, setShowDeleteModal] = useState(false);
    const [selectedOrder, setSelectedOrder] = useState(null);
    const [currentPage, setCurrentPage] = useState(1);
    const [totalPage, setTotalPage] = useState(1);
    const [formData, setFormData] = useState({
        courier_id: "",
        receiver_address: "",
        sender_address: "",
        status: "pending",
        total_price: "",
    });

    async function getOrders(page = 1) {
        setLoading(true);
        try {
            const result = await fetchAPI(`/orders?page=${page}&limit=10`);
            if (result.status === 200) {
                setOrders(result.data.data);
                setTotalPage(result.data.totalPage);
            }
        } catch (error) {
            console.log(error.message);
        } finally {
            setLoading(false);
        }
    }

    async function getCouriers() {
        try {
            const result = await fetchAPI("/couriers?limit=100");
            if (result.status === 200) setCouriers(result.data.data);
        } catch (error) {
            console.log(error.message);
        }
    }

    useEffect(() => {
        getOrders();
        getCouriers();
    }, []);

    function handleChange(e) {
        setFormData({ ...formData, [e.target.name]: e.target.value });
    }

    function openEdit(order) {
        setSelectedOrder(order);
        setFormData({
            courier_id: order.courier_id,
            receiver_address: order.receiver_address,
            sender_address: order.sender_address,
            status: order.status,
            total_price: order.total_price,
        });
        setError(null);
        setShowModal(true);
    }

    function openDelete(order) {
        setSelectedOrder(order);
        setShowDeleteModal(true);
    }

    async function handleSubmit(e) {
        e.preventDefault();
        setSubmitLoading(true);
        setError(null);

        try {
            const result = await fetchAPI(`/orders/${selectedOrder.id}`, "PUT", formData);
            if (result.status === 200) {
                setSuccess("Order berhasil diupdate!");
                setShowModal(false);
                getOrders(currentPage);
            } else {
                setError(result.message || "Terjadi kesalahan");
            }
        } catch (err) {
            setError("Terjadi kesalahan, coba lagi");
        } finally {
            setSubmitLoading(false);
        }
    }

    async function handleDelete() {
        setSubmitLoading(true);
        try {
            const result = await fetchAPI(`/orders/${selectedOrder.id}`, "DELETE");
            if (result.status === 200) {
                setSuccess("Order berhasil dihapus!");
                setShowDeleteModal(false);
                getOrders(currentPage);
            } else {
                setError(result.message || "Gagal menghapus order");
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

    function getPaymentBadge(status) {
        const map = {
            unpaid: "warning",
            paid: "success",
            failed: "failure",
            refunded: "gray",
        };
        return map[status] || "gray";
    }

    function handleExport() {
        exportExcel('/orders/export', 'orders.xlsx');
    }

    return (
        <>
            <NavbarComp />
            <div className="flex min-h-screen bg-sky-50">
                <SidebarComp />
                <main className="flex-1 p-6">
                    <div className="flex justify-between items-center mb-6">
                        <h1 className="text-2xl font-bold text-sky-900">Orders</h1>
                        <Button color="light" size="sm" onClick={handleExport}>
                            Export xlsx
                        </Button>
                    </div>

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

                    {loading ? (
                        <div className="flex justify-center items-center py-20">
                            <Spinner />
                            <span className="ml-2 text-sky-700">Loading...</span>
                        </div>
                    ) : (
                        <>
                            <div className="bg-white rounded-2xl border border-sky-100 overflow-hidden">
                                <table className="w-full text-sm">
                                    <thead>
                                        <tr className="bg-sky-50 text-sky-600 text-left">
                                            <th className="px-4 py-3">ID</th>
                                            <th className="px-4 py-3">Customer</th>
                                            <th className="px-4 py-3">Route</th>
                                            <th className="px-4 py-3">Courier</th>
                                            <th className="px-4 py-3">Status</th>
                                            <th className="px-4 py-3">Payment</th>
                                            <th className="px-4 py-3">Total</th>
                                            <th className="px-4 py-3">Action</th>
                                        </tr>
                                    </thead>
                                    <tbody>
                                        {orders.map((order) => (
                                            <tr key={order.id} className="border-t border-sky-50 hover:bg-sky-50 transition">
                                                <td className="px-4 py-3 text-gray-400 font-mono text-xs">
                                                    #ORD-{String(order.id).padStart(3, "0")}
                                                </td>
                                                <td className="px-4 py-3 font-medium text-sky-900">
                                                    {order.User?.name || "-"}
                                                </td>
                                                <td className="px-4 py-3 text-xs text-sky-600">
                                                    {order.sender_address?.split(",")[1]?.trim() || order.sender_address} →{" "}
                                                    {order.receiver_address?.split(",")[1]?.trim() || order.receiver_address}
                                                </td>
                                                <td className="px-4 py-3 text-gray-500">
                                                    {order.Courier?.stationed_at || "-"}
                                                </td>
                                                <td className="px-4 py-3">
                                                    <Badge color={getStatusBadge(order.status)} className="capitalize">
                                                        {order.status?.replace("_", " ")}
                                                    </Badge>
                                                </td>
                                                <td className="px-4 py-3">
                                                    <Badge color={getPaymentBadge(order.Payment?.status)} className="capitalize">
                                                        {order.Payment?.status || "-"}
                                                    </Badge>
                                                </td>
                                                <td className="px-4 py-3 font-semibold text-sky-800">
                                                    Rp {Number(order.total_price).toLocaleString("id-ID")}
                                                </td>
                                                <td className="px-4 py-3">
                                                    <div className="flex gap-2">
                                                        <Button size="xs" color="blue" onClick={() => openEdit(order)}>
                                                            Edit
                                                        </Button>
                                                        <Button size="xs" color="failure" onClick={() => openDelete(order)}>
                                                            Delete
                                                        </Button>
                                                    </div>
                                                </td>
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                            </div>

                            {/* Pagination */}
                            <div className="flex justify-center gap-2 mt-4">
                                {Array.from({ length: totalPage }, (_, i) => i + 1).map((page) => (
                                    <button
                                        key={page}
                                        onClick={() => { setCurrentPage(page); getOrders(page); }}
                                        className={`px-3 py-1 rounded-lg text-sm border ${currentPage === page
                                                ? "bg-sky-600 text-white border-sky-600"
                                                : "bg-white text-sky-600 border-sky-200 hover:bg-sky-50"
                                            }`}
                                    >
                                        {page}
                                    </button>
                                ))}
                            </div>
                        </>
                    )}
                </main>
            </div>

            {/* Edit Modal */}
            <Modal show={showModal} onClose={() => setShowModal(false)} size="md">
                <ModalHeader className="text-sky-800">Edit order</ModalHeader>
                <ModalBody>
                    {error && <Alert color="failure" className="mb-4">{error}</Alert>}
                    <form onSubmit={handleSubmit} className="flex flex-col gap-4">
                        <div>
                            <Label value="Sender address" className="text-sky-800 mb-1" />
                            <TextInput
                                name="sender_address"
                                value={formData.sender_address}
                                onChange={handleChange}
                                required
                            />
                        </div>
                        <div>
                            <Label value="Receiver address" className="text-sky-800 mb-1" />
                            <TextInput
                                name="receiver_address"
                                value={formData.receiver_address}
                                onChange={handleChange}
                                required
                            />
                        </div>
                        <div>
                            <Label value="Courier" className="text-sky-800 mb-1" />
                            <Select name="courier_id" value={formData.courier_id} onChange={handleChange}>
                                <option value="">Select courier</option>
                                {couriers.map((c) => (
                                    <option key={c.id} value={c.id}>
                                        {c.User?.name || "Courier"} ({c.stationed_at}) — {c.status}
                                    </option>
                                ))}
                            </Select>
                        </div>
                        <div>
                            <Label value="Status" className="text-sky-800 mb-1" />
                            <Select name="status" value={formData.status} onChange={handleChange}>
                                <option value="pending">Pending</option>
                                <option value="picked_up">Picked up</option>
                                <option value="in_transit">In transit</option>
                                <option value="delivered">Delivered</option>
                                <option value="cancelled">Cancelled</option>
                            </Select>
                        </div>
                        <div>
                            <Label value="Total price (Rp)" className="text-sky-800 mb-1" />
                            <TextInput
                                name="total_price"
                                type="number"
                                value={formData.total_price}
                                onChange={handleChange}
                                required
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

            {/* Delete Modal */}
            <Modal show={showDeleteModal} onClose={() => setShowDeleteModal(false)} size="sm">
                <ModalHeader className="text-red-600">Delete order</ModalHeader>
                <ModalBody>
                    <p className="text-gray-600">
                        Yakin ingin menghapus order{" "}
                        <strong>#ORD-{String(selectedOrder?.id).padStart(3, "0")}</strong>?
                        Tindakan ini tidak dapat dibatalkan.
                    </p>
                    <div className="flex justify-end gap-3 mt-4">
                        <Button color="gray" onClick={() => setShowDeleteModal(false)}>Cancel</Button>
                        <Button color="failure" onClick={handleDelete} disabled={submitLoading}>
                            {submitLoading ? <Spinner size="sm" /> : "Delete"}
                        </Button>
                    </div>
                </ModalBody>
            </Modal>
        </>
    );
}