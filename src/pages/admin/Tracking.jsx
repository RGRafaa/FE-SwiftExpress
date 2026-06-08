import { useEffect, useState } from "react";
import {
    Spinner, Badge, Button, Modal, ModalHeader, ModalBody, Label,
    TextInput, Select, Alert
} from "flowbite-react";
import { fetchAPI, exportExcel } from "../../utils/api";
import ExcelJS from "exceljs";
import { saveAs } from "file-saver";
import NavbarComp from "../../components/NavbarComp";
import SidebarComp from "../../components/SidebarComp";

const STATUSES = ["pending", "picked_up", "in_transit", "out_for_delivery", "delivered"];

export default function Tracking() {
    const [trackings, setTrackings] = useState([]);
    const [orders, setOrders] = useState([]);
    const [loading, setLoading] = useState(true);
    const [submitLoading, setSubmitLoading] = useState(false);
    const [error, setError] = useState(null);
    const [success, setSuccess] = useState(null);
    const [showModal, setShowModal] = useState(false);
    const [currentPage, setCurrentPage] = useState(1);
    const [totalPage, setTotalPage] = useState(1);
    const [formData, setFormData] = useState({
        order_id: "",
        status: "pending",
        location: "",
        notes: "",
    });

    async function getTrackings(page = 1) {
        setLoading(true);
        try {
            const ordersRes = await fetchAPI(`/orders?limit=100`);
            if (ordersRes.status === 200) {
                const allOrders = ordersRes.data.data;
                setOrders(allOrders);
                const allTrackings = [];
                for (const order of allOrders) {
                    const trackRes = await fetchAPI(`/tracking/${order.id}`);
                    if (trackRes.status === 200 && trackRes.data.data.length > 0) {
                        trackRes.data.data.forEach((t) => {
                            allTrackings.push({ ...t, Order: order });
                        });
                    }
                }
                const start = (page - 1) * 10;
                const end = start + 10;
                setTotalPage(Math.ceil(allTrackings.length / 10));
                setTrackings(allTrackings.slice(start, end));
            }
        } catch (error) {
            console.log(error.message);
        } finally {
            setLoading(false);
        }
    }

    useEffect(() => {
        getTrackings();
    }, []);

    function handleChange(e) {
        setFormData({ ...formData, [e.target.name]: e.target.value });
    }

    function openCreate() {
        setFormData({ order_id: "", status: "pending", location: "", notes: "" });
        setError(null);
        setSuccess(null);
        setShowModal(true);
    }

    async function handleSubmit(e) {
        e.preventDefault();
        setSubmitLoading(true);
        setError(null);
        setSuccess(null);

        try {
            const result = await fetchAPI(`/tracking/${formData.order_id}`, "POST", {
                status: formData.status,
                location: formData.location,
                notes: formData.notes,
            });

            if (result.status === 201) {
                setSuccess("Tracking berhasil ditambahkan!");
                setShowModal(false);
                getTrackings(currentPage);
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
        };
        return map[status] || "gray";
    }

    async function handleExport() {
        const workbook = new ExcelJS.Workbook();
        const worksheet = workbook.addWorksheet('Tracking');

        worksheet.columns = [
            { header: 'ID', key: 'id', width: 10 },
            { header: 'Order ID', key: 'order_id', width: 12 },
            { header: 'Customer', key: 'customer', width: 25 },
            { header: 'Status', key: 'status', width: 15 },
            { header: 'Location', key: 'location', width: 20 },
            { header: 'Notes', key: 'notes', width: 30 },
            { header: 'Timestamp', key: 'timestamp', width: 20 },
        ];

        trackings.forEach((t) => {
            worksheet.addRow({
                id: t.id,
                order_id: t.order_id,
                customer: t.Order?.User?.name || '-',
                status: t.status,
                location: t.location,
                notes: t.notes,
                timestamp: t.timestamp || t.createdAt,
            });
        });

        const buffer = await workbook.xlsx.writeBuffer();
        const blob = new Blob([buffer], {
            type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
        });
        saveAs(blob, 'tracking.xlsx');
    }

    return (
        <>
            <NavbarComp />
            <div className="flex min-h-screen bg-sky-50">
                <SidebarComp />
                <main className="flex-1 p-6">
                    <div className="flex justify-between items-center mb-6">
                        <h1 className="text-2xl font-bold text-sky-900">Shipment Tracking</h1>
                        <div className="flex gap-2">
                            <Button color="light" size="sm" onClick={handleExport}>
                                📥 Export xlsx
                            </Button>
                            <Button color="blue" size="sm" className="bg-sky-600" onClick={openCreate}>
                                + Add tracking
                            </Button>
                        </div>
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
                                            <th className="px-4 py-3">Order</th>
                                            <th className="px-4 py-3">Customer</th>
                                            <th className="px-4 py-3">Status</th>
                                            <th className="px-4 py-3">Location</th>
                                            <th className="px-4 py-3">Notes</th>
                                            <th className="px-4 py-3">Timestamp</th>
                                        </tr>
                                    </thead>
                                    <tbody>
                                        {trackings.length === 0 ? (
                                            <tr>
                                                <td colSpan={7} className="text-center py-10 text-gray-400">
                                                    No tracking data found
                                                </td>
                                            </tr>
                                        ) : (
                                            trackings.map((t) => (
                                                <tr key={t.id} className="border-t border-sky-50 hover:bg-sky-50 transition">
                                                    <td className="px-4 py-3 text-gray-400 font-mono text-xs">#{t.id}</td>
                                                    <td className="px-4 py-3 text-sky-700 font-medium">
                                                        #ORD-{String(t.order_id).padStart(3, "0")}
                                                    </td>
                                                    <td className="px-4 py-3 text-gray-500">
                                                        {t.Order?.User?.name || "-"}
                                                    </td>
                                                    <td className="px-4 py-3">
                                                        <Badge color={getStatusBadge(t.status)} className="capitalize">
                                                            {t.status?.replace("_", " ")}
                                                        </Badge>
                                                    </td>
                                                    <td className="px-4 py-3 text-gray-500">{t.location}</td>
                                                    <td className="px-4 py-3 text-gray-500 max-w-xs truncate">{t.notes}</td>
                                                    <td className="px-4 py-3 text-gray-400 text-xs">
                                                        {new Date(t.timestamp || t.createdAt).toLocaleString("id-ID")}
                                                    </td>
                                                </tr>
                                            ))
                                        )}
                                    </tbody>
                                </table>
                            </div>

                            {/* Pagination */}
                            <div className="flex justify-center gap-2 mt-4">
                                {Array.from({ length: totalPage }, (_, i) => i + 1).map((page) => (
                                    <button
                                        key={page}
                                        onClick={() => { setCurrentPage(page); getTrackings(page); }}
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

            {/* Add Tracking Modal */}
            <Modal show={showModal} onClose={() => setShowModal(false)} size="md">
                <ModalHeader className="text-sky-800">Add tracking</ModalHeader>
                <ModalBody>
                    {error && <Alert color="failure" className="mb-4">{error}</Alert>}
                    <form onSubmit={handleSubmit} className="flex flex-col gap-4">
                        <div>
                            <Label value="Order" className="text-sky-800 mb-1" />
                            <Select name="order_id" value={formData.order_id} onChange={handleChange} required>
                                <option value="">Select order</option>
                                {orders.map((o) => (
                                    <option key={o.id} value={o.id}>
                                        #ORD-{String(o.id).padStart(3, "0")} — {o.User?.name || "-"}
                                    </option>
                                ))}
                            </Select>
                        </div>
                        <div>
                            <Label value="Status" className="text-sky-800 mb-1" />
                            <Select name="status" value={formData.status} onChange={handleChange} required>
                                {STATUSES.map((s) => (
                                    <option key={s} value={s}>{s.replace("_", " ")}</option>
                                ))}
                            </Select>
                        </div>
                        <div>
                            <Label value="Location" className="text-sky-800 mb-1" />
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
                                placeholder="Paket sudah diambil dari pengirim"
                                value={formData.notes}
                                onChange={handleChange}
                            />
                        </div>
                        <div className="flex justify-end gap-3 mt-2">
                            <Button color="gray" onClick={() => setShowModal(false)}>Cancel</Button>
                            <Button type="submit" color="blue" className="bg-sky-600" disabled={submitLoading}>
                                {submitLoading ? <Spinner size="sm" /> : "Add tracking"}
                            </Button>
                        </div>
                    </form>
                </ModalBody>
            </Modal>
        </>
    );
}