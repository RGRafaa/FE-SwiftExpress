import { useContext, useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import { Button, Label, TextInput, Spinner, Alert } from "flowbite-react";
import { AuthContext } from "../contexts/AuthContext";
import { fetchAPI } from "../utils/api";
import NavbarComp from "../components/NavbarComp";

export default function Login() {
    const { login } = useContext(AuthContext);
    const navigate = useNavigate();
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState(null);
    const [formData, setFormData] = useState({
        email: "",
        password: "",
    });

    function handleChange(e) {
        setFormData({ ...formData, [e.target.name]: e.target.value });
    }


    async function handleSubmit(e) {
        e.preventDefault();
        setLoading(true);
        setError(null);

        
        try {
            const result = await fetchAPI("/login", "POST", {
                email: formData.email,
                password: formData.password,
            });

            if (result.status === 200) {
                login(result.data.token, result.data.data); // ganti .user jadi .data

                const role = result.data.data.role; // ganti .user.role jadi .data.role
                if (role === "admin") {
                    navigate("/admin");
                } else if (role === "courier") {
                    navigate("/courier");
                } else {
                    navigate("/home");
                }
        } else {
            setError(result.message || "Login gagal, periksa email dan password");
        }
    } catch (err) {
        console.log("error detail:", err.message, err.stack);
        setError("Terjadi kesalahan, coba lagi");
    } finally {
        setLoading(false);
    }
}

return (
    <>
        <NavbarComp />
        <div className="min-h-screen bg-sky-50 flex items-center justify-center px-4">
            <div className="bg-white rounded-2xl border border-sky-100 shadow-sm p-8 w-full max-w-md">

                {/* Logo */}
                <div className="text-center mb-8 w-max-xs mx-auto">
                    <h1 className="text-2xl font-bold text-sky-700">SwiftExpress</h1>
                    <p className="text-gray-500 text-sm mt-1">Sign in to your account</p>
                </div>

                {/* Error */}
                {error && (
                    <Alert color="failure" className="mb-4">
                        {error}
                    </Alert>
                )}

                {/* 1. PY-12 bikin container lebih tinggi */}
                <div className="w-full max-w-md mx-auto bg-white border border-sky-100 rounded-2xl shadow-xl px-8 py-12 transition-all duration-300 hover:shadow-2xl">

                    {/* 2. MB-8 kasih ruang lebih tinggi di bawah judul */}
                    <div className="text-center mb-8">
                        <h2 className="text-2xl font-bold text-sky-900">Welcome Back</h2>
                        <p className="text-sm text-sky-600 mt-1">Please enter your details to sign in</p>
                    </div>

                    {/* 3. GAP-7 bikin jarak antar input lebih renggang ke bawah */}
                    <form onSubmit={handleSubmit} className="flex flex-col gap-7">
                        <div>
                            <Label htmlFor="email" value="Email Address" className="text-sky-900 font-semibold mb-1.5 block text-sm" />
                            <TextInput id="email" name="email" type="email" placeholder="admin@ekspedisi.com" value={formData.email} onChange={handleChange} required className="shadow-sm" />
                        </div>

                        <div>
                            <Label htmlFor="password" value="Password" className="text-sky-900 font-semibold mb-1.5 block text-sm" />
                            <TextInput id="password" name="password" type="password" placeholder="••••••••" value={formData.password} onChange={handleChange} required className="shadow-sm" />
                        </div>

                        <div className="flex items-center justify-between text-xs text-sky-700 font-medium -mt-2">
                            <label className="flex items-center gap-2 cursor-pointer">
                                <input type="checkbox" className="rounded text-sky-600 focus:ring-sky-500 w-3.5 h-3.5" />
                                Remember me
                            </label>
                            <a href="#forgot" className="hover:underline text-sky-600">Forgot password?</a>
                        </div>

                        <Button
                            type="submit"
                            color="blue"
                            className="bg-sky-600 hover:bg-sky-700 text-white font-semibold py-2 rounded-xl mt-2 transition-all duration-300 hover:scale-[1.02] active:scale-[0.98] shadow-md hover:shadow-sky-200"
                            disabled={loading}
                        >
                            {loading ? (
                                <div className="flex items-center justify-center gap-2">
                                    <Spinner size="sm" light={true} />
                                    <span className="font-medium">Securing connection...</span>
                                </div>
                            ) : (
                                "Sign In to Account"
                            )}
                        </Button>
                    </form>
                </div>
            </div>
        </div>
    </>
);
}