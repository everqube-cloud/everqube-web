// Internal fulfillment adapter. No public route. Never accept grants from client input.
// The live checkout must supply a server-side authorizer bound to the buyer session.
const objectKey = 'margin-audit/v1.0.zip.b64';
const checksum = '8bec300f697f2deae9e0168581b83caac6342bde0952e59ede82d41c006fb959';
const headers = {
  'Cache-Control':'private, no-store',
  'X-Content-Type-Options':'nosniff',
  'X-Robots-Tag':'noindex, nofollow',
};
const deny = status => new Response(null, {status,headers});

export async function deliverMarginAudit(request,env,authorize) {
  if (new URL(request.url).origin !== 'https://everqube.com' ||
      request.method !== 'POST' || request.headers.get('Origin') !== 'https://everqube.com' ||
      env.ENABLE_PAID_DELIVERY !== 'yes' || !env.EVERQUBE_PRODUCTS ||
      typeof authorize !== 'function') return deny(404);
  try {
    // Authorizer must check a signed buyer session, match a server-created order,
    // recheck capture and refunds with the gateway, and reject revoked grants.
    const grant = await authorize(request);
    const valid = () => grant?.product === 'margin-audit-v1' &&
      grant.mode === 'live' && grant.captured === true && grant.refunded === false &&
      grant.revoked === false && grant.orderMatched === true && grant.sessionVerified === true &&
      Number.isSafeInteger(grant.expiresAt) && grant.expiresAt > Date.now();
    if (!valid()) return deny(403);
    const bytes=await verifiedArchive(env);
    if(!bytes)return deny(503);
    if (!valid()) return deny(403);
    return new Response(bytes, {headers:{...headers,'Content-Type':'application/zip',
      'Content-Disposition':'attachment; filename="Everqube-Margin-Audit-1.0.zip"'}});
  } catch { return deny(503); }
}
export async function verifiedArchive(env){
    const encoded = await env.EVERQUBE_PRODUCTS.get(objectKey,'text');
    if (typeof encoded !== 'string' || encoded.length !== 5528) return null;
    const bytes = Uint8Array.from(atob(encoded), c=>c.charCodeAt(0));
    const digest = new Uint8Array(await crypto.subtle.digest('SHA-256',bytes));
    if (Array.from(digest, n=>n.toString(16).padStart(2,'0')).join('') !== checksum)
      return null;
    return bytes;
}
