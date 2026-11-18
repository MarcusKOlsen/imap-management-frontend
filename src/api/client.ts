const BASE_URL = import.meta.env.VITE_API_URL

async function apiRequest<T>(
    endpoint: string,
    params: RequestInit = {}
): Promise<T> {
    const isFormData = params.body instanceof FormData;
    console.log(`Attempting fetch to: ${BASE_URL}${endpoint}`);

    const response = await fetch(`${BASE_URL}${endpoint}`, {
        ...params,
        headers: {
            ...(isFormData ? {} : {
                "Content-Type": "application/json",
            }),
            ...params.headers,
        },
    });

    if (!response.ok) {
        const errorBody = await response.json().catch(() => ({}));
        throw new Error(errorBody.message || `Error with API: ${response.status}`);
    }

    if (response.status === 204) {
        return undefined as T;
    }

    return response.json() as Promise<T>;
} export default apiRequest;