const XLSX_MIME =
    "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet";
const BASE_URL = "http://localhost:3000";
export async function fetchAPI(endpoint, method = "GET", body = null) {
    const token = localStorage.getItem("access_token");
    const options = {
        method,
        headers: {
            "Content-Type": "application/x-www-form-urlencoded",
            ...(token && { authorization: token }),
        },
    };

    if (body) {
        options.body = new URLSearchParams(body).toString();
    }
    const response = await fetch(`${BASE_URL}${endpoint}`, options);
    const data = await response.json();
    return data;
}


export async function exportExcel(endpoint, filename = "export.xlsx") {
    try {
        const token = localStorage.getItem("access_token");
        const response = await fetch(`${BASE_URL}${endpoint}`, {
            method: "GET",
            headers: {
                ...(token && { authorization: token }),
                Accept: XLSX_MIME,
            },
        });

        if (!response.ok) {
            const text = await response.text();
            console.log("Response Error:", text);
            throw new Error(`Gagal export file (${response.status})`);
        }

        const contentType = response.headers.get("content-type") || "";
        if (contentType.includes("text/csv")) {
            throw new Error("Server mengirim CSV. Hanya file .xlsx yang didukung.");
        }
        if (
            !contentType.includes("spreadsheetml") &&
            !contentType.includes("excel")
        ) {
            throw new Error("Format tidak didukung. Hanya file Excel (.xlsx).");
        }

        const contentDisposition = response.headers.get("content-disposition") || "";
        let suggestedName = filename.endsWith(".xlsx")
            ? filename
            : `${filename.replace(/\.[^.]+$/, "")}.xlsx`;

        if (contentDisposition) {
            const m = contentDisposition.match(
                /filename\*=UTF-8''([^;]+)|filename="?([^";]+)"?/i
            );
            if (m) {
                suggestedName = decodeURIComponent(m[1] || m[2]);
            }
        }

        const blob = await response.blob();
        const url = window.URL.createObjectURL(blob);
        const link = document.createElement("a");
        link.href = url;
        link.download = suggestedName;
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
        window.URL.revokeObjectURL(url);
    } catch (err) {
        console.error("Export Error:", err);
        throw err;
    }
}

