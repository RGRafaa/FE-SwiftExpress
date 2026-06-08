import { useEffect, useState } from "react";
import {
    Spinner, Button, Modal, ModalHeader, ModalBody, Label,
    TextInput, Alert
} from "flowbite-react";
import { fetchAPI, exportExcel } from "../../utils/api";
import NavbarComp from "../../components/NavbarComp";
import SidebarComp from "../../components/SidebarComp";

export default function ShippingRates() {
    const [shippingRates, setShippingRates] = useState([]);
    const [loading, setLoading] = useState(true);
    const [submitLoading, setSubmitLoading] = useState(false);
    const [error, setError] = useState(null);
    const [success, setSuccess] = useState(null);
    const [showModal, setShowModal] = useState(false);
    const [showDeleteModal, setShowDeleteModal] = useState(false);
    const [selectedRate, setSelectedRate] = useState(null);
    const [isEdit, setIsEdit] = useState(false);
    const [currentPage, setCurrentPage] = useState(1);
    const [totalPage, setTotalPage] = useState(1);
    const [formData, setFormData] = useState({
        origin_city: "",
        destination_city: "",
        estimated_days: "",
        price_per_kg: "",
        min_price: "",
    });

    async function getShippingRates(page = 1) {
        setLoading(true);
        try {
            const result = await fetchAPI(`/shipping-rates?page=${page}&limit=10`);
            if (result.status === 200) {
                setShippingRates(result.data.data);
                setTotalPage(result.data.totalPage);
            }
        } catch (error) {
            console.log(error.message);
        } finally {
            setLoading(false);
        }
    }

    useEffect(() => {
        getShippingRates();
    }, []);

    function handleChange(e) {
        setFormData({ ...formData, [e.target.name]: e.target.value });
    }

    function openCreate() {
        setIsEdit(false);
        setFormData({
            origin_city: "",
            destination_city: "",
            estimated_days: "",
            price_per_kg: "",
            min_price: "",
        });
        setError(null);
        setShowModal(true);
    }

    function openEdit(rate) {
        setIsEdit(true);
        setSelectedRate(rate);
        setFormData({
            origin_city: rate.origin_city,
            destination_city: rate.destination_city,
            estimated_days: rate.estimated_days,
            price_per_kg: rate.price_per_kg,
            min_price: rate.min_price,
        });
        setError(null);
        setShowModal(true);
    }

    function openDelete(rate) {
        setSelectedRate(rate);
        setShowDeleteModal(true);
    }

    async function handleSubmit(e) {
        e.preventDefault();
        setSubmitLoading(true);
        setError(null);

        try {
            let result;
            if (isEdit) {
                result = await fetchAPI(`/shipping-rates/${selectedRate.id}`, "PUT", formData);
            } else {
                result = await fetchAPI("/shipping-rates", "POST", formData);
            }

            if (result.status === 200 || result.status === 201) {
                setSuccess(isEdit ? "Shipping rate berhasil diupdate!" : "Shipping rate berhasil dibuat!");
                setShowModal(false);
                getShippingRates(currentPage);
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
            const result = await fetchAPI(`/shipping-rates/${selectedRate.id}`, "DELETE");
            if (result.status === 200) {
                setSuccess("Shipping rate berhasil dihapus!");
                setShowDeleteModal(false);
                getShippingRates(currentPage);
            } else {
                setError(result.message || "Gagal menghapus shipping rate");
            }
        } catch (err) {
            setError("Terjadi kesalahan, coba lagi");
        } finally {
            setSubmitLoading(false);
        }
    }

    function handleExport() {
    exportExcel('/shipping-rates/export', 'shipping-rates.xlsx');
    }


    return (
        <>
            <NavbarComp />
            <div className="flex min-h-screen bg-sky-50">
                <SidebarComp />
                <main className="flex-1 p-6">
                    <div className="flex justify-between items-center mb-6">
                        <h1 className="text-2xl font-bold text-sky-900">Shipping Rates</h1>
                        <div className="flex gap-2">
                            <Button color="light" size="sm" onClick={handleExport}>
                                📥 Export xlsx
                            </Button>
                            <Button color="blue" size="sm" className="bg-sky-600" onClick={openCreate}>
                                + Add rate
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
                                            <th className="px-4 py-3">Origin</th>
                                            <th className="px-4 py-3">Destination</th>
                                            <th className="px-4 py-3">Est. Days</th>
                                            <th className="px-4 py-3">Price/kg</th>
                                            <th className="px-4 py-3">Min Price</th>
                                            <th className="px-4 py-3">Action</th>
                                        </tr>
                                    </thead>
                                    <tbody>
                                        {shippingRates.map((rate) => (
                                            <tr
                                                key={rate.id}
                                                className="border-t border-sky-50 hover:bg-sky-50 transition"
                                            >
                                                <td className="px-4 py-3 text-gray-400 font-mono text-xs">#{rate.id}</td>
                                                <td className="px-4 py-3 font-medium text-sky-900">{rate.origin_city}</td>
                                                <td className="px-4 py-3 text-gray-500">{rate.destination_city}</td>
                                                <td className="px-4 py-3 text-gray-500">{rate.estimated_days} days</td>
                                                <td className="px-4 py-3 text-gray-500">
                                                    Rp {Number(rate.price_per_kg).toLocaleString("id-ID")}
                                                </td>
                                                <td className="px-4 py-3 text-gray-500">
                                                    Rp {Number(rate.min_price).toLocaleString("id-ID")}
                                                </td>
                                                <td className="px-4 py-3">
                                                    <div className="flex gap-2">
                                                        <Button size="xs" color="blue" onClick={() => openEdit(rate)}>
                                                            Edit
                                                        </Button>
                                                        <Button size="xs" color="failure" onClick={() => openDelete(rate)}>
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
                                        onClick={() => { setCurrentPage(page); getShippingRates(page); }}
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

            {/* Create/Edit Modal */}
            <Modal show={showModal} onClose={() => setShowModal(false)} size="md">
                <ModalHeader className="text-sky-800">
                    {isEdit ? "Edit shipping rate" : "Add shipping rate"}
                </ModalHeader>
                <ModalBody>
                    {error && <Alert color="failure" className="mb-4">{error}</Alert>}
                    <form onSubmit={handleSubmit} className="flex flex-col gap-4">
                        <div className="grid grid-cols-2 gap-4">
                            <div>
                                <Label value="Origin city" className="text-sky-800 mb-1" />
                                <TextInput
                                    name="origin_city"
                                    placeholder="Depok"
                                    value={formData.origin_city}
                                    onChange={handleChange}
                                    required
                                />
                            </div>
                            <div>
                                <Label value="Destination city" className="text-sky-800 mb-1" />
                                <TextInput
                                    name="destination_city"
                                    placeholder="Surabaya"
                                    value={formData.destination_city}
                                    onChange={handleChange}
                                    required
                                />
                            </div>
                        </div>
                        <div>
                            <Label value="Estimated days" className="text-sky-800 mb-1" />
                            <TextInput
                                name="estimated_days"
                                type="number"
                                placeholder="3"
                                value={formData.estimated_days}
                                onChange={handleChange}
                                required
                            />
                        </div>
                        <div className="grid grid-cols-2 gap-4">
                            <div>
                                <Label value="Price per kg (Rp)" className="text-sky-800 mb-1" />
                                <TextInput
                                    name="price_per_kg"
                                    type="number"
                                    placeholder="15000"
                                    value={formData.price_per_kg}
                                    onChange={handleChange}
                                    required
                                />
                            </div>
                            <div>
                                <Label value="Min price (Rp)" className="text-sky-800 mb-1" />
                                <TextInput
                                    name="min_price"
                                    type="number"
                                    placeholder="20000"
                                    value={formData.min_price}
                                    onChange={handleChange}
                                    required
                                />
                            </div>
                        </div>
                        <div className="flex justify-end gap-3 mt-2">
                            <Button color="gray" onClick={() => setShowModal(false)}>Cancel</Button>
                            <Button type="submit" color="blue" className="bg-sky-600" disabled={submitLoading}>
                                {submitLoading ? <Spinner size="sm" /> : isEdit ? "Update" : "Create"}
                            </Button>
                        </div>
                    </form>
                </ModalBody>
            </Modal>

            {/* Delete Modal */}
            <Modal show={showDeleteModal} onClose={() => setShowDeleteModal(false)} size="sm">
                <ModalHeader className="text-red-600">Delete shipping rate</ModalHeader>
                <ModalBody>
                    <p className="text-gray-600">
                        Yakin ingin menghapus route{" "}
                        <strong>{selectedRate?.origin_city} → {selectedRate?.destination_city}</strong>?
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