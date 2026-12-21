export function selectFilms(list, order) {
  const chosen = order?.map((slug) => list.find((p) => p.slug === slug)).filter(Boolean);
  return chosen?.length
    ? chosen.slice(0, 6)
    : [...list].sort((a, b) => Number(b.featured) - Number(a.featured)).slice(0, 6);
}
