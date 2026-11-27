const BASE_URL = "http://127.0.0.1:8000";

async function handleResponse(response, fallback) {
    if (response.status === 204) {
        return null;
    }

    const text = await response.text();

    let data = {};

    try {
        data = text ? JSON.parse(text) : {};
    } catch {
        data = { detail: text };
    }

    if (!response.ok) {
        const message =
            typeof data.detail === "string"
                ? data.detail
                : typeof data.message === "string"
                    ? data.message
                    : `${fallback}: ${response.status}`;

        console.error("API ERROR:", {
            url: response.url,
            status: response.status,
            response: data,
        });

        throw new Error(message);
    }

    return data;
}

async function request(path, options = {}, fallback = "Request failed") {
    const token = localStorage.getItem("authToken");

    const headers = {
        ...options.headers,
    };

    if (options.body) {
        headers["Content-Type"] = "application/json";
    }

    if (token) {
        headers["Authorization"] = `Bearer ${token}`;
    }

    const response = await fetch(`${BASE_URL}${path}`, {
        ...options,
        headers,
    });

    if (response.status === 401) {
        localStorage.removeItem("authToken");
        localStorage.removeItem("user");

        window.location.href = "/login";

        throw new Error("Session expired. Please sign in again.");
    }

    return handleResponse(response, fallback);
}


async function authRequest(path, email, password, fallback) {
    const response = await fetch(`${BASE_URL}${path}`, {
        method: "POST",
        headers: {
            "Content-Type": "application/json",
        },
        body: JSON.stringify({ email, password }),
    });

    return handleResponse(response, fallback);
}

export function loginUser(email, password) {
    return authRequest(
        "/auth/login",
        email,
        password,
        "Login failed"
    );
}

export function registerUser(email, password) {
    return authRequest(
        "/auth/register",
        email,
        password,
        "Registration failed"
    );
}


export function getIssues() {
    return request("/issues/", {}, "Failed to fetch issues");
}

export function createIssue(itemData) {
    return request(
        "/issues/",
        {
            method: "POST",
            body: JSON.stringify(itemData),
        },
        "Failed to create issue"
    );
}

export function updateIssue(itemId, itemData) {
    return request(
        `/issues/${itemId}`,
        {
            method: "PUT",
            body: JSON.stringify(itemData),
        },
        "Failed to update issue"
    );
}

export function deleteIssue(itemId) {
    return request(
        `/issues/${itemId}`,
        {
            method: "DELETE",
        },
        "Failed to delete issue"
    );
}


export function getServices() {
    return request("/services/", {}, "Failed to fetch services");
}


export function runTriage(rawText) {
    return request(
        "/triage/",
        {
            method: "POST",
            body: JSON.stringify({ raw_text: rawText }),
        },
        "AI triage failed"
    );
}


export function updateTheme(theme) {
    return request(
        "/users/theme",
        {
            method: "PATCH",
            body: JSON.stringify({ theme }),
        },
        "Failed to update theme"
    );
}