
(async function protectPage() {
    const token = localStorage.getItem("adhivonToken");

    if (!token) {
        window.location.replace("auth.html");
        return;
    }

    try {
        const response = await fetch(
            "http://localhost:5000/api/auth/me",
            {
                method: "GET",
                headers: {
                    Authorization: `Bearer ${token}`
                }
            }
        );

        const data = await response.json();

        if (!response.ok || !data.success) {
            throw new Error("Authentication failed");
        }

        localStorage.setItem(
            "adhivonUser",
            JSON.stringify(data.user)
        );

    } catch (error) {
        localStorage.removeItem("adhivonToken");
        localStorage.removeItem("adhivonUser");

        window.location.replace("auth.html");
    }
})();
