import { MAJOR_PLACES } from './majorCities';
import type { Curves, Exposure, Place, PlaceKind, SlotWindow } from '@rahi/core';
import { HOURS, PROFILES } from './curves';
import { GUJARAT, MAHARASHTRA, MUMBAI, type PlaceMedia } from './gujarat';

interface PlaceSeed {
  id: string;
  name: string;
  kind: PlaceKind;
  lat: number;
  lng: number;
  appCapacity: number;
  typicalPlansPeak: number;
  /** How full it gets next to a famous place of its kind, 0..1; 1 when left out. */
  busyness?: number;
}

export const KIND_DEFAULTS: Record<
  PlaceKind,
  { curves: Curves; exposure: Exposure; open?: SlotWindow }
> = {
  beach: { curves: PROFILES.seaFace, exposure: 'outdoor' },
  mall: { curves: PROFILES.mall, exposure: 'indoor', open: HOURS.mall },
  park: { curves: PROFILES.park, exposure: 'outdoor', open: HOURS.park },
  market: { curves: PROFILES.market, exposure: 'outdoor', open: HOURS.market },
  temple: { curves: PROFILES.temple, exposure: 'indoor', open: HOURS.temple },
  stadium: { curves: PROFILES.stadium, exposure: 'outdoor' },
  station: { curves: PROFILES.station, exposure: 'transit' },
  monument: { curves: PROFILES.monument, exposure: 'outdoor' },
  museum: { curves: PROFILES.museum, exposure: 'indoor', open: HOURS.museum },
  palace: { curves: PROFILES.palace, exposure: 'indoor', open: HOURS.palace },
  fort: { curves: PROFILES.heritage, exposure: 'outdoor', open: HOURS.heritage },
  stepwell: { curves: PROFILES.heritage, exposure: 'outdoor', open: HOURS.heritage },
  heritage: { curves: PROFILES.heritage, exposure: 'outdoor', open: HOURS.heritage },
  lake: { curves: PROFILES.lake, exposure: 'outdoor', open: HOURS.lake },
  nature: { curves: PROFILES.nature, exposure: 'outdoor', open: HOURS.heritage },
  mosque: { curves: PROFILES.temple, exposure: 'indoor', open: HOURS.temple },
  campus: { curves: PROFILES.campus, exposure: 'outdoor' },
};

/**
 * An imported place as a destination. Its size and how full it gets follow how well known it is
 * (the number of Wikipedia languages that cover it), and hidden gems are quieter still: a forgotten
 * tomb does not fill up like a famous palace. These are starting points that reports correct.
 */
function importedSeed(p: PlaceMedia): PlaceSeed {
  const fame = Math.min(1, p.popularity / 40);
  return {
    id: p.id,
    name: p.name,
    kind: p.kind,
    lat: p.lat,
    lng: p.lng,
    appCapacity: p.kind === 'station' ? 600 : Math.round(180 + fame * 220),
    typicalPlansPeak: Math.round(10 + fame * 28),
    busyness: p.kind === 'station' ? 1 : p.hidden ? 0.5 + fame * 0.3 : 0.75 + fame * 0.25,
  };
}

const scaled = (curves: Curves, by: number): Curves => ({
  weekday: curves.weekday.map((x) => x * by),
  weekend: curves.weekend.map((x) => x * by),
});

/** Compact seed: id, name, kind, lat, lng, app capacity, typical plans at peak. */
type Row = [string, string, PlaceKind, number, number, number, number];
const rows = (list: readonly Row[]): PlaceSeed[] =>
  list.map(([id, name, kind, lat, lng, appCapacity, typicalPlansPeak]) => ({
    id,
    name,
    kind,
    lat,
    lng,
    appCapacity,
    typicalPlansPeak,
  }));

