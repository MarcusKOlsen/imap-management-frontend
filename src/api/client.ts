const BASE_URL = import.meta.env.VITE_API_URL;

async function apiRequest<T>(
  endpoint: string,
  params: RequestInit & { query?: Record<string, any> } = {},
): Promise<T> {
  const { query, ...requestParams } = params;

  const url = new URL(`${BASE_URL}${endpoint}`);

  const token = localStorage.getItem("accessToken");
  
  // Append query to endpoint
  if (query) {
    Object.entries(query).forEach(([key, value]) => {
      // TODO: Check if this messes with nullable fields, or if
      // That is kept only for request bodies
      if (value !== undefined && value !== null) {
        url.searchParams.append(key, String(value));
      }
    });
  }

  // For photos and stuff other than JSON
  const isFormData = requestParams.body instanceof FormData;

  const response = await fetch(url.toString(), {
    ...requestParams,
    headers: {
      ...(isFormData
        ? {}
        : {
            "Content-Type": "application/json",
            ...BASE_URL(token && {
              Authorization: `Bearer ${token}`,
            })
          }),
      ...requestParams.headers,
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
}

export default apiRequest;
