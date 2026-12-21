const image = /* groq */ `{ alt, hotspot, crop, "asset": asset->{ url, "w": metadata.dimensions.width, "h": metadata.dimensions.height } }`;

/** Satu permintaan untuk seluruh isi situs. */
export const SITE_QUERY = /* groq */ `{
  "site": *[_id == "siteSettings"][0]{
    "order": homeFilms[]->slug.current, brand, name, tagline, email, location, formEndpoint, showPlaceholderNotice,
    socials[]{ label, handle, url },
    contactImage${image}, aboutImage${image},
    "showreel": showreel.asset->url, "clip": homeClip.asset->url
  },
  "about": *[_id == "aboutPage"][0]{
    bio, interest, skills, software,
    portrait${image},
    education[]{ title, place, period },
    experience[]{ title, place, period, note },
    approach[]{ title, text, image${image} }
  },
  "films": *[_type == "film" && defined(slug.current)] | order(orderRank asc){
    title, "slug": slug.current, section, category, year, duration, genre, role, featured, synopsis,
    poster${image}, stills[]${image},
    "preview": previewClip.asset->url, trailerUrl, "trailerFile": trailerFile.asset->url,
    director, dop, editor, crew[]{ role, name },
    btsNote, btsImages[]${image}
  },
  "awards": *[_type == "award"] | order(year desc, _createdAt desc){
    award, festival, year, filmTitle, film->{ title, "slug": slug.current }, image${image}
  }
}`;
