/** Calls a same-origin API route and returns `data`, or throws its message. */
export async function requestData<T>(
  url: string,
  options: { method?: string; body?: unknown } = {},
): Promise<T> {
  const response = await fetch(url, {
    method: options.method ?? "GET",
    credentials: "same-origin",
    cache: "no-store",
    ...(options.body !== undefined && {
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(options.body),
    }),
  });

  const result = await response.json();

  if (!response.ok || result.success === false) {
    throw new Error(result?.error?.message ?? "Something went wrong");
  }

  return result.data as T;
}