/** More destinations, added in the compact form. Coordinates are the main entrance or centre. */
const MORE: Record<string, readonly Row[]> = {
  ...MAJOR_PLACES,
  ajmer: [
    ['ajmer-sharif-dargah', 'Ajmer Sharif Dargah', 'heritage', 26.4561, 74.6282, 300, 20],
    ['ana-sagar-lake', 'Ana Sagar Lake', 'lake', 26.475, 74.624, 300, 20],
    ['brahma-temple-pushkar', 'Brahma Temple Pushkar', 'temple', 26.4875, 74.5548, 300, 20],
    ['pushkar-lake', 'Pushkar Lake', 'lake', 26.4877, 74.555, 300, 20],
  ],
  jaisalmer: [
    ['jaisalmer-fort', 'Jaisalmer Fort', 'fort', 26.9124, 70.9126, 300, 20],
    ['patwon-ki-haveli', 'Patwon Ki Haveli', 'heritage', 26.9167, 70.914, 300, 20],
    ['gadisar-lake', 'Gadisar Lake', 'lake', 26.908, 70.92, 300, 20],
    ['sam-sand-dunes', 'Sam Sand Dunes', 'nature', 26.835, 70.53, 300, 20],
  ],
  udaipur: [
    ['city-palace-udaipur', 'City Palace Udaipur', 'palace', 24.576, 73.6835, 300, 20],
    ['lake-pichola', 'Lake Pichola', 'lake', 24.572, 73.678, 300, 20],
    ['fateh-sagar-lake', 'Fateh Sagar Lake', 'lake', 24.601, 73.674, 300, 20],
    ['sajjangarh-monsoon-palace', 'Sajjangarh Monsoon Palace', 'palace', 24.593, 73.638, 300, 20],
  ],
  jodhpur: [
    ['mehrangarh-fort', 'Mehrangarh Fort', 'fort', 26.2978, 73.0186, 300, 20],
    ['jaswant-thada', 'Jaswant Thada', 'heritage', 26.304, 73.025, 300, 20],
    ['umaid-bhawan-palace', 'Umaid Bhawan Palace', 'palace', 26.281, 73.047, 300, 20],
    ['clock-tower-market', 'Clock Tower Market', 'market', 26.2945, 73.0247, 300, 20],
  ],
  jaipur: [
    ['hawa-mahal', 'Hawa Mahal', 'palace', 26.9239, 75.8267, 300, 20],
    ['amber-fort', 'Amber Fort', 'fort', 26.9855, 75.8513, 300, 20],
    ['city-palace-jaipur', 'City Palace Jaipur', 'palace', 26.9258, 75.8237, 300, 20],
    ['jantar-mantar-jaipur', 'Jantar Mantar Jaipur', 'heritage', 26.9247, 75.8245, 300, 20],
    ['nahargarh-fort', 'Nahargarh Fort', 'fort', 26.9373, 75.8155, 300, 20],
  ],
  ayodhya: [
    [
      'shri-ram-janmabhoomi-mandir',
      'Shri Ram Janmabhoomi Mandir',
      'temple',
      26.7956,
      82.1943,
      300,
      20,
    ],
    ['hanuman-garhi', 'Hanuman Garhi', 'temple', 26.7953, 82.2018, 300, 20],
    ['kanak-bhawan', 'Kanak Bhawan', 'temple', 26.798, 82.199, 300, 20],
    ['saryu-ghat', 'Saryu Ghat', 'heritage', 26.808, 82.205, 300, 20],
  ],
  prayagraj: [
    ['triveni-sangam', 'Triveni Sangam', 'heritage', 25.424, 81.886, 300, 20],
    ['anand-bhavan', 'Anand Bhavan', 'museum', 25.4596, 81.8598, 300, 20],
    ['khusro-bagh', 'Khusro Bagh', 'park', 25.4417, 81.822, 300, 20],
    ['allahabad-fort', 'Allahabad Fort', 'fort', 25.43, 81.876, 300, 20],
  ],
  varanasi: [
    ['kashi-vishwanath-temple', 'Kashi Vishwanath Temple', 'temple', 25.3109, 83.0107, 300, 20],
    ['dashashwamedh-ghat', 'Dashashwamedh Ghat', 'heritage', 25.307, 83.0104, 300, 20],
    ['assi-ghat', 'Assi Ghat', 'heritage', 25.2896, 83.0064, 300, 20],
    ['sarnath', 'Sarnath', 'heritage', 25.3808, 83.022, 300, 20],
    ['sankat-mochan-temple', 'Sankat Mochan Temple', 'temple', 25.2822, 82.9993, 300, 20],
  ],
  lucknow: [
    ['bara-imambara', 'Bara Imambara', 'monument', 26.8691, 80.9128, 300, 20],
    ['rumi-darwaza', 'Rumi Darwaza', 'monument', 26.8712, 80.9124, 300, 20],
    ['hazratganj', 'Hazratganj', 'market', 26.8505, 80.943, 300, 20],
    ['ambedkar-memorial-park', 'Ambedkar Memorial Park', 'park', 26.846, 80.976, 300, 20],
    ['british-residency', 'British Residency', 'heritage', 26.8606, 80.9267, 300, 20],
  ],
  agra: [
    ['taj-mahal', 'Taj Mahal', 'monument', 27.1751, 78.0421, 300, 20],
    ['agra-fort', 'Agra Fort', 'fort', 27.1795, 78.0211, 300, 20],
    ['itimad-ud-daulah', 'Itimad-ud-Daulah', 'monument', 27.1929, 78.031, 300, 20],
    ['mehtab-bagh', 'Mehtab Bagh', 'park', 27.18, 78.042, 300, 20],
    ['fatehpur-sikri', 'Fatehpur Sikri', 'heritage', 27.0945, 77.6679, 300, 20],
  ],
  // Coordinates are approximate.
  jaunpur: [
    ['shahi-qila-jaunpur', 'Shahi Qila', 'fort', 25.7498, 82.6885, 360, 25],
    ['shahi-pul-jaunpur', 'Shahi Bridge', 'heritage', 25.749, 82.6846, 250, 18],
    ['atala-masjid-jaunpur', 'Atala Masjid', 'mosque', 25.7528, 82.6906, 260, 15],
    ['sheetla-chaukiya-dham', 'Sheetla Chaukiya Dham', 'temple', 25.7653, 82.7182, 400, 35],
    ['jaunpur-junction', 'Jaunpur Junction', 'station', 25.7612, 82.6993, 600, 30],
  ],
  jhansi: [
    ['jhansi-fort', 'Jhansi Fort', 'fort', 25.458, 78.575, 360, 28],
    ['rani-mahal-jhansi', 'Rani Mahal', 'palace', 25.455, 78.576, 200, 12],
    ['government-museum-jhansi', 'Government Museum Jhansi', 'museum', 25.457, 78.572, 200, 8],
    ['mahalakshmi-temple-jhansi', 'Mahalakshmi Temple', 'temple', 25.467, 78.566, 260, 18],
    ['barua-sagar', 'Barua Sagar', 'lake', 25.375, 78.74, 200, 8],
    ['orchha-fort', 'Orchha Fort Complex', 'fort', 25.351, 78.642, 360, 22],
    ['ram-raja-temple-orchha', 'Ram Raja Temple, Orchha', 'temple', 25.35, 78.64, 340, 30],
    ['jhansi-station', 'Virangana Lakshmibai Jhansi Station', 'station', 25.444, 78.553, 600, 30],
  ],
  // Coordinates are approximate.
  sehore: [
    ['chintaman-ganesh-sehore', 'Chintaman Ganesh Temple', 'temple', 23.216, 77.065, 300, 26],
    ['chain-singh-chhatri', 'Kunwar Chain Singh Cenotaphs', 'heritage', 23.19, 77.07, 200, 8],
    ['all-saints-church-sehore', 'All Saints’ Church', 'heritage', 23.196, 77.09, 180, 8],
    ['kubereshwar-dham', 'Kubereshwar Dham', 'temple', 23.17, 77.03, 400, 30],
    ['sehore-station', 'Sehore Railway Station', 'station', 23.205, 77.083, 400, 18],
  ],
  noida: [
    ['okhla-bird-sanctuary', 'Okhla Bird Sanctuary', 'nature', 28.564, 77.303, 300, 20],
    ['dlf-mall-noida', 'DLF Mall of India', 'mall', 28.5677, 77.321, 300, 20],
    [
      'botanical-garden-noida',
      'Botanical Garden of Indian Republic',
      'park',
      28.564,
      77.334,
      300,
      20,
    ],
  ],
  'greater-noida': [
    ['pari-chowk', 'Pari Chowk', 'heritage', 28.465, 77.511, 300, 20],
    ['surajpur-wetland', 'Surajpur Wetland', 'nature', 28.525, 77.497, 300, 20],
    ['india-expo-mart', 'India Expo Mart', 'heritage', 28.462, 77.498, 300, 20],
  ],
  gurugram: [
    ['kingdom-of-dreams-leisure-valley', 'Leisure Valley Park', 'park', 28.47, 77.068, 300, 20],
    ['cyber-hub', 'DLF Cyber Hub', 'market', 28.495, 77.089, 300, 20],
    ['sheetla-mata-mandir', 'Sheetla Mata Mandir', 'temple', 28.475, 77.037, 300, 20],
    ['sultanpur-national-park', 'Sultanpur National Park', 'nature', 28.466, 76.891, 300, 20],
  ],
  faridabad: [
    ['surajkund', 'Surajkund', 'heritage', 28.483, 77.283, 300, 20],
    ['badkhal-lake', 'Badkhal Lake', 'lake', 28.415, 77.278, 300, 20],
    ['iskcon-faridabad', 'ISKCON Faridabad', 'temple', 28.405, 77.33, 300, 20],
  ],
  mathura: [
    ['krishna-janmabhoomi', 'Shri Krishna Janmabhoomi', 'temple', 27.505, 77.67, 300, 20],
    ['dwarkadhish-mathura', 'Dwarkadhish Temple', 'temple', 27.508, 77.684, 300, 20],
    ['vishram-ghat', 'Vishram Ghat', 'heritage', 27.504, 77.685, 300, 20],
    ['banke-bihari', 'Banke Bihari Temple, Vrindavan', 'temple', 27.581, 77.69, 300, 20],
    ['prem-mandir', 'Prem Mandir, Vrindavan', 'temple', 27.572, 77.672, 300, 20],
    ['iskcon-vrindavan', 'ISKCON Vrindavan', 'temple', 27.573, 77.677, 300, 20],
    ['govardhan-hill', 'Govardhan Hill', 'nature', 27.498, 77.464, 300, 20],
    ['mathura-junction', 'Mathura Junction', 'station', 27.479, 77.673, 300, 20],
  ],
  // Coordinates are approximate.
  bikaner: [
    ['junagarh-fort', 'Junagarh Fort', 'fort', 28.0219, 73.3183, 360, 30],
    ['lalgarh-palace', 'Lalgarh Palace', 'palace', 28.041, 73.3316, 280, 18],
    ['karni-mata-deshnok', 'Karni Mata Temple, Deshnok', 'temple', 27.7906, 73.3408, 340, 30],
    ['bhandasar-jain-temple', 'Bhandasar Jain Temple', 'temple', 28.0065, 73.3005, 200, 12],
    ['rampuria-havelis', 'Rampuria Havelis', 'heritage', 28.0135, 73.3075, 200, 12],
    [
      'camel-research-centre',
      'National Research Centre on Camel',
      'nature',
      27.9855,
      73.348,
      260,
      18,
    ],
    ['gajner-palace-lake', 'Gajner Palace and Lake', 'lake', 27.948, 73.05, 220, 10],
    ['devi-kund-sagar', 'Devi Kund Sagar', 'heritage', 28.024, 73.39, 180, 6],
    ['ganga-museum-bikaner', 'Ganga Government Museum', 'museum', 28.015, 73.33, 200, 10],
    ['kote-gate-market', 'Kote Gate Market', 'market', 28.0165, 73.3155, 260, 24],
    ['bikaner-junction', 'Bikaner Junction', 'station', 28.0175, 73.315, 600, 22],
  ],
  // Coordinates are approximate.
  ghaziabad: [
    ['dudheshwar-nath-mandir', 'Dudheshwar Nath Mandir', 'temple', 28.6775, 77.4265, 300, 26],
    ['iskcon-ghaziabad', 'ISKCON Ghaziabad', 'temple', 28.682, 77.442, 260, 18],
    [
      'city-forest-ghaziabad',
      'City Forest, Raj Nagar Extension',
      'nature',
      28.692,
      77.407,
      300,
      16,
    ],
    ['swarna-jayanti-park', 'Swarna Jayanti Park, Indirapuram', 'park', 28.6385, 77.3635, 300, 20],
    ['shipra-mall', 'Shipra Mall, Indirapuram', 'mall', 28.634, 77.37, 320, 22],
    ['turab-nagar-market', 'Turab Nagar Market', 'market', 28.6665, 77.433, 240, 22],
    ['ghaziabad-junction', 'Ghaziabad Junction', 'station', 28.6505, 77.4313, 600, 26],
  ],
  mumbai: [
    ['gateway-of-india', 'Gateway of India', 'monument', 18.922, 72.8347, 360, 34],
    ['girgaum-chowpatty', 'Girgaum Chowpatty', 'beach', 18.9548, 72.8136, 320, 30],
    ['worli-sea-face', 'Worli Sea Face', 'beach', 19.0095, 72.8155, 260, 22],
    ['carter-road', 'Carter Road, Bandra', 'beach', 19.07, 72.8215, 240, 24],
    ['versova-beach', 'Versova Beach', 'beach', 19.1351, 72.8128, 220, 16],
    ['aksa-beach', 'Aksa Beach, Malad', 'beach', 19.1763, 72.7955, 240, 18],
    ['haji-ali', 'Haji Ali Dargah', 'temple', 18.9827, 72.8089, 300, 26],
    ['mahalaxmi-temple', 'Mahalaxmi Temple', 'temple', 18.9772, 72.8066, 260, 24],
    ['babulnath', 'Babulnath Temple', 'temple', 18.959, 72.8095, 200, 16],
    ['mount-mary', 'Mount Mary Basilica, Bandra', 'temple', 19.0466, 72.8227, 220, 16],
    ['iskcon-juhu', 'ISKCON Temple, Juhu', 'temple', 19.1131, 72.8267, 260, 22],
    ['shivaji-park', 'Shivaji Park, Dadar', 'park', 19.0269, 72.8384, 320, 24],
    ['hanging-gardens', 'Hanging Gardens, Malabar Hill', 'park', 18.9563, 72.805, 220, 16],
    ['byculla-zoo', 'Byculla Zoo (Rani Baug)', 'park', 18.979, 72.8348, 300, 22],
    ['powai-lake', 'Powai Lake', 'park', 19.1265, 72.9055, 240, 18],
    ['csmvs-museum', 'CSMVS Museum, Fort', 'museum', 18.9269, 72.8327, 220, 14],
    ['nehru-science-centre', 'Nehru Science Centre, Worli', 'museum', 18.9905, 72.8186, 220, 14],
    ['infiniti-malad', 'Infiniti Mall, Malad', 'mall', 19.1845, 72.8341, 300, 26],
    ['inorbit-malad', 'Inorbit Mall, Malad', 'mall', 19.1728, 72.8358, 300, 24],
    ['oberoi-mall', 'Oberoi Mall, Goregaon', 'mall', 19.1738, 72.8606, 280, 22],
    ['phoenix-kurla', 'Phoenix Marketcity, Kurla', 'mall', 19.0866, 72.8889, 320, 28],
    ['jio-world-drive', 'Jio World Drive, BKC', 'mall', 19.0646, 72.8677, 260, 20],
    ['linking-road', 'Linking Road, Bandra', 'market', 19.0632, 72.8336, 260, 22],
    ['colaba-causeway', 'Colaba Causeway', 'market', 18.9155, 72.8257, 260, 22],
    ['lokhandwala-market', 'Lokhandwala Market, Andheri', 'market', 19.1414, 72.8275, 220, 16],
    ['bandra-station', 'Bandra Station', 'station', 19.0544, 72.8406, 600, 26],
    ['kurla-station', 'Kurla Station', 'station', 19.0656, 72.8793, 600, 26],
    ['thane-station', 'Thane Station', 'station', 19.186, 72.975, 600, 28],
    ['ghatkopar-station', 'Ghatkopar Station', 'station', 19.0864, 72.9081, 600, 26],
    ['borivali-station', 'Borivali Station', 'station', 19.229, 72.8573, 600, 26],
    ['churchgate-station', 'Churchgate Station', 'station', 18.9353, 72.827, 600, 26],
  ],
  pune: [
    ['shaniwar-wada', 'Shaniwar Wada', 'fort', 18.5195, 73.8553, 260, 20],
    ['aga-khan-palace', 'Aga Khan Palace', 'museum', 18.5524, 73.9015, 200, 12],
    ['saras-baug', 'Saras Baug', 'park', 18.5003, 73.8526, 240, 18],
    ['fc-road', 'FC Road', 'market', 18.5236, 73.8411, 240, 18],
    ['amanora-mall', 'Amanora Mall, Hadapsar', 'mall', 18.5185, 73.9347, 280, 20],
    ['pune-station', 'Pune Station', 'station', 18.5289, 73.8744, 500, 20],
  ],
  delhi: [
    ['humayuns-tomb', "Humayun's Tomb", 'monument', 28.5933, 77.2507, 300, 20],
    ['jama-masjid', 'Jama Masjid', 'heritage', 28.6507, 77.2334, 300, 20],
    ['gurudwara-bangla-sahib', 'Gurudwara Bangla Sahib', 'temple', 28.6264, 77.2091, 300, 20],
    ['jantar-mantar-delhi', 'Jantar Mantar Delhi', 'heritage', 28.627, 77.2166, 300, 20],
    ['national-museum', 'National Museum', 'museum', 28.6118, 77.2195, 300, 20],
    ['purana-qila', 'Purana Qila', 'fort', 28.6096, 77.2437, 300, 20],
    ['red-fort', 'Red Fort', 'monument', 28.6562, 77.241, 360, 30],
    ['qutub-minar', 'Qutub Minar', 'monument', 28.5245, 77.1855, 320, 26],
    ['lotus-temple', 'Lotus Temple', 'temple', 28.5535, 77.2588, 300, 22],
    ['akshardham', 'Akshardham', 'temple', 28.6127, 77.2773, 360, 28],
    ['lodhi-garden', 'Lodhi Garden', 'park', 28.5931, 77.2197, 260, 18],
    ['sarojini-nagar', 'Sarojini Nagar Market', 'market', 28.577, 77.199, 260, 22],
    ['hauz-khas-village', 'Hauz Khas Village', 'market', 28.5535, 77.194, 220, 18],
    ['ndls-station', 'New Delhi Station', 'station', 28.643, 77.2195, 600, 26],
  ],
  bengaluru: [
    ['bangalore-palace', 'Bangalore Palace', 'monument', 12.9987, 77.5921, 260, 18],
    ['vidhana-soudha', 'Vidhana Soudha', 'monument', 12.9794, 77.5907, 220, 14],
    ['iskcon-bangalore', 'ISKCON Temple, Rajajinagar', 'temple', 13.0098, 77.5511, 300, 24],
    ['orion-mall', 'Orion Mall, Rajajinagar', 'mall', 13.011, 77.555, 300, 24],
    ['brigade-road', 'Brigade Road & MG Road', 'market', 12.9719, 77.607, 260, 22],
    ['indiranagar-100ft', 'Indiranagar 100 Feet Road', 'market', 12.9719, 77.6412, 240, 18],
    ['majestic', 'Majestic (KSR Station)', 'station', 12.9767, 77.5713, 600, 26],
  ],
  hyderabad: [
    ['charminar', 'Charminar', 'monument', 17.3616, 78.4747, 360, 30],
    ['golconda-fort', 'Golconda Fort', 'monument', 17.3833, 78.4011, 300, 22],
    ['necklace-road', 'Hussain Sagar & Necklace Road', 'park', 17.4239, 78.4738, 300, 22],
    ['birla-mandir', 'Birla Mandir', 'temple', 17.4062, 78.4691, 260, 20],
    ['salar-jung-museum', 'Salar Jung Museum', 'museum', 17.3713, 78.4804, 240, 16],
    ['laad-bazaar', 'Laad Bazaar', 'market', 17.3612, 78.4728, 240, 18],
    ['inorbit-hyderabad', 'Inorbit Mall, Madhapur', 'mall', 17.4344, 78.3866, 300, 24],
  ],
  chennai: [
    ['marina-beach', 'Marina Beach', 'beach', 13.05, 80.2824, 400, 34],
    ['elliots-beach', "Elliot's Beach, Besant Nagar", 'beach', 13.0, 80.272, 260, 20],
    ['kapaleeshwarar', 'Kapaleeshwarar Temple', 'temple', 13.0339, 80.2696, 280, 22],
    ['t-nagar', 'T. Nagar (Ranganathan Street)', 'market', 13.0418, 80.2341, 300, 26],
    ['express-avenue', 'Express Avenue', 'mall', 13.0587, 80.2642, 300, 24],
    ['phoenix-chennai', 'Phoenix Marketcity, Velachery', 'mall', 12.9915, 80.217, 300, 22],
    ['fort-st-george', 'Fort St. George Museum', 'museum', 13.0797, 80.2875, 200, 12],
    ['chennai-central', 'Chennai Central', 'station', 13.0827, 80.2757, 600, 26],
  ],
};

