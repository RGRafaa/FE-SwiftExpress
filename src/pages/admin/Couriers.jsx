import { useEffect, useState } from "react";
import {
    Spinner, Badge, Button, Modal, ModalHeader, ModalBody, Label,
    TextInput, Select, Alert
} from "flowbite-react";
import { fetchAPI, exportExcel } from "../../utils/api";
import NavbarComp from "../../components/NavbarComp";
import SidebarComp from "../../components/SidebarComp";

export default function Couriers() {
    const [couriers, setCouriers] = useState([]);
    const [users, setUsers] = useState([]);
    const [loading, setLoading] = useState(true);
    const [submitLoading, setSubmitLoading] = useState(false);
    const [error, setError] = useState(null);
    const [success, setSuccess] = useState(null);
    const [showModal, setShowModal] = useState(false);
    const [showDeleteModal, setShowDeleteModal] = useState(false);
    const [selectedCourier, setSelectedCourier] = useState(null);
    const [isEdit, setIsEdit] = useState(false);
    const [currentPage, setCurrentPage] = useState(1);
    const [totalPage, setTotalPage] = useState(1);
    const [formData, setFormData] = useState({
        user_id: "",
        status: "available",
        stationed_at: "",
    });

    async function getCouriers(page = 1) {
        setLoading(true);
        try {
            const result = await fetchAPI(`/couriers?page=${page}&limit=10`);
            if (result.status === 200) {
                setCouriers(result.data.data);
                setTotalPage(result.data.totalPage);
            }
        } catch (error) {
            console.log(error.message);
        } finally {
            setLoading(false);
        }
    }

    async function getUsers() {
        try {
            const result = await fetchAPI("/users?limit=100");
            if (result.status === 200) {
                const courierUsers = result.data.data.filter((u) => u.role === "courier");
                setUsers(courierUsers);
            }
        } catch (error) {
            console.log(error.message);
        }
    }

    useEffect(() => {
        getCouriers();
        getUsers();
    }, []);

    function handleChange(e) {
        setFormData({ ...formData, [e.target.name]: e.target.value });
    }

    function openCreate() {
        setIsEdit(false);
        setFormData({ user_id: "", status: "available", stationed_at: "" });
        setError(null);
        setShowModal(true);
    }

    function openEdit(courier) {
        setIsEdit(true);
        setSelectedCourier(courier);
        setFormData({
            user_id: courier.user_id,
            status: courier.status,
            stationed_at: courier.stationed_at,
        });
        setError(null);
        setShowModal(true);
    }

    function openDelete(courier) {
        setSelectedCourier(courier);
        setShowDeleteModal(true);
    }

    async function handleSubmit(e) {
        e.preventDefault();
        setSubmitLoading(true);
        setError(null);

        try {
            let result;
            if (isEdit) {
                result = await fetchAPI(`/couriers/${selectedCourier.id}`, "PUT", formData);
            } else {
                result = await fetchAPI("/couriers", "POST", formData);
            }

            if (result.status === 200 || result.status === 201) {
                setSuccess(isEdit ? "Courier berhasil diupdate!" : "Courier berhasil dibuat!");
                setShowModal(false);
                getCouriers(currentPage);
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
            const result = await fetchAPI(`/couriers/${selectedCourier.id}`, "DELETE");
            if (result.status === 200) {
                setSuccess("Courier berhasil dihapus!");
                setShowDeleteModal(false);
                getCouriers(currentPage);
            } else {
                setError(result.message || "Gagal menghapus courier");
            }
        } catch (err) {
            setError("Terjadi kesalahan, coba lagi");
        } finally {
            setSubmitLoading(false);
        }
    }

    function getStatusBadge(status) {
        const map = {
            available: "success",
            on_delivery: "blue",
            off_duty: "gray",
        };
        return map[status] || "gray";
    }

    function handleExport() {
    exportExcel('/couriers/export', 'couriers.xlsx');
    }


    return (
        <>
            <NavbarComp />
            <div className="flex min-h-screen bg-sky-50">
                <SidebarComp />
                <main className="flex-1 p-6">
                    <div className="flex justify-between items-center mb-6">
                        <h1 className="text-2xl font-bold text-sky-900">Couriers</h1>
                        <div className="flex gap-2">
                            <Button color="light" size="sm" onClick={handleExport}>
                                📥 Export xlsx
                            </Button>
                            <Button color="blue" size="sm" className="bg-sky-600" onClick={openCreate}>
                                + Add courier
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
                                            <th className="px-4 py-3">Name</th>
                                            <th className="px-4 py-3">Email</th>
                                            <th className="px-4 py-3">Stationed at</th>
                                            <th className="px-4 py-3">Status</th>
                                            <th className="px-4 py-3">Action</th>
                                        </tr>
                                    </thead>
                                    <tbody>
                                        {couriers.map((courier) => (
                                            <tr key={courier.id} className="border-t border-sky-50 hover:bg-sky-50 transition">
                                                <td className="px-4 py-3 text-gray-400 font-mono text-xs">#{courier.id}</td>
                                                <td className="px-4 py-3 font-medium text-sky-900">{courier.User?.name || "-"}</td>
                                                <td className="px-4 py-3 text-gray-500">{courier.User?.email || "-"}</td>
                                                <td className="px-4 py-3 text-gray-500">{courier.stationed_at}</td>
                                                <td className="px-4 py-3">
                                                    <Badge color={getStatusBadge(courier.status)} className="capitalize">
                                                        {courier.status?.replace("_", " ")}
                                                    </Badge>
                                                </td>
                                                <td className="px-4 py-3">
                                                    <div className="flex gap-2">
                                                        <Button size="xs" color="blue" onClick={() => openEdit(courier)}>
                                                            Edit
                                                        </Button>
                                                        <Button size="xs" color="failure" onClick={() => openDelete(courier)}>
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
                                        onClick={() => { setCurrentPage(page); getCouriers(page); }}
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
                    {isEdit ? "Edit courier" : "Add courier"}
                </ModalHeader>
                <ModalBody>
                    {error && <Alert color="failure" className="mb-4">{error}</Alert>}
                    <form onSubmit={handleSubmit} className="flex flex-col gap-4">
                        <div>
                            <Label value="User (courier)" className="text-sky-800 mb-1" />
                            <Select name="user_id" value={formData.user_id} onChange={handleChange} required>
                                <option value="">Select user</option>
                                {users.map((u) => (
                                    <option key={u.id} value={u.id}>{u.name} — {u.email}</option>
                                ))}
                            </Select>
                        </div>
                        <div>
                            <Label value="Stationed at" className="text-sky-800 mb-1" />
                            <TextInput
                                name="stationed_at"
                                placeholder="Depok"
                                value={formData.stationed_at}
                                onChange={handleChange}
                                required
                            />
                        </div>
                        <div>
                            <Label value="Status" className="text-sky-800 mb-1" />
                            <Select name="status" value={formData.status} onChange={handleChange}>
                                <option value="available">Available</option>
                                <option value="on_delivery">On delivery</option>
                                <option value="off_duty">Off duty</option>
                            </Select>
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
                <ModalHeader className="text-red-600">Delete courier</ModalHeader>
                <ModalBody>
                    <p className="text-gray-600">
                        Yakin ingin menghapus courier <strong>{selectedCourier?.User?.name}</strong>? Tindakan ini tidak dapat dibatalkan.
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