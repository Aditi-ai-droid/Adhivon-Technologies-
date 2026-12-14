
const API_BASE_URL =
    window.location.protocol === "http:" || window.location.protocol === "https:"
        ? `${window.location.origin}/api`
        : "http://localhost:5000/api";

async function apiRequest(endpoint, options = {}) {
    try {
        const response = await fetch(`${API_BASE_URL}${endpoint}`, {
            ...options,
            headers: {
                "Content-Type": "application/json",
                ...options.headers
            }
        });

        const data = await response.json();

        if (!response.ok) {
            throw new Error(data.message || "Something went wrong");
        }

        return data;

    } catch (error) {
        if (error instanceof TypeError) {
            throw new Error("Unable to connect to ADHIVON server. Please try again.");
        }

        throw error;
    }
}
