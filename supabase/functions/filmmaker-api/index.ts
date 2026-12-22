// Only this function needs project-level credentials. Never forward incoming headers or arbitrary paths.
Deno.serve(async (req) => {
  const secret = Deno.env.get('FILMMAKER_TOKEN')?.trim()
  if (!secret || req.headers.get('x-filmmaker-token') !== secret) return new Response(null, {status:401})
  const { pathname, search } = new URL(req.url)
  const path = pathname.replace(/^\/filmmaker-api/, '')
  const table = '/rest/v1/filmmaker_content'
  const select = '?select=document'
  const one = select + '&id=eq.portfolio'
  const sign = /^\/storage\/v1\/object\/upload\/sign\/filmmaker-media\/media\/[a-f0-9-]{36}\.(jpg|png|webp|mp4|webm)$/.test(path)
  const method = req.method
  const allowed = path === table && (
    (method === 'GET' && search === one) ||
    (method === 'POST' && search === select) ||
    (method === 'PATCH' && search.startsWith(one + '&revision=eq.') &&
      /^[a-z0-9-]{1,64}$/.test(search.slice((one + '&revision=eq.').length)))
  )
  // Statistik: tambah satu kunjungan, atau baca hitungan sejak tanggal tertentu.
  const track = path === '/rest/v1/rpc/filmmaker_track' && method === 'POST' && !search
  const visits = path === '/rest/v1/filmmaker_visits' && method === 'GET' &&
    /^\?select=day,path,device,source,views,visitors&day=gte\.\d{4}-\d{2}-\d{2}$/.test(search)
  if (!allowed && !track && !visits && !(sign && method === 'POST' && !search)) return new Response(null, {status:403})
  const key = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!
  const upstream = await fetch(Deno.env.get('SUPABASE_URL')! + path + search, {
    method, redirect:'error',
    headers: {apikey:key, Authorization:'Bearer ' + key, 'Content-Type':'application/json', Prefer:'return=representation'},
    body: method === 'GET' ? undefined : sign ? '{}' : await req.text()
  })
  return new Response(upstream.body, {status:upstream.status, headers:{'Content-Type':'application/json','Cache-Control':'no-store'}})
})