/** Destinations by city. Sea faces use the "beach" kind: same rhythm, same exposure to rain. */
const SEEDS: Record<string, readonly PlaceSeed[]> = {
  mumbai: [
    {
      id: 'juhu-beach',
      name: 'Juhu Beach',
      kind: 'beach',
      lat: 19.0988,
      lng: 72.8267,
      appCapacity: 295,
      typicalPlansPeak: 40,
    },
    {
      id: 'marine-drive',
      name: 'Marine Drive',
      kind: 'beach',
      lat: 18.944,
      lng: 72.8231,
      appCapacity: 360,
      typicalPlansPeak: 36,
    },
    {
      id: 'bandstand',
      name: 'Bandstand, Bandra',
      kind: 'beach',
      lat: 19.0465,
      lng: 72.8197,
      appCapacity: 220,
      typicalPlansPeak: 24,
    },
    {
      id: 'phoenix-palladium',
      name: 'Phoenix Palladium, Lower Parel',
      kind: 'mall',
      lat: 18.9945,
      lng: 72.825,
      appCapacity: 300,
      typicalPlansPeak: 30,
    },
    {
      id: 'r-city-ghatkopar',
      name: 'R City Mall, Ghatkopar',
      kind: 'mall',
      lat: 19.0997,
      lng: 72.9164,
      appCapacity: 300,
      typicalPlansPeak: 28,
    },
    {
      id: 'siddhivinayak',
      name: 'Siddhivinayak Temple',
      kind: 'temple',
      lat: 19.0169,
      lng: 72.8302,
      appCapacity: 260,
      typicalPlansPeak: 26,
    },
    {
      id: 'crawford-market',
      name: 'Crawford Market',
      kind: 'market',
      lat: 18.9474,
      lng: 72.8344,
      appCapacity: 220,
      typicalPlansPeak: 18,
    },
    {
      id: 'sgnp',
      name: 'Sanjay Gandhi National Park',
      kind: 'park',
      lat: 19.2288,
      lng: 72.8656,
      appCapacity: 320,
      typicalPlansPeak: 22,
    },
    {
      id: 'wankhede',
      name: 'Wankhede Stadium',
      kind: 'stadium',
      lat: 18.9389,
      lng: 72.8258,
      appCapacity: 500,
      typicalPlansPeak: 20,
    },
    {
      id: 'dadar-station',
      name: 'Dadar Station',
      kind: 'station',
      lat: 19.0186,
      lng: 72.8424,
      appCapacity: 600,
      typicalPlansPeak: 30,
    },
    {
      id: 'andheri-station',
      name: 'Andheri Station',
      kind: 'station',
      lat: 19.1197,
      lng: 72.8464,
      appCapacity: 600,
      typicalPlansPeak: 30,
    },
    {
      id: 'csmt-station',
      name: 'CSMT Station',
      kind: 'station',
      lat: 18.9398,
      lng: 72.8355,
      appCapacity: 600,
      typicalPlansPeak: 28,
    },
  ],
  pune: [
    {
      id: 'dagdusheth',
      name: 'Dagdusheth Ganpati Temple',
      kind: 'temple',
      lat: 18.5164,
      lng: 73.8561,
      appCapacity: 240,
      typicalPlansPeak: 20,
    },
    {
      id: 'phoenix-pune',
      name: 'Phoenix Marketcity, Viman Nagar',
      kind: 'mall',
      lat: 18.5622,
      lng: 73.9167,
      appCapacity: 300,
      typicalPlansPeak: 24,
    },
    {
      id: 'laxmi-road',
      name: 'Laxmi Road',
      kind: 'market',
      lat: 18.5149,
      lng: 73.8525,
      appCapacity: 220,
      typicalPlansPeak: 16,
    },
  ],
  delhi: [
    {
      id: 'connaught-place',
      name: 'Connaught Place',
      kind: 'market',
      lat: 28.6315,
      lng: 77.2167,
      appCapacity: 320,
      typicalPlansPeak: 26,
    },
    {
      id: 'india-gate',
      name: 'India Gate lawns',
      kind: 'park',
      lat: 28.6129,
      lng: 77.2295,
      appCapacity: 360,
      typicalPlansPeak: 28,
    },
    {
      id: 'select-citywalk',
      name: 'Select Citywalk, Saket',
      kind: 'mall',
      lat: 28.5286,
      lng: 77.2193,
      appCapacity: 300,
      typicalPlansPeak: 24,
    },
    {
      id: 'chandni-chowk',
      name: 'Chandni Chowk',
      kind: 'market',
      lat: 28.6506,
      lng: 77.2303,
      appCapacity: 260,
      typicalPlansPeak: 20,
    },
  ],
  bengaluru: [
    {
      id: 'cubbon-park',
      name: 'Cubbon Park',
      kind: 'park',
      lat: 12.9763,
      lng: 77.5929,
      appCapacity: 300,
      typicalPlansPeak: 24,
    },
    {
      id: 'lalbagh',
      name: 'Lalbagh Botanical Garden',
      kind: 'park',
      lat: 12.9507,
      lng: 77.5848,
      appCapacity: 300,
      typicalPlansPeak: 22,
    },
    {
      id: 'phoenix-whitefield',
      name: 'Phoenix Marketcity, Whitefield',
      kind: 'mall',
      lat: 12.9975,
      lng: 77.6966,
      appCapacity: 300,
      typicalPlansPeak: 24,
    },
    {
      id: 'commercial-street',
      name: 'Commercial Street',
      kind: 'market',
      lat: 12.9822,
      lng: 77.6084,
      appCapacity: 220,
      typicalPlansPeak: 18,
    },
  ],
};

