import { useEffect, useState } from "react";
import {
    Spinner, Button, Modal, ModalHeader, ModalBody, Label,
    TextInput, Alert
} from "flowbite-react";
import { fetchAPI } from "../../utils/api";
import ExcelJS from "exceljs";
import { saveAs } from "file-saver";
import NavbarComp from "../../components/NavbarComp";
import SidebarComp from "../../components/SidebarComp";

export default function Packages() {
    const [packages, setPackages] = useState([]);
    const [orders, setOrders] = useState([]);
    const [loading, setLoading] = useState(true);
    const [submitLoading, setSubmitLoading] = useState(false);
    const [error, setError] = useState(null);
    const [success, setSuccess] = useState(null);
    const [showModal, setShowModal] = useState(false);
    const [showDeleteModal, setShowDeleteModal] = useState(false);
    const [selectedPackage, setSelectedPackage] = useState(null);
    const [isEdit, setIsEdit] = useState(false);
    const [formData, setFormData] = useState({
        order_id: "",
        weight: "",
        dimensions: "",
        descriptions: "",
    });

    async function getPackages() {
        setLoading(true);
        try {
            const ordersRes = await fetchAPI("/orders?limit=100");
            if (ordersRes.status === 200) {
                const allOrders = ordersRes.data.data;
                setOrders(allOrders);
                const allPackages = allOrders
                    .filter((o) => o.Package)
                    .map((o) => ({
                        ...o.Package,
                        Order: o,
                    }));
                setPackages(allPackages);
            }
        } catch (error) {
            console.log(error.message);
        } finally {
            setLoading(false);
        }
    }

    useEffect(() => {
        getPackages();
    }, []);

    function handleChange(e) {
        setFormData({ ...formData, [e.target.name]: e.target.value });
    }

    function openCreate() {
        setIsEdit(false);
        setFormData({ order_id: "", weight: "", dimensions: "", descriptions: "" });
        setError(null);
        setShowModal(true);
    }

    function openEdit(pkg) {
        setIsEdit(true);
        setSelectedPackage(pkg);
        setFormData({
            order_id: pkg.order_id,
            weight: pkg.weight,
            dimensions: pkg.dimensions,
            descriptions: pkg.descriptions,
        });
        setError(null);
        setShowModal(true);
    }

    function openDelete(pkg) {
        setSelectedPackage(pkg);
        setShowDeleteModal(true);
    }

    async function handleSubmit(e) {
        e.preventDefault();
        setSubmitLoading(true);
        setError(null);

        try {
            let result;
            if (isEdit) {
                result = await fetchAPI(
                    `/packages/${selectedPackage.order_id}`,
                    "PUT",
                    {
                        weight: formData.weight,
                        dimensions: formData.dimensions,
                        descriptions: formData.descriptions,
                    }
                );
            } else {
                result = await fetchAPI(`/packages/${formData.order_id}`, "POST", {
                    weight: formData.weight,
                    dimensions: formData.dimensions,
                    descriptions: formData.descriptions,
                });
            }

            if (result.status === 200 || result.status === 201) {
                setSuccess(isEdit ? "Package berhasil diupdate!" : "Package berhasil dibuat!");
                setShowModal(false);
                getPackages();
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
            const result = await fetchAPI(
                `/packages/${selectedPackage.order_id}`,
                "DELETE"
            );
            if (result.status === 200) {
                setSuccess("Package berhasil dihapus!");
                setShowDeleteModal(false);
                getPackages();
            } else {
                setError(result.message || "Gagal menghapus package");
            }
        } catch (err) {
            setError("Terjadi kesalahan, coba lagi");
        } finally {
            setSubmitLoading(false);
        }
    }

    async function handleExport() {
        const workbook = new ExcelJS.Workbook();
        const worksheet = workbook.addWorksheet('Packages');

        worksheet.columns = [
            { header: 'ID', key: 'id', width: 10 },
            { header: 'Order ID', key: 'order_id', width: 12 },
            { header: 'Customer', key: 'customer', width: 25 },
            { header: 'Weight', key: 'weight', width: 10 },
            { header: 'Dimensions', key: 'dimensions', width: 20 },
            { header: 'Descriptions', key: 'descriptions', width: 30 },
        ];

        packages.forEach((p) => {
            worksheet.addRow({
                id: p.id,
                order_id: p.order_id,
                customer: p.Order?.User?.name || '-',
                weight: p.weight,
                dimensions: p.dimensions,
                descriptions: p.descriptions,
            });
        });

        const buffer = await workbook.xlsx.writeBuffer();
        const blob = new Blob([buffer], {
            type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
        });
        saveAs(blob, 'packages.xlsx');
    }

    return (

        <>
            <NavbarComp />
            <div className="flex min-h-screen bg-sky-50">
                <SidebarComp />
                <main className="flex-1 p-6">
                    <div className="flex justify-between items-center mb-6">
                        <h1 className="text-2xl font-bold text-sky-900">Packages</h1>
                        <div className="flex gap-2">
                            <Button color="light" size="sm" onClick={handleExport}>
                                📥 Export xlsx
                            </Button>
                            <Button
                                color="blue"
                                size="sm"
                                className="bg-sky-600"
                                onClick={openCreate}
                            >
                                + Add package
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
                        <div className="bg-white rounded-2xl border border-sky-100 overflow-hidden">
                            <table className="w-full text-sm">
                                <thead>
                                    <tr className="bg-sky-50 text-sky-600 text-left">
                                        <th className="px-4 py-3">ID</th>
                                        <th className="px-4 py-3">Order</th>
                                        <th className="px-4 py-3">Customer</th>
                                        <th className="px-4 py-3">Weight</th>
                                        <th className="px-4 py-3">Dimensions</th>
                                        <th className="px-4 py-3">Descriptions</th>
                                        <th className="px-4 py-3">Action</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {packages.length === 0 ? (
                                        <tr>
                                            <td colSpan={7} className="text-center py-10 text-gray-400">
                                                No packages found
                                            </td>
                                        </tr>
                                    ) : (
                                        packages.map((pkg) => (
                                            <tr
                                                key={pkg.id}
                                                className="border-t border-sky-50 hover:bg-sky-50 transition"
                                            >
                                                <td className="px-4 py-3 text-gray-400 font-mono text-xs">
                                                    #{pkg.id}
                                                </td>
                                                <td className="px-4 py-3 text-sky-700 font-medium">
                                                    #ORD-{String(pkg.order_id).padStart(3, "0")}
                                                </td>
                                                <td className="px-4 py-3 text-gray-500">
                                                    {pkg.Order?.User?.name || "-"}
                                                </td>
                                                <td className="px-4 py-3 text-gray-500">
                                                    {pkg.weight} kg
                                                </td>
                                                <td className="px-4 py-3 text-gray-500">
                                                    {pkg.dimensions}
                                                </td>
                                                <td className="px-4 py-3 text-gray-500 max-w-xs truncate">
                                                    {pkg.descriptions}
                                                </td>
                                                <td className="px-4 py-3">
                                                    <div className="flex gap-2">
                                                        <Button
                                                            size="xs"
                                                            color="blue"
                                                            onClick={() => openEdit(pkg)}
                                                        >
                                                            Edit
                                                        </Button>
                                                        <Button
                                                            size="xs"
                                                            color="failure"
                                                            onClick={() => openDelete(pkg)}
                                                        >
                                                            Delete
                                                        </Button>
                                                    </div>
                                                </td>
                                            </tr>
                                        ))
                                    )}
                                </tbody>
                            </table>
                        </div>
                    )}
                </main>
            </div>

            {/* Create/Edit Modal */}
            <Modal show={showModal} onClose={() => setShowModal(false)} size="md">
                <ModalHeader className="text-sky-800">
                    {isEdit ? "Edit package" : "Add package"}
                </ModalHeader>
                <ModalBody>
                    {error && <Alert color="failure" className="mb-4">{error}</Alert>}
                    <form onSubmit={handleSubmit} className="flex flex-col gap-4">
                        {!isEdit && (
                            <div>
                                <Label value="Order" className="text-sky-800 mb-1" />
                                <select
                                    name="order_id"
                                    value={formData.order_id}
                                    onChange={handleChange}
                                    required
                                    className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm"
                                >
                                    <option value="">Select order</option>
                                    {orders
                                        .filter((o) => !o.Package)
                                        .map((o) => (
                                            <option key={o.id} value={o.id}>
                                                #ORD-{String(o.id).padStart(3, "0")} —{" "}
                                                {o.User?.name || "-"}
                                            </option>
                                        ))}
                                </select>
                            </div>
                        )}
                        <div>
                            <Label value="Weight (kg)" className="text-sky-800 mb-1" />
                            <TextInput
                                name="weight"
                                type="number"
                                step="0.01"
                                placeholder="2.5"
                                value={formData.weight}
                                onChange={handleChange}
                                required
                            />
                        </div>
                        <div>
                            <Label value="Dimensions (cm)" className="text-sky-800 mb-1" />
                            <TextInput
                                name="dimensions"
                                placeholder="30x20x15"
                                value={formData.dimensions}
                                onChange={handleChange}
                                required
                            />
                        </div>
                        <div>
                            <Label value="Descriptions" className="text-sky-800 mb-1" />
                            <TextInput
                                name="descriptions"
                                placeholder="Elektronik - Handle with care"
                                value={formData.descriptions}
                                onChange={handleChange}
                                required
                            />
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
                                    <Spinner size="sm" />
                                ) : isEdit ? (
                                    "Update"
                                ) : (
                                    "Create"
                                )}
                            </Button>
                        </div>
                    </form>
                </ModalBody>
            </Modal>

            {/* Delete Modal */}
            <Modal
                show={showDeleteModal}
                onClose={() => setShowDeleteModal(false)}
                size="sm"
            >
                <ModalHeader className="text-red-600">Delete package</ModalHeader>
                <ModalBody>
                    <p className="text-gray-600">
                        Yakin ingin menghapus package dari order{" "}
                        <strong>
                            #ORD-{String(selectedPackage?.order_id).padStart(3, "0")}
                        </strong>
                        ? Tindakan ini tidak dapat dibatalkan.
                    </p>
                    <div className="flex justify-end gap-3 mt-4">
                        <Button color="gray" onClick={() => setShowDeleteModal(false)}>
                            Cancel
                        </Button>
                        <Button
                            color="failure"
                            onClick={handleDelete}
                            disabled={submitLoading}
                        >
                            {submitLoading ? <Spinner size="sm" /> : "Delete"}
                        </Button>
                    </div>
                </ModalBody>
            </Modal>
        </>
    );
}