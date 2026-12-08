// Compact row format for the starter spots of the later cities.
// row(id, name, cat, lat, lng, facing|null, bestTime, crowd, osmQuery, wikiTitle, description, howToFind, extra)
// extra: { paid: 'note', photo: false, img: 'File:…', posts: [...] }
export const mk = (C) => (id, name, cat, lat, lng, f, t, c, osm, wiki, d, how, x = {}) => ({
  ...C, id, name, cat, lat, lng, ...(f != null && { f }), t, c, osm, wiki, d, how, ...x,
});
