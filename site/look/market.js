// Carry the selected market only. Never forward the current URL, form data or pass identifiers.
(() => {
  const query = new URLSearchParams(location.search)
  const india = query.has('currency') ? query.get('currency') === 'INR' : query.get('market') === 'in'
  if (!india) return
  const shared = new Set(['/app/', '/sale-planner/', '/seller-ai/', '/contact/', '/about/',
    '/privacy/', '/terms/', '/security/', '/quotes/', '/studio/', '/account/'])
  for (const a of document.links) {
    if (a.origin !== location.origin || a.hasAttribute('download') || a.id === 'proNotify' || a.id === 'pass') continue
    const dest = new URL(a.href)
    if (dest.search || a.getAttribute('href').startsWith('#')) continue
    if (dest.pathname === '/pricing/') dest.pathname = '/in/pricing/'
    else if (dest.pathname === '/') dest.pathname = '/in/'
    else if (shared.has(dest.pathname) || dest.pathname.startsWith('/tools/') || dest.pathname === '/pro/') {
      if (a.id === 'exampleLink') continue
      dest.search = '?market=in'
    } else continue
    a.setAttribute('href', dest.pathname + dest.search + dest.hash)
  }
})()
