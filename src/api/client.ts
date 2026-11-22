const BASE_URL = import.meta.env.VITE_API_URL;

type ApiRequestParams = RequestInit & {
  query?: Record<string, any>;
  responseType?: "json" | "blob" | "text";
};

async function apiRequest<T>(
  endpoint: string,
  params: ApiRequestParams = {},
): Promise<T> {
  const { query, responseType = "json", ...requestParams } = params;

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

  // For photos
  const isFormData = requestParams.body instanceof FormData;
  console.log("FETCH:", url.toString());
  const response = await fetch(url.toString(), {
    ...requestParams,
    headers: {
      ...(token && {
        Authorization: `Bearer ${token}`,
      }),
      ...(!isFormData && {
        "Content-Type": "application/json",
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

  switch (responseType) {
    case "blob":
      return (await response.blob()) as T;
    case "text":
      return (await response.text()) as T;
    default:
      return (await response.json()) as T;
  }
}

export default apiRequest;
