// Corrections from the 2026-12-08 audit against OpenStreetMap / Wikipedia positions.
// p: where to stand – 'o' = the spot's OSM match, 'w' = its Wikipedia coordinate, [lat, lng] = explicit
// off: [metres, bearing] – step away from p (to stand in front of the subject, not on it)
// t: what the camera looks at – 'o' / 'w' / a Nominatim query / [lat, lng]; facing is computed from it
// f: explicit facing when there is no single subject (a view)
export const FIX = {
  // New York
  'ny-dumbo-washington': { t: 'Manhattan Bridge, New York' },
  'ny-top-of-the-rock': { t: 'Empire State Building, New York' },
  // Barcelona
  'bcn-sagrada-pond': { p: [41.40475, 2.17585], t: 'Basílica de la Sagrada Família, Barcelona' },
  'bcn-casa-batllo': { t: 'o' },
  'bcn-pont-del-bisbe': { t: 'o' },
  'bcn-arc-de-triomf': { t: 'w' },
  'bcn-boqueria': { t: 'o' },
  'bcn-cathedral': { t: 'w' },
  'bcn-el-nacional': { p: 'o' },
  // Gandia
  'gan-tinglados': { p: 'o' },
  'gan-palau-ducal': { p: 'o' },
  'gan-collegiata': { p: 'o' },
  'gan-germanies': { p: 'o' },
  'gan-cotalba': { p: 'o' },
  // Paris
  'par-trocadero': { t: 'Tour Eiffel, Paris' },
  'par-rue-universite': { t: 'Tour Eiffel, Paris' },
  'par-bir-hakeim': { t: 'Tour Eiffel, Paris' },
  'par-camoens': { p: 'o', t: 'Tour Eiffel, Paris' },
  'par-alexandre-iii': { t: 'Tour Eiffel, Paris' },
  'par-louvre': { t: 'o' },
  'par-maison-rose': { p: 'o' },
  'par-notre-dame-quai': { t: 'Cathédrale Notre-Dame de Paris' },
  'par-montparnasse': { t: 'Tour Eiffel, Paris' },
  // London
  'lon-tower-bridge': { t: 'Tower Bridge, London' },
  'lon-millennium-bridge': { t: "St Paul's Cathedral, London" },
  'lon-one-new-change': { t: "St Paul's Cathedral, London" },
  'lon-westminster-arch': { t: 'Elizabeth Tower, London' },
  'lon-phone-box': { t: 'Elizabeth Tower, London' },
  'lon-st-lukes-mews': { p: 'o' },
  'lon-peggy-porschen': { p: 'o' },
  // Rome
  'rom-colosseum-terrace': { p: 'o', t: 'w' },
  'rom-trevi': { t: 'o' },
  'rom-st-peters': { t: 'Basilica di San Pietro, Città del Vaticano' },
  'rom-pincio': { t: 'Basilica di San Pietro, Città del Vaticano' },
  'rom-orange-garden': { t: 'Basilica di San Pietro, Città del Vaticano' },
  'rom-trastevere': { p: 'o' },
  // Lisbon
  'lis-bica': { p: [38.7098, -9.1466], f: 190 },
  'lis-pink-street': { p: 'o' },
  'lis-arco-rua-augusta': { p: 'o', off: [75, 350], t: 'o' },
  'lis-tram-28-se': { t: 'o' },
  'lis-torre-belem': { p: 'o', off: [90, 50], t: 'o' },
  'lis-jeronimos': { p: 'o', off: [85, 180] },
  'lis-lx-factory': { p: 'o' },
  // Amsterdam
  'ams-brouwersgracht': { p: 'o' },
  'ams-reguliersgracht': { p: [52.36495, 4.89745], f: 180 },
  'ams-groenburgwal': { p: 'o', t: 'Zuiderkerk, Amsterdam' },
  'ams-rijksmuseum': { t: 'w' },
  'ams-winkel-43': { p: 'o' },
  // Santorini
  'san-oia-castle': { p: 'o' },
  'san-atlantis-books': { p: 'o' },
  'san-santo-wines': { p: 'o' },
  // Budapest
  'bud-batthyany': { t: 'Országház, Budapest' },
  'bud-lanchid': { t: 'Széchenyi lánchíd, Budapest' },
  'bud-filozofusok': { p: 'o' },
  'bud-vasarcsarnok': { p: 'o' },
  'bud-parisi-udvar': { p: 'o' },
  'bud-bazilika': { t: 'w' },
  'bud-margit-hid': { t: 'Országház, Budapest' },
  // Istanbul
  'ist-hagia-sophia': { t: 'w' },
  'ist-blue-mosque': { t: 'o' },
  'ist-seven-hills': { p: 'o' },
  'ist-galata-street': { t: 'Galata Kulesi, İstanbul' },
  'ist-balat-kiremit': { p: 'o' },
  'ist-balat-merdivenli': { p: 'o' },
  'ist-ortakoy': { p: 'o', off: [60, 215], t: 'o' },
  'ist-maidens-tower': { t: 'w' },
  // Dubai
  'dxb-burj-park': { t: 'Burj Khalifa, Dubai' },
  'dxb-souk-al-bahar-bridge': { t: 'Burj Khalifa, Dubai' },
  'dxb-museum-future': { t: 'o' },
  'dxb-sunset-beach': { p: 'o', t: 'Burj Al Arab, Dubai' },
  'dxb-madinat': { t: 'Burj Al Arab, Dubai' },
  'dxb-view-palm': { p: 'o' },
  'dxb-jbr-ain': { t: 'w' },
  'dxb-gold-souk': { p: 'w' },
  // Bali
  'bali-lempuyang': { t: [-8.3433, 115.5071] },
  'bali-tegenungan': { p: 'o' },
  'bali-tukad-cepung': { p: 'o' },
  'bali-handara': { p: 'o' },
  'bali-ulun-danu': { p: 'w' },
  'bali-sekumpul': { p: 'o' },
  'bali-tanah-lot': { p: 'o', off: [130, 50], t: 'o' },
  'bali-la-plancha': { p: 'o' },
  // Tokyo
  'tyo-zojoji': { t: 'Tokyo Tower' },
  'tyo-jukken-bridge': { t: 'Tokyo Skytree' },
  'tyo-kitte': { t: [35.6812, 139.7671] },
  'tyo-chureito': { t: [35.3606, 138.7274] },
  // Bangkok
  'bkk-wat-arun-view': { t: 'Wat Arun, Bangkok' },
  // Seoul
  'sel-seokchon-lake': { t: 'Lotte World Tower, Seoul' },
  // Singapore
  'sin-haji-lane': { p: 'o' },
  'sin-little-india': { p: 'o' },
  'sin-sultan-mosque': { t: 'w' },
  // Los Angeles
  'la-lake-hollywood-park': { t: 'Hollywood Sign, Los Angeles' },
  // Miami
  'mia-ocean-drive': { p: 'o', off: [30, 100], t: 'o' },
  'mia-design-district': { p: 'o' },
  'mia-sugar': { p: 'o' },
  // Tulum & Cancún
  'tul-playa-paraiso': { p: 'o' },
  'tul-ven-a-la-luz': { p: 'o' },
  'tul-coba': { p: 'o' },
  'tul-akumal': { p: 'o' },
  'tul-playa-del-carmen': { p: 'o', off: [30, 280], t: 'o' },
  'tul-cancun-sign': { p: 'o' },
  'tul-isla-mujeres-punta-sur': { p: 'o' },
  'tul-valladolid': { p: 'o' },
  // Marrakech
  'rak-ysl-museum': { p: 'o' },
  'rak-koutoubia': { t: 'w' },
  'rak-dar-el-bacha': { p: 'w' },
  'rak-maison-photo': { p: 'o' },
  'rak-mamounia': { p: 'o' },
};
