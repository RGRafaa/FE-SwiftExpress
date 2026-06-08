import { useEffect, useState } from "react";
import {
    Spinner, Badge, Button, Modal, Label,
    TextInput, Select, Alert, ModalHeader, ModalBody
} from "flowbite-react";
import { fetchAPI, exportExcel } from "../../utils/api";
import NavbarComp from "../../components/NavbarComp";
import SidebarComp from "../../components/SidebarComp";


export default function Users() {
    const [users, setUsers] = useState([]);
    const [loading, setLoading] = useState(true);
    const [submitLoading, setSubmitLoading] = useState(false);
    const [error, setError] = useState(null);
    const [success, setSuccess] = useState(null);
    const [showModal, setShowModal] = useState(false);
    const [showDeleteModal, setShowDeleteModal] = useState(false);
    const [selectedUser, setSelectedUser] = useState(null);
    const [isEdit, setIsEdit] = useState(false);
    const [currentPage, setCurrentPage] = useState(1);
    const [totalPage, setTotalPage] = useState(1);
    const [formData, setFormData] = useState({
        name: "",
        email: "",
        phone: "",
        password: "",
        role: "customer",
    });

    async function getUsers(page = 1) {
        setLoading(true);
        try {
            const result = await fetchAPI(`/users?page=${page}&limit=10`);
            if (result.status === 200) {
                setUsers(result.data.data);
                setTotalPage(result.data.totalPage);
            }
        } catch (error) {
            console.log(error.message);
        } finally {
            setLoading(false);
        }
    }

    useEffect(() => {
        getUsers();
    }, []);

    function handleChange(e) {
        setFormData({ ...formData, [e.target.name]: e.target.value });
    }

    function openCreate() {
        setIsEdit(false);
        setFormData({ name: "", email: "", phone: "", password: "", role: "customer" });
        setError(null);
        setShowModal(true);
    }

    function openEdit(user) {
        setIsEdit(true);
        setSelectedUser(user);
        setFormData({
            name: user.name,
            email: user.email,
            phone: user.phone,
            password: "",
            role: user.role,
        });
        setError(null);
        setShowModal(true);
    }

    function openDelete(user) {
        setSelectedUser(user);
        setShowDeleteModal(true);
    }

    async function handleSubmit(e) {
        e.preventDefault();
        setSubmitLoading(true);
        setError(null);

        try {
            let result;
            if (isEdit) {
                const payload = { ...formData };
                if (!payload.password) delete payload.password;
                result = await fetchAPI(`/users/${selectedUser.id}`, "PUT", payload);
            } else {
                result = await fetchAPI("/users", "POST", formData);
            }

            if (result.status === 200 || result.status === 201) {
                setSuccess(isEdit ? "User berhasil diupdate!" : "User berhasil dibuat!");
                setShowModal(false);
                getUsers(currentPage);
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
            const result = await fetchAPI(`/users/${selectedUser.id}`, "DELETE");
            if (result.status === 200) {
                setSuccess("User berhasil dihapus!");
                setShowDeleteModal(false);
                getUsers(currentPage);
            } else {
                setError(result.message || "Gagal menghapus user");
            }
        } catch (err) {
            setError("Terjadi kesalahan, coba lagi");
        } finally {
            setSubmitLoading(false);
        }
    }

    function getRoleBadge(role) {
        const map = {
            admin: "failure",
            courier: "indigo",
            customer: "success",
        };
        return map[role] || "gray";
    }

    function handleExport() {
    exportExcel('/users/export', 'users.xlsx');
    }

    return (
        <>
            <NavbarComp />
            <div className="flex min-h-screen bg-sky-50">
                <SidebarComp />
                <main className="flex-1 p-6">
                    <div className="flex justify-between items-center mb-6">
                        <h1 className="text-2xl font-bold text-sky-900">Users</h1>
                        <div className="flex gap-2">
                            <Button color="light" size="sm" onClick={handleExport}>
                                📥 Export xlsx
                            </Button>
                            <Button color="blue" size="sm" className="bg-sky-600" onClick={openCreate}>
                                + Add user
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
                                            <th className="px-4 py-3">Phone</th>
                                            <th className="px-4 py-3">Role</th>
                                            <th className="px-4 py-3">Action</th>
                                        </tr>
                                    </thead>
                                    <tbody>
                                        {users.map((user) => (
                                            <tr key={user.id} className="border-t border-sky-50 hover:bg-sky-50 transition">
                                                <td className="px-4 py-3 text-gray-400 font-mono text-xs">#{user.id}</td>
                                                <td className="px-4 py-3 font-medium text-sky-900">{user.name}</td>
                                                <td className="px-4 py-3 text-gray-500">{user.email}</td>
                                                <td className="px-4 py-3 text-gray-500">{user.phone}</td>
                                                <td className="px-4 py-3">
                                                    <Badge color={getRoleBadge(user.role)} className="capitalize">
                                                        {user.role}
                                                    </Badge>
                                                </td>
                                                <td className="px-4 py-3">
                                                    <div className="flex gap-2">
                                                        <Button size="xs" color="failure" onClick={() => openEdit(user)}>
                                                            Edit
                                                        </Button>
                                                        <Button size="xs" color="failure" onClick={() => openDelete(user)}>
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
                                        onClick={() => { setCurrentPage(page); getUsers(page); }}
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
                    {isEdit ? "Edit user" : "Add user"}
                </ModalHeader>
                <ModalBody>
                    {error && <Alert color="failure" className="mb-4">{error}</Alert>}
                    <form onSubmit={handleSubmit} className="flex flex-col gap-4">
                        <div>
                            <Label value="Name" className="text-sky-800 mb-1" />
                            <TextInput name="name" value={formData.name} onChange={handleChange} required />
                        </div>
                        <div>
                            <Label value="Email" className="text-sky-800 mb-1" />
                            <TextInput name="email" type="email" value={formData.email} onChange={handleChange} required />
                        </div>
                        <div>
                            <Label value="Phone" className="text-sky-800 mb-1" />
                            <TextInput name="phone" value={formData.phone} onChange={handleChange} required />
                        </div>
                        <div>
                            <Label value={isEdit ? "Password (kosongkan jika tidak diubah)" : "Password"} className="text-sky-800 mb-1" />
                            <TextInput name="password" type="password" value={formData.password} onChange={handleChange} required={!isEdit} />
                        </div>
                        <div>
                            <Label value="Role" className="text-sky-800 mb-1" />
                            <Select name="role" value={formData.role} onChange={handleChange}>
                                <option value="customer">Customer</option>
                                <option value="courier">Courier</option>
                                <option value="admin">Admin</option>
                            </Select>
                        </div>
                        <div className="flex justify-end gap-3 mt-2">
                            <Button color="blue" onClick={() => setShowModal(false)}>Cancel</Button>
                            <Button type="submit" color="blue" className="bg-sky-600" disabled={submitLoading}>
                                {submitLoading ? <Spinner size="sm" /> : isEdit ? "Update" : "Create"}
                            </Button>
                        </div>
                    </form>
                </ModalBody>
            </Modal>

            {/* Delete Modal */}
            <Modal show={showDeleteModal} onClose={() => setShowDeleteModal(false)} size="sm">
                <ModalHeader className="text-red-600">Delete user</ModalHeader>
                <ModalBody>
                    <p className="text-gray-600">
                        Yakin ingin menghapus user <strong>{selectedUser?.name}</strong>? Tindakan ini tidak dapat dibatalkan.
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