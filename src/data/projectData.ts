export interface TeamMember {
  name: string;
  id: string;
}

export interface ProjectMeta {
  projectTitle: string;
  teamMembers: TeamMember[];
  advisor: string;
  semester: string;
  year: string;
  submissionDate: string;
}

export interface DesignParams {
  fc: number; // Concrete compressive strength f'c (MPa)
  fy: number; // Steel yield strength fy (MPa)
  soilBearing: number; // Allowable soil bearing capacity q_all (kPa)
  liveLoadRes: number; // Residential live load (kN/m2) per SBC 301
  liveLoadStair: number; // Corridor / Stair live load (kN/m2)
  superDeadLoad: number; // Superimposed dead load (tiles + mortar + partitions) (kN/m2)
  ss: number; // Mapped short-period spectral acceleration Ss (g) for Tabuk
  s1: number; // Mapped 1-sec spectral acceleration S1 (g) for Tabuk
  siteClass: 'C' | 'D';
  systemChoice: 'ribbed' | 'flat' | 'solid'; // Proposed: ribbed (hollow-block one-way/two-way) vs flat slab vs solid beam-slab
}

export const DEFAULT_META: ProjectMeta = {
  projectTitle:
    'Structural Analysis, Seismic Design, and Cost Evaluation of a Multi-Unit Reinforced Concrete Residential Building in Al-Maseef 1, Tabuk (Plot 1020)',
  teamMembers: [
    { name: 'Student Name 1', id: '20220001' },
    { name: 'Student Name 2', id: '20220002' },
    { name: 'Student Name 3', id: '20220003' },
  ],
  advisor: 'Dr. / Prof. Civil Engineering Advisor',
  semester: 'Spring',
  year: '2026',
  submissionDate: 'May 2026',
};

export const DEFAULT_DESIGN_PARAMS: DesignParams = {
  fc: 28,
  fy: 420,
  soilBearing: 200,
  liveLoadRes: 2.0,
  liveLoadStair: 4.8,
  superDeadLoad: 3.2,
  ss: 0.30,
  s1: 0.10,
  siteClass: 'D',
  systemChoice: 'ribbed',
};