/** Ids of the hand-picked destinations above: they keep their own point, name and size. */
const known = new Set(
  [...Object.values(SEEDS).flat(), ...Object.values(MORE).flatMap((list) => rows(list))].map(
    (seed) => seed.id,
  ),
);

/** Imported places that belong to a city become destinations. */
const IMPORTED: Record<string, PlaceSeed[]> = {};
for (const p of [...GUJARAT, ...MUMBAI, ...MAHARASHTRA]) {
  if (p.cityId && !known.has(p.id)) (IMPORTED[p.cityId] ??= []).push(importedSeed(p));
}

const ALL_SEEDS: Record<string, readonly PlaceSeed[]> = Object.fromEntries(
  [...new Set([...Object.keys(SEEDS), ...Object.keys(MORE), ...Object.keys(IMPORTED)])].map(
    (cityId) => [
      cityId,
      [...(SEEDS[cityId] ?? []), ...rows(MORE[cityId] ?? []), ...(IMPORTED[cityId] ?? [])],
    ],
  ),
);

/** Gated sites whose kind (statues, gates, squares) is otherwise open all day, in half-hour slots. */
const OPEN: Record<string, SlotWindow> = { 'statue-of-unity': { from: 16, to: 36 } };

export const PLACES: readonly Place[] = Object.entries(ALL_SEEDS).flatMap(([cityId, seeds]) =>
  seeds.map(({ busyness = 1, ...seed }) => {
    const defaults = KIND_DEFAULTS[seed.kind];
    const open = OPEN[seed.id] ?? defaults.open;
    return {
      ...defaults,
      ...seed,
      ...(open ? { open } : {}),
      cityId,
      curves: scaled(defaults.curves, busyness),
    };
  }),
);
