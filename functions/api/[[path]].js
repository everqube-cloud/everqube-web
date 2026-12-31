// This preview intentionally reads no shared seller bindings or secrets.
export function onRequest({ request }) {
  const path = new URL(request.url).pathname;
  const headers = {
    "Cache-Control": "no-store",
    "X-Robots-Tag": "noindex, nofollow",
  };
  if (request.method === "GET" && ["/api/config", "/api/health"].includes(path))
    return Response.json(
      {
        release: "accessguard-preview-2",
        currency: request.cf?.country === "IN" ? "INR" : "USD",
        scans: false,
        checkout: false,
      },
      { headers },
    );
  return Response.json(
    { error: "Preview only. This operation is offline." },
    { headers, status: 503 },
  );
}