export const ARCHITECTURAL_DATA = {
  office: 'Al-Otaibi Engineering Consultancy (License No. 3303)',
  director: 'Eng. Khaled Turki Al-Otaibi',
  architect: 'Arch. Hamed Qasim (SCE #91970)',
  structuralEngineer: 'Eng. Mahmoud Al-Bawab (SCE #256664)',
  owner: 'Mohammed Odeh Jwaied Al-Balawi',
  location: 'Al-Maseef 1 District, Tabuk, Kingdom of Saudi Arabia',
  plotNumber: '1020',
  hijriYear: '1445 AH',
  plotDimensions: { lengthN_S: 25.0, widthE_W: 32.0, area: 800.0 },
  totalBuiltUpArea: 1168.25,
  far: 1.46,
  unitsCount: 4,
  perimeterFenceLength: 114.0,
  cantileverLength: 21.0,
  coordinates: [
    { id: '9177381', north: '28.440407° N', east: '36.534559° E' },
    { id: '9177382', north: '28.440188° N', east: '36.534499° E' },
    { id: '9177384', north: '28.440475° N', east: '36.534242° E' },
    { id: '9177385', north: '28.440256° N', east: '36.534182° E' },
  ],
  setbacks: [
    { direction: 'North', boundary: 'Plot No. 1019', setback: '2.00 m' },
    { direction: 'East', boundary: 'Pedestrian Walkway (6.00 m)', setback: '2.00 m' },
    { direction: 'South', boundary: 'Plot No. 1021', setback: '2.00 / 2.50 / 4.00 m' },
    { direction: 'West', boundary: 'Main Street (20.00 m)', setback: '7.80 m' },
  ],
  areaSchedule: [
    { floor: 'Ground Floor', area: 436.61, ratio: '54.58% of Plot', level: '+0.60 m', use: 'Residential (Units 1 & 2)' },
    { floor: 'Ground Annex (Mashab)', area: 27.70, ratio: '3.46% of Plot', level: '+0.15 m', use: 'External Guest Lounge' },
    { floor: 'First Floor', area: 471.86, ratio: '58.98% of Plot', level: '+4.20 m', use: 'Residential (Units 3 & 4)' },
    { floor: 'Upper Annex (Penthouse)', area: 232.08, ratio: '49.17% of First Floor', level: '+7.80 m', use: 'Residential + Roof Terrace' },
    { floor: 'Stairwell Core', area: 40.00, ratio: 'Included in Deck', level: '+9.80 m', use: 'Vertical Circulation & Elevator' },
  ],
  elevations: [
    { levelName: 'Established Grade Level (EGL)', elevation: '+0.00 m', heightDiff: '—' },
    { levelName: 'Ground Floor Finish Level (GFL)', elevation: '+0.60 m', heightDiff: '0.60 m (4 risers)' },
    { levelName: 'First Floor Finish Level (FFL)', elevation: '+4.20 m', heightDiff: '3.60 m' },
    { levelName: 'Roof / Upper Annex Floor Level (RFL)', elevation: '+7.80 m', heightDiff: '3.60 m' },
    { levelName: 'Stairwell & Upper Annex Deck Level', elevation: '+9.80 m', heightDiff: '2.00 m' },
    { levelName: 'Top of Parapet Wall', elevation: '+11.00 m', heightDiff: '1.20 m parapet' },
  ],
  doors: [
    { code: 'D-1', dims: '0.80 × 2.20 m', qty: 15, location: 'Bathrooms / Service', spec: 'Hollow metal frame, 40 mm fiber/oak wood' },
    { code: 'D-2', dims: '0.90 × 2.20 m', qty: 40, location: 'Bedrooms & Interior Rooms', spec: '40 mm solid panel oak wood, single leaf' },
    { code: 'D-3', dims: '1.60 × 2.20 m', qty: 1, location: 'Ground Main Entrance', spec: 'Double-leaf steel solid panel with grooves' },
    { code: 'D-4', dims: '1.60 × 2.50 m', qty: 2, location: 'Ground + Penthouse Entry', spec: 'Double-leaf wooden & steel swing door' },
    { code: 'D-5', dims: '1.10 × 2.20 m', qty: 3, location: 'Perimeter Fence (Soor)', spec: 'Heavy-duty exterior steel single leaf' },
    { code: 'D-6', dims: '0.90 × 2.20 m', qty: 4, location: 'Perimeter Fence (Soor)', spec: 'Exterior steel service gate' },
  ],
  windows: [
    { code: 'W-1', dims: '0.60 × 0.80 m', sill: '1.40 m', qty: 15, location: 'GF + FF + Penthouse (Bathrooms)' },
    { code: 'W-2', dims: '1.40 × 1.50 m', sill: '1.00 m', qty: 40, location: 'GF + FF (Bedrooms & Living)' },
    { code: 'W-3', dims: '1.60 × 1.70 m', sill: '1.00 m', qty: 2, location: 'GF + FF (Majlis)' },
    { code: 'W-4', dims: '3.00 × 2.20 m', sill: '1.00 m', qty: 4, location: 'GF + FF + Staircase Curtain' },
    { code: 'W-5', dims: '1.40 × 0.60 m', sill: '2.00 m', qty: 7, location: 'Penthouse High Clerestory' },
    { code: 'W-6', dims: '0.60 × 0.60 m', sill: '2.00 m', qty: 2, location: 'Penthouse Service' },
  ],
  facadeColors: [
    { code: 'RAL 9002', name: 'Grey White Stone Cladding', role: 'Primary exterior wall finish' },
    { code: 'RAL 8008', name: 'Olive Brown Architectural Accent', role: 'Upper louvers, parapets & window trim' },
    { code: 'RAL 1024', name: 'Ochre Beige Natural Marble', role: 'Vertical stone ribs & gate framing' },
  ],
};
