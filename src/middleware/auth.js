import { redirect } from "react-router-dom";

export function auth() {
    const access_token = localStorage.getItem("access_token");
    if (!access_token) {
        return redirect("/login");
    }
    return null;
}

export function authAdmin() {
    const access_token = localStorage.getItem("access_token");
    const user = JSON.parse(localStorage.getItem("user"));
    if (!access_token) {
        return redirect("/login");
    }
    if (user?.role !== "admin") {
        return redirect("/");
    }
    return null;
}

export function authCourier() {
    const access_token = localStorage.getItem("access_token");
    const user = JSON.parse(localStorage.getItem("user"));
    if (!access_token) {
        return redirect("/login");
    }
    if (user?.role !== "courier" && user?.role !== "admin") {
        return redirect("/");
    }
    return null;
}