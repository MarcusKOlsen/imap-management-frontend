const BASE_URL = import.meta.env.API_URL

async function apiRequest<T>(
    endpoint: string,
    params: RequestInit = {}
): Promise<T> {
    const response = await fetch(`${BASE_URL}${endpoint}`, {
        ...params,
        headers: {
            "Content-Type": "application/json",
            ...params.headers,
        },
    });

    if (!response.ok) {
        throw new Error(`Error with API: ${response.status}`);
    }

    return response.json() as Promise<T>;
} export default apiRequest;