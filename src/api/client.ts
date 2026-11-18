const BASE_URL = import.meta.env.API_URL

async function apiRequest<T>(
    endpoint: string,
    params: RequestInit = {}
): Promise<T> {
    const isFormData = params.body instanceof FormData;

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