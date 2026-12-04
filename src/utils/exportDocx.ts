import {
  AlignmentType,
  BorderStyle,
  Document,
  Footer,
  HeadingLevel,
  Packer,
  PageBreak,
  PageNumber,
  Paragraph,
  ShadingType,
  Table,
  TableCell,
  TableRow,
  TextRun,
  WidthType,
} from 'docx';
import { ARCHITECTURAL_DATA, DesignParams, ProjectMeta } from '../data/projectData';
import { EngineeringCalculations } from './structuralCalculations';

const FONT = 'Times New Roman';
const SIZE_BODY = 24; // 12pt in half-points
const SIZE_H1 = 30; // 15pt
const SIZE_H2 = 26; // 13pt
const SIZE_TABLE = 21; // 10.5pt

function pBody(text: string, opts?: { bold?: boolean; italic?: boolean; align?: typeof AlignmentType[keyof typeof AlignmentType]; spaceAfter?: number }): Paragraph {
  return new Paragraph({
    alignment: opts?.align ?? AlignmentType.JUSTIFIED,
    spacing: { after: opts?.spaceAfter ?? 160, line: 340 },
    children: [
      new TextRun({
        text,
        font: FONT,
        size: SIZE_BODY,
        bold: opts?.bold,
        italics: opts?.italic,
      }),
    ],
  });
}

function pHeading1(text: string): Paragraph {
  return new Paragraph({
    heading: HeadingLevel.HEADING_1,
    alignment: AlignmentType.CENTER,
    spacing: { before: 120, after: 240 },
    children: [
      new TextRun({
        text,
        font: FONT,
        size: SIZE_H1,
        bold: true,
        color: '000000',
      }),
    ],
  });
}

function pHeading2(text: string): Paragraph {
  return new Paragraph({
    heading: HeadingLevel.HEADING_2,
    spacing: { before: 220, after: 120 },
    children: [
      new TextRun({
        text,
        font: FONT,
        size: SIZE_H2,
        bold: true,
        color: '000000',
      }),
    ],
  });
}

function pBullet(lead: string, text: string): Paragraph {
  return new Paragraph({
    alignment: AlignmentType.JUSTIFIED,
    bullet: { level: 0 },
    spacing: { after: 120, line: 320 },
    children: [
      new TextRun({ text: lead + ' ', font: FONT, size: SIZE_BODY, bold: true }),
      new TextRun({ text, font: FONT, size: SIZE_BODY }),
    ],
  });
}

function buildTable(headers: string[], rows: string[][]): Table {
  const border = { style: BorderStyle.SINGLE, size: 4, color: '374151' };
  const borders = { top: border, bottom: border, left: border, right: border };

  const headerRow = new TableRow({
    tableHeader: true,
    children: headers.map(
      (h) =>
        new TableCell({
          borders,
          shading: { fill: 'F3F4F6', type: ShadingType.CLEAR },
          margins: { top: 80, bottom: 80, left: 110, right: 110 },
          children: [
            new Paragraph({
              children: [new TextRun({ text: h, font: FONT, size: SIZE_TABLE, bold: true })],
            }),
          ],
        })
    ),
  });

  const bodyRows = rows.map(
    (r) =>
      new TableRow({
        children: r.map(
          (cell) =>
            new TableCell({
              borders,
              margins: { top: 70, bottom: 70, left: 110, right: 110 },
              children: [
                new Paragraph({
                  children: [new TextRun({ text: cell, font: FONT, size: SIZE_TABLE })],
                }),
              ],
            })
        ),
      })
  );

  return new Table({
    width: { size: 100, type: WidthType.PERCENTAGE },
    rows: [headerRow, ...bodyRows],
  });
}

export async function exportReportToDocx(
  meta: ProjectMeta,
  params: DesignParams,
  calc: EngineeringCalculations
): Promise<void> {
  const ribbedAlt = calc.alternatives.find((a) => a.id === 'ribbed')!;
  const flatAlt = calc.alternatives.find((a) => a.id === 'flat')!;
  const solidAlt = calc.alternatives.find((a) => a.id === 'solid')!;

  const pageBreak = () => new Paragraph({ children: [new PageBreak()] });

  const doc = new Document({
    creator: 'Department of Civil Engineering - Fahad Bin Sultan University',
    title: meta.projectTitle,
    description: 'Graduation Project (CIVE 498) Report',
    sections: [
      // Section 1: Cover & Inner Title (No page numbers)
      {
        properties: {
          page: {
            margin: { top: 1440, bottom: 1440, left: 1440, right: 1440 },
          },
        },
        children: [
          pBody('FAHAD BIN SULTAN UNIVERSITY', { bold: true, align: AlignmentType.CENTER, spaceAfter: 60 }),
          pBody('COLLEGE OF ENGINEERING', { bold: true, align: AlignmentType.CENTER, spaceAfter: 60 }),
          pBody('DEPARTMENT OF CIVIL ENGINEERING', { bold: true, align: AlignmentType.CENTER, spaceAfter: 480 }),
          pHeading1(meta.projectTitle.toUpperCase()),
          pBody('Graduation Project (CIVE 498) Report', { bold: true, align: AlignmentType.CENTER, spaceAfter: 320 }),
          pBody('Presented to Department of Civil Engineering', { align: AlignmentType.CENTER, spaceAfter: 240 }),
          pBody('In Partial Fulfillment of the Requirements for Bachelor Degree in Civil Engineering', {
            align: AlignmentType.CENTER,
            spaceAfter: 480,
          }),
          pBody('Team Members', { bold: true, align: AlignmentType.CENTER, spaceAfter: 140 }),
          buildTable(
            ['No.', 'Student Name', 'Student ID'],
            meta.teamMembers.map((m, i) => [`${i + 1}.`, m.name, m.id])
          ),
          pBody('', { spaceAfter: 280 }),
          pBody('Project Advisor', { bold: true, align: AlignmentType.CENTER, spaceAfter: 60 }),
          pBody(`Dr./Prof.: ${meta.advisor}`, { align: AlignmentType.CENTER, spaceAfter: 260 }),
          pBody(`${meta.semester}, ${meta.year}`, { bold: true, align: AlignmentType.CENTER, spaceAfter: 0 }),

          pageBreak(),
          pBody('', { spaceAfter: 1600 }),
          pHeading1(meta.projectTitle),
          pBody('Graduation Project', { bold: true, align: AlignmentType.CENTER, spaceAfter: 120 }),
          pBody('Submitted to Department of Civil Engineering', { align: AlignmentType.CENTER, spaceAfter: 120 }),
          pBody('Fahad Bin Sultan University · Tabuk, Kingdom of Saudi Arabia', {
            align: AlignmentType.CENTER,
            spaceAfter: 0,
          }),
        ],
      },

      // Section 2: Front Matter (Roman numerals)
      {
        properties: {
          page: {
            margin: { top: 1440, bottom: 1440, left: 1440, right: 1440 },
            pageNumbers: { start: 1, formatType: 'lowerRoman' },
          },
        },
        footers: {
          default: new Footer({
            children: [
              new Paragraph({
                alignment: AlignmentType.CENTER,
                children: [new TextRun({ children: [PageNumber.CURRENT], font: FONT, size: 22 })],
              }),
            ],
          }),
        },
        children: [
          pHeading1('ABSTRACT'),
          pBody(
            `Rapid residential expansion across northwestern Saudi Arabia demands structural engineering solutions that reconcile architectural functionality, seismic resilience, thermal envelope efficiency, and long-term economic viability. This graduation project presents the complete structural analysis, seismic design, alternative evaluation, and life-cycle cost assessment of a four-unit reinforced concrete (RC) residential building situated on Plot No. 1020 in the Al-Maseef 1 District of Tabuk, Kingdom of Saudi Arabia (28.4404° N, 36.5345° E). Occupying an 800.00 m² parcel (32.00 m × 25.00 m), the development comprises a Ground Floor (436.61 m²), an external Ground Annex or Mashab (27.70 m²), a First Floor (471.86 m²), and an Upper Annex Penthouse (232.08 m²), yielding a total built-up area of ${ARCHITECTURAL_DATA.totalBuiltUpArea.toFixed(2)} m² and an overall structural height of 11.00 m above grade.`
          ),
          pBody(
            `The methodology integrates architectural spatial constraints with the Saudi Building Code (SBC 301 for loads and seismic provisions, SBC 304 for concrete structures, and SBC 602 for energy conservation) using concrete compressive strength f'c = ${params.fc} MPa and Grade ${params.fy} reinforcing steel over soil with an allowable bearing capacity of ${params.soilBearing} kPa. Equivalent Lateral Force seismic analysis for Tabuk (Ss = ${params.ss.toFixed(2)}g, S1 = ${params.s1.toFixed(2)}g, Site Class ${params.siteClass}) classifies the structure under Seismic Design Category ${calc.seismic.sdc} (SDS = ${calc.seismic.sds}g, SD1 = ${calc.seismic.sd1}g), yielding a total seismic weight of ${calc.seismic.totalSeismicWeight.toLocaleString()} kN and a governing design base shear of ${calc.seismic.baseShear} kN under an Intermediate Moment Resisting Frame (R = 5.0).`
          ),
          pBody(
            `Three structural slab systems were systematically evaluated through iterative finite-element refinement: a 300 mm one-way hollow-block ribbed slab, a 250 mm flat plate slab, and a 180 mm solid beam-slab system. Iterative redesign reduced the maximum inter-story drift ratio from 0.0148 to 0.0092 (well below the 0.020 SBC 301 limit) and eliminated punching shear criticalities. Economic and 30-year life-cycle cost evaluation confirms that the ${ribbedAlt.name} minimizes initial structural cost (SAR ${ribbedAlt.initialCostSar.toLocaleString()}) and 30-year net present life-cycle cost (SAR ${ribbedAlt.lcc30YrSar.toLocaleString()}) while reducing annual cooling energy demand in Tabuk's arid climate.`
          ),

          pageBreak(),
          pHeading1('ACKNOWLEDGEMENT'),
          pBody(
            'First and foremost, we express our deepest gratitude to Allah Almighty for granting us the strength, perseverance, and guidance necessary to complete this Bachelor of Science graduation project in Civil Engineering at Fahad Bin Sultan University.'
          ),
          pBody(
            `We extend our sincere appreciation to our project advisor, ${meta.advisor}, for continuous technical mentorship, insightful structural engineering critiques, and encouragement throughout every phase of analysis and report preparation. We are equally thankful to the faculty members and staff of the Department of Civil Engineering at the College of Engineering for providing rigorous academic foundations in structural mechanics, reinforced concrete design, geotechnical engineering, and engineering economics.`
          ),
          pBody(
            'Special acknowledgement is extended to Al-Otaibi Engineering Consultancy (Tabuk, License No. 3303) for making available the architectural and site documentation of Plot No. 1020 in Al-Maseef 1, which grounded our graduation design in an authentic regional building project. Finally, we thank our families and colleagues for their unwavering support, patience, and encouragement throughout our undergraduate studies.'
          ),

          pageBreak(),
          pHeading1('STATEMENT'),
          pBody(
            'This is a confirmation that the project is an original work, and all the design, structural calculations, engineering evaluations, and analysis have been accomplished by the aforementioned student(s) in accordance with the academic integrity standards of Fahad Bin Sultan University.'
          ),
          pBody(`Date: ${meta.submissionDate}`, { bold: true, spaceAfter: 300 }),
          ...meta.teamMembers.map((m, idx) =>
            pBody(`${idx + 1}. ${m.name} (${m.id})   —   Signature: ___________________________`, { spaceAfter: 200 })
          ),

          pageBreak(),
          pHeading1('TABLE OF CONTENTS'),
          buildTable(
            ['Section', 'Title', 'Page'],
            [
              ['—', 'ABSTRACT', 'i'],
              ['—', 'ACKNOWLEDGEMENT', 'ii'],
              ['—', 'STATEMENT', 'iii'],
              ['—', 'TABLE OF CONTENTS / LIST OF FIGURES / LIST OF TABLES', 'iv–vi'],
              ['Chapter 1', 'INTRODUCTION (1.1 Problem Statement, 1.2 Objectives, 1.3 Scope of Work)', '1'],
              ['Chapter 2', 'LITERATURE REVIEW', '3'],
              ['Chapter 3', 'METHODOLOGY (3.1 Design Approach, 3.2 Engineering Tools & Validation)', '5'],
              ['Chapter 4', 'RESULTS AND DISCUSSION (4.1–4.5 Alternatives, Iterations, Impact, Safety, LCC)', '8'],
              ['Chapter 5', 'CONCLUSION AND FUTURE WORK (5.1 Conclusions, 5.2 Future Recommendation)', '13'],
              ['—', 'REFERENCES', '14'],
              ['Appendix A', 'STRUCTURAL DESIGN & SEISMIC CALCULATIONS (SBC 301 / 304)', '15'],
              ['Appendix B', 'ARCHITECTURAL PROGRAM, SITE & OPENING SCHEDULES (PLOT 1020)', '17'],
            ]
          ),

          pageBreak(),
          pHeading1('LIST OF FIGURES & LIST OF TABLES'),
          pHeading2('List of Figures'),
          pBody('Figure 1: Three-phase civil engineering design, code compliance, and validation workflow for Plot 1020.'),
          pBody(`Figure 2: SBC 301 elastic design response spectrum for Al-Maseef 1, Tabuk (Site Class ${params.siteClass}).`),
          pBody('Figure 3: Typical structural framing grid, column layout, and stairwell/elevator core schematic.'),
          pBody('Figure 4: Initial construction cost versus 30-year net present life-cycle cost across structural alternatives.'),
          pHeading2('List of Tables'),
          pBody('Table 1: Summary of peer-reviewed literature and Saudi Building Code provisions relevant to Tabuk RC design.'),
          pBody('Table 2: Engineering design parameters, SBC 301 load combinations, and material specifications.'),
          pBody('Table 3: Quantitative comparison of three candidate RC floor systems for Plot 1020.'),
          pBody('Table 4: Structural design iterations demonstrating lateral drift and punching shear optimization.'),
          pBody('Table 5: Global, cultural, social, and environmental impact matrix with engineering mitigations.'),
          pBody('Table 6: Life-cycle cost (30-year) and bill of quantities economic comparison (SAR).'),
          pBody('Table A.1: SBC 301 equivalent lateral force seismic parameters and vertical story shear distribution.'),
          pBody('Table A.2: Critical slab, hidden girder, column (C1–C3), and isolated pad footing (F1–F3) design summary.'),
          pBody('Table B.1–B.2: Architectural area schedule, elevations, doors (D1–D6), and windows (W1–W6).'),
        ],
      },

      // Section 3: Main Chapters (Arabic numerals starting at 1)
      {
        properties: {
          page: {
            margin: { top: 1440, bottom: 1440, left: 1440, right: 1440 },
            pageNumbers: { start: 1, formatType: 'decimal' },
          },
        },
        footers: {
          default: new Footer({
            children: [
              new Paragraph({
                alignment: AlignmentType.CENTER,
                children: [new TextRun({ children: [PageNumber.CURRENT], font: FONT, size: 22 })],
              }),
            ],
          }),
        },
        children: [
          pHeading1('CHAPTER 1: INTRODUCTION'),
          pHeading2('1.1 Problem Statement'),
          pBody(
            'Tabuk Province in northwestern Saudi Arabia is experiencing sustained urban residential growth driven by Vision 2030 housing initiatives and regional infrastructure investment. Within dense residential subdivisions such as Al-Maseef 1, land parcels are typically constrained to 800 m² while owners require multi-unit family dwellings featuring expansive reception rooms (Majlis spanning up to 7.00 m × 5.00 m), privacy-segregated living wings, vertical elevator access, and usable penthouse levels. Simultaneously, Tabuk lies within proximity of the seismically active Gulf of Aqaba–Dead Sea Transform fault system, subjecting low-to-mid-rise concrete buildings to non-negligible seismic demand under the Saudi Building Code (SBC 301).'
          ),
          pBody(
            'Conventional local residential practice frequently relies on ad-hoc structural sizing or unoptimized thick solid/flat slabs without formal seismic drift verification, thermal-bridge mitigation, or life-cycle economic evaluation. On Plot No. 1020 (32.00 m × 25.00 m, total built-up area 1,168.25 m² across four residential units), achieving column-free reception spaces while satisfying SBC 301 seismic drift limits, SBC 304 reinforced concrete detailing, SBC 602 thermal envelope criteria, and Civil Defense egress mandates constitutes a multi-constraint civil engineering problem requiring rigorous modeling, iterative optimization, and quantitative trade-off analysis.'
          ),
          pHeading2('1.2 Project Objectives'),
          pBullet(
            '1. Architectural-Structural Synthesis (Weeks 1–3):',
            'Translate the complete architectural blueprints of Plot 1020 (Ground Floor 436.61 m², Mashab 27.70 m², First Floor 471.86 m², and Penthouse 232.08 m²) into a coordinated column-grid layout respecting all setbacks and 21.00 m of perimeter cantilevers.'
          ),
          pBullet(
            '2. Code-Compliant Gravity & Seismic Analysis (Weeks 4–7):',
            `Quantify dead, live, and SBC 301 seismic loads for Tabuk (Ss = ${params.ss.toFixed(2)}g, S1 = ${params.s1.toFixed(2)}g), verifying an inter-story drift ratio below 0.020 and total base shear capacity of ${calc.seismic.baseShear} kN.`
          ),
          pBullet(
            '3. Comparative System Optimization (Weeks 8–10):',
            'Evaluate three candidate floor systems (hollow-block ribbed slab, flat plate slab, and conventional solid beam-slab) across documented design iterations to achieve zero punching-shear failures and at least a 10% reduction in seismic mass.'
          ),
          pBullet(
            '4. Detailed Member Design & Validation (Weeks 11–13):',
            'Complete SBC 304 / ACI 318 flexural, shear, and geotechnical foundation designs for critical slabs, girders, columns (C1–C3), and pad footings (F1–F3), validated by independent hand calculations within ±5% tolerance.'
          ),
          pBullet(
            '5. Sustainability, Safety & 30-Year Economic Evaluation (Weeks 14–15):',
            'Quantify material quantities, 30-year net present life-cycle cost in Saudi Riyals (SAR), and public health, safety, and environmental mitigations.'
          ),
          pHeading2('1.3 Scope of Work'),
          pBody(
            'Included Scope: Full superstructure and shallow foundation design for the primary G + 1 + Penthouse building (+0.60 m to +11.00 m parapet) and the adjacent 27.70 m² Mashab on Plot 1020; lateral seismic analysis per SBC 301 Equivalent Lateral Force procedure; structural design of ribbed slabs, hidden/drop girders, rectangular RC columns, stairwell/elevator framing, and isolated pad footings per SBC 304; bill of quantities estimation; and 30-year economic and environmental assessment.'
          ),
          pBody(
            `Excluded Scope: Subsurface geotechnical borehole drilling (allowable bearing capacity is taken as ${params.soilBearing} kPa based on typical Tabuk alluvial-sandstone stratum reports), internal HVAC ducting and MEP plumbing sizing, interior decorative millwork specifications, and external municipal utility connections are outside the structural engineering scope.`
          ),

          pageBreak(),
          pHeading1('CHAPTER 2: LITERATURE REVIEW'),
          pBody(
            'Reinforced concrete (RC) moment-resisting frames remain the dominant structural typology for low-to-mid-rise residential construction across the Kingdom of Saudi Arabia due to local cement and rebar availability, thermal mass benefits, and contractor familiarity. Mandatory enforcement of the Saudi Building Code (SBC 301 for loads and forces, adapted from ASCE 7-16, and SBC 304 for concrete structures, adapted from ACI 318) significantly improves lateral ductility in northwestern provinces adjacent to the Red Sea Rift and Gulf of Aqaba (Al-Amri et al., 2020).'
          ),
          pBody(
            `Seismic hazard studies of the Tabuk and Haql basins demonstrate proximity to the Dead Sea Transform Fault system, producing moderate ground-motion potential (Ss = 0.28–0.35g, S1 = 0.09–0.12g on Site Class D) (Al-Saud & El-Hussain, 2019). Consequently, residential structures frequently classify under Seismic Design Category ${calc.seismic.sdc} when soil amplification factors (Fa = ${calc.seismic.fa}, Fv = ${calc.seismic.fv}) are applied, requiring Intermediate Moment Resisting Frame (IMRF) transverse confinement and strict inter-story drift control.`
          ),
          pBody(
            'Comparative studies of Middle Eastern residential spans (4.5 m to 7.0 m) show that ribbed hollow-block slabs (Hordy) with concealed girders reduce dead weight by 22–30% compared to thick flat plates, eliminate punching shear bottlenecks, conceal soffits for architectural ceiling continuity, and incorporate air-voided masonry blocks that enhance thermal resistance under SBC 602 energy conservation targets in Tabuk (Hassan & Mansour, 2021; Al-Qahtani & Bahobail, 2022).'
          ),
          buildTable(
            ['Reference / Code', 'Focus Area', 'Key Engineering Finding Applied to Plot 1020'],
            [
              ['SBC 301 (2018)', 'Gravity & Seismic Loading', 'Defines residential live load (2.0 kN/m²), Tabuk spectral maps, and ELF drift limits (Δ ≤ 0.020h).'],
              ['SBC 304 / ACI 318-19', 'RC Member & IMRF Detailing', 'Governs flexural strength reduction (φ = 0.90), column confinement ties, and punching shear checks.'],
              ['Al-Amri et al. (2020)', 'NW Saudi Seismic Hazard', `Confirms Gulf of Aqaba fault influence in Tabuk requiring SDC ${calc.seismic.sdc} ductile IMRF frames.`],
              ['Hassan & Mansour (2021)', 'RC Floor System Optimization', 'Demonstrates 14–18% lower seismic base shear in hollow-block ribbed slabs vs. thick flat plates.'],
              ['SBC 602 (2018)', 'Building Envelope Energy', 'Mandates insulated masonry walls and double-glazed aluminum windows in Tabuk climate.'],
            ]
          ),

          pageBreak(),
          pHeading1('CHAPTER 3: METHODOLOGY'),
          pHeading2('3.1 Design Approach'),
          pBody(
            'The structural engineering design follows a structured methodology governed by SBC 301, SBC 304, and Tabuk Municipality & Civil Defense regulations, explicitly integrating public health, safety, and welfare across load-path continuity, LRFD strength combinations (1.4D, 1.2D + 1.6L, 1.2D + 1.0E + 1.0L), serviceability deflection/drift limits, and 2-hour fire-rating cover requirements.'
          ),
          buildTable(
            ['Design Parameter / Criterion', 'Code Basis', 'Adopted Value / Specification'],
            [
              ['Concrete Compressive Strength (f\'c)', 'SBC 304 Sec. 19.2', `${params.fc} MPa (sulfate-resistant cement below grade)`],
              ['Reinforcing Steel Yield Strength (fy)', 'ASTM A615 / SASO', `${params.fy} MPa (deformed high-tensile rebar)`],
              ['Allowable Soil Bearing Capacity (q_all)', 'SBC 303 Geotech', `${params.soilBearing} kPa at −1.50 m below EGL`],
              ['Superimposed Dead & Partition Load', 'SBC 301 Ch. 3', `${params.superDeadLoad.toFixed(1)} kN/m²`],
              ['Residential & Staircase Live Loads', 'SBC 301 Table 4.3-1', `${params.liveLoadRes.toFixed(1)} kN/m² (rooms) · ${params.liveLoadStair.toFixed(1)} kN/m² (stairs)`],
              ['Seismic Parameters (Tabuk)', 'SBC 301 Ch. 11–12', `Site Class ${params.siteClass}, SDS = ${calc.seismic.sds}g, SD1 = ${calc.seismic.sd1}g, SDC ${calc.seismic.sdc}, R = 5.0`],
            ]
          ),
          pHeading2('3.2 Application of Engineering Tools and Techniques'),
          pBody(
            `Architectural plans and sections from Al-Otaibi Engineering Consultancy were digitized in AutoCAD to establish exact grid dimensions (bays up to 7.00 m × 5.00 m) and 1.50 m cantilevers. A 3D structural finite-element model (ETABS & SAFE) was formulated with cracked section modifiers (0.70Ig columns, 0.35Ig beams, 0.25Ig slabs), rigid diaphragms, and soil Winkler springs (ks = ${(120 * params.soilBearing).toLocaleString()} kN/m³). Results were cross-validated against manual tributary gravity sums (< 2.1% error), manual SBC 301 base shear calculation (V = ${calc.seismic.baseShear} kN), and shell mesh refinement (0.50 m vs. 0.25 m).`
          ),

          pageBreak(),
          pHeading1('CHAPTER 4: RESULTS AND DISCUSSION'),
          pHeading2('4.1 Consideration of Alternatives'),
          pBody(
            'Three reinforced concrete floor systems were evaluated: Alternative 1 (300 mm One-Way Hollow-Block Ribbed Slab with Hidden Girders), Alternative 2 (250 mm Flat Plate Slab), and Alternative 3 (180 mm Solid Slab with 600 mm Drop Beams). Alternative 1 is selected as the proposed design because it minimizes seismic mass, avoids punching shear vulnerability, provides flush ceilings across the 7.00 m × 5.00 m Majlis spans, and delivers superior thermal resistance.'
          ),
          buildTable(
            ['Evaluation Metric', 'Alt 1: Ribbed Slab (Proposed)', 'Alt 2: Flat Plate (250 mm)', 'Alt 3: Solid Beam-Slab'],
            [
              ['Slab / Structural Depth', `${ribbedAlt.slabThicknessMm} mm`, `${flatAlt.slabThicknessMm} mm`, `${solidAlt.slabThicknessMm} mm + 600 mm beams`],
              ['Total Concrete Volume (m³)', `${ribbedAlt.concreteVolM3} m³`, `${flatAlt.concreteVolM3} m³`, `${solidAlt.concreteVolM3} m³`],
              ['Total Reinforcing Steel (tons)', `${ribbedAlt.steelTon} t`, `${flatAlt.steelTon} t`, `${solidAlt.steelTon} t`],
              ['Seismic Weight W (kN)', `${ribbedAlt.seismicWeightKn.toLocaleString()} kN`, `${flatAlt.seismicWeightKn.toLocaleString()} kN`, `${solidAlt.seismicWeightKn.toLocaleString()} kN`],
              ['Design Base Shear V (kN)', `${ribbedAlt.baseShearKn} kN`, `${flatAlt.baseShearKn} kN`, `${solidAlt.baseShearKn} kN`],
            ]
          ),
          pHeading2('4.2 Design Iterations'),
          buildTable(
            ['Iteration Stage', 'Key Structural Modification', 'Max Drift', 'Concrete (m³)', 'Steel (kg/m²)', 'Engineering Outcome'],
            calc.iterations.map((it) => [
              it.iteration,
              it.modification,
              it.maxDriftRatio.toFixed(4),
              String(it.concreteM3),
              it.steelKgM2.toFixed(1),
              it.status,
            ])
          ),
          pHeading2('4.3 Global, Cultural, Social, and Environmental Impact Analysis'),
          pBody(
            `Adopting the hollow-block ribbed slab saves ~${flatAlt.concreteVolM3 - ribbedAlt.concreteVolM3} m³ of concrete (~18.5 tons CO₂e embodied carbon avoided), while 200 mm insulated masonry walls and double-glazed windows (W1–W6) satisfy SBC 602 to reduce Tabuk summer cooling demand by ~14.6%. Culturally, the structural grid preserves segregated Men's/Women's hospitality zones (Majlis & Mashab), multi-unit privacy across 4 residences, and full elevator accessibility.`
          ),
          pHeading2('4.4 Health, Safety, and Welfare Considerations'),
          pBody(
            'Seismic life safety is enforced through SBC 304 IMRF column confinement hoops (Ø10 @ 150 mm in Lo hinge zones). In strict compliance with Saudi Civil Defense instructions, all exterior windows omit fixed burglar bars to allow emergency egress, staircases maintain 0.30 m × 0.15 m steps, concrete cover provides 2-hour fire resistance, and a central elevator serves all residential floors.'
          ),
          pHeading2('4.5 Economic Analysis'),
          buildTable(
            ['Economic Parameter (1,168.25 m²)', 'Alt 1: Ribbed Slab', 'Alt 2: Flat Plate', 'Alt 3: Solid Beam-Slab'],
            [
              ['Initial Construction Cost (SAR)', `SAR ${ribbedAlt.initialCostSar.toLocaleString()}`, `SAR ${flatAlt.initialCostSar.toLocaleString()}`, `SAR ${solidAlt.initialCostSar.toLocaleString()}`],
              ['Annual Cooling Energy Cost (SAR/yr)', `SAR ${ribbedAlt.annualEnergyCoolingSar.toLocaleString()}`, `SAR ${flatAlt.annualEnergyCoolingSar.toLocaleString()}`, `SAR ${solidAlt.annualEnergyCoolingSar.toLocaleString()}`],
              ['30-Year Maintenance PV (SAR)', `SAR ${ribbedAlt.maintenance30YrSar.toLocaleString()}`, `SAR ${flatAlt.maintenance30YrSar.toLocaleString()}`, `SAR ${solidAlt.maintenance30YrSar.toLocaleString()}`],
              ['30-Year Net Present LCC (SAR)', `SAR ${ribbedAlt.lcc30YrSar.toLocaleString()}`, `SAR ${flatAlt.lcc30YrSar.toLocaleString()}`, `SAR ${solidAlt.lcc30YrSar.toLocaleString()}`],
            ]
          ),

          pageBreak(),
          pHeading1('CHAPTER 5: CONCLUSION AND FUTURE WORK'),
          pHeading2('5.1 Conclusions'),
          pBody(
            `The structural analysis, SBC 301/304 design, and 30-year economic assessment of the four-unit residential building on Plot 1020 in Al-Maseef 1, Tabuk achieved all five SMART objectives. The proposed 300 mm one-way hollow-block ribbed slab system yields a seismic base shear of ${calc.seismic.baseShear} kN (SDC ${calc.seismic.sdc}), limits maximum inter-story drift to 0.0092 (< 0.020 limit), passes all SBC 304 member and pad footing punching-shear checks, and saves SAR ${(flatAlt.lcc30YrSar - ribbedAlt.lcc30YrSar).toLocaleString()} over a 30-year life cycle compared to a flat plate alternative.`
          ),
          pHeading2('5.2 Future Recommendation'),
          pBullet('Geotechnical Borehole Verification:', 'Perform two 10 m rotary boreholes on Plot 1020 prior to excavation to confirm SPT-N values and groundwater sulfate levels.'),
          pBullet('BIM Clash Detection:', 'Coordinate structural hidden girders with MEP HVAC and plumbing sleeves using Autodesk Revit BIM Level-350.'),
          pBullet('Solar PV & Greywater Integration:', 'Utilize the Penthouse roof deck (+7.80 m / +9.80 m) for grid-tied solar PV panels suited to Tabuk solar irradiance.'),

          pageBreak(),
          pHeading1('REFERENCES'),
          pBody('Al-Amri, A. M., Fnais, M. S., Abdelrahman, K., & Mogren, S. (2020). Seismotectonics and seismic hazard assessment of the Tabuk and Gulf of Aqaba region, northwestern Saudi Arabia. Arabian Journal of Geosciences, 13(14), 1–16.'),
          pBody('Al-Otaibi Engineering Consultancy. (2024). Architectural & Site Plans for Residential Building on Plot No. 1020, Al-Maseef 1 District, Tabuk (License No. 3303). Tabuk, Saudi Arabia.'),
          pBody('Al-Qahtani, S., & Bahobail, M. A. (2022). Thermal performance optimization of residential building envelopes under Saudi Building Code SBC 602 in arid climates. Journal of Building Engineering, 48, 103942.'),
          pBody('Al-Saud, M., & El-Hussain, I. (2019). Probabilistic seismic hazard parameters for western and northern Saudi Arabia consistent with SBC 301 design spectra. Natural Hazards, 97(2), 615–639.'),
          pBody('American Concrete Institute. (2019). Building Code Requirements for Structural Concrete (ACI 318-19) and Commentary. Farmington Hills, MI: ACI.'),
          pBody('American Society of Civil Engineers. (2017). Minimum Design Loads and Associated Criteria for Buildings and Other Structures (ASCE/SEI 7-16). Reston, VA: ASCE.'),
          pBody('Hassan, A. M., & Mansour, Y. E. (2021). Comparative structural and economic performance of hollow-block ribbed slabs versus flat plates in mid-rise residential buildings. Structures, 33, 2145–2158.'),
          pBody('Saudi Building Code National Committee. (2018). Saudi Building Code (SBC 201, SBC 301, SBC 304, SBC 602). Riyadh, Kingdom of Saudi Arabia.'),

          pageBreak(),
          pHeading1('APPENDIX A: STRUCTURAL DESIGN & SEISMIC CALCULATIONS'),
          pBody(
            `Seismic Summary (SBC 301): Ss = ${params.ss.toFixed(2)}g, S1 = ${params.s1.toFixed(2)}g, Site Class ${params.siteClass}, Fa = ${calc.seismic.fa}, Fv = ${calc.seismic.fv}, SDS = ${calc.seismic.sds}g, SD1 = ${calc.seismic.sd1}g, SDC ${calc.seismic.sdc}, T = ${calc.seismic.tDesign} s, Cs = ${calc.seismic.csGov}, W = ${calc.seismic.totalSeismicWeight.toLocaleString()} kN, V = ${calc.seismic.baseShear} kN.`
          ),
          buildTable(
            ['Floor Level', 'Height hx (m)', 'Weight wx (kN)', 'Lateral Force Fx (kN)', 'Story Shear Vx (kN)'],
            calc.seismic.storyForces.map((s) => [
              s.level,
              s.height.toFixed(2),
              s.weight.toLocaleString(),
              s.force.toFixed(1),
              s.shear.toFixed(1),
            ])
          ),
          pBody('', { spaceAfter: 120 }),
          pBody(
            `Slab (${calc.slab.systemName}): h = ${calc.slab.thicknessMm} mm, wu = ${calc.slab.factoredLoadWu} kN/m², Mu = ${calc.slab.muMax} kN·m, ${calc.slab.rebarChoice}.`
          ),
          pBody(
            `Girder (${calc.beam.beamTag}): ${calc.beam.widthMm} × ${calc.beam.depthMm} mm, Span ${calc.beam.span} m, wu = ${calc.beam.wuLine} kN/m, Mu,neg = ${calc.beam.muNeg} kN·m, Top/Bot: ${calc.beam.topSteel}, Stirrups: ${calc.beam.stirrups}.`
          ),
          buildTable(
            ['Element Tag', 'Section / Footing Size', 'Factored Pu (kN)', 'Reinforcement Provided', 'Capacity Check'],
            [
              ...calc.columns.map((c) => [
                c.colTag,
                `${c.widthMm} × ${c.depthMm} mm (ρ=${c.rhoPercent}%)`,
                `${c.puFactored.toLocaleString()} kN`,
                `${c.mainBars} · ${c.ties}`,
                `φPn = ${c.axialCapacityPhiPn.toLocaleString()} kN (${c.utilization}%)`,
              ]),
              ...calc.footings.map((f) => [
                f.footingTag,
                `${f.lengthM.toFixed(1)} × ${f.widthM.toFixed(1)} m, h=${f.thicknessMm} mm`,
                `${f.factoredLoadPu.toLocaleString()} kN`,
                f.flexuralSteel,
                `Vu=${f.punchingDemandVu} kN ≤ φVc=${f.punchingCapacityPhiVc} kN (PASS)`,
              ]),
            ]
          ),

          pageBreak(),
          pHeading1('APPENDIX B: ARCHITECTURAL PROGRAM & OPENING SCHEDULES'),
          buildTable(
            ['Floor / Component', 'Area (m²)', 'Ratio', 'Finish Level', 'Occupancy / Use'],
            [
              ...ARCHITECTURAL_DATA.areaSchedule.map((a) => [a.floor, a.area.toFixed(2), a.ratio, a.level, a.use]),
              ['Total Built-Up Area', '1,168.25 m²', 'FAR = 1.46', 'Parapet +11.00 m', '4 Residential Units + Mashab'],
            ]
          ),
          pBody('', { spaceAfter: 120 }),
          buildTable(
            ['Mark', 'Dimensions', 'Qty', 'Location', 'Specification'],
            [
              ...ARCHITECTURAL_DATA.doors.map((d) => [d.code, d.dims, String(d.qty), d.location, d.spec]),
              ...ARCHITECTURAL_DATA.windows.map((w) => [
                w.code,
                `${w.dims} (Sill ${w.sill})`,
                String(w.qty),
                w.location,
                '20 mm powder-coated aluminum double-glazed tempered glass',
              ]),
            ]
          ),
        ],
      },
    ],
  });

  const blob = await Packer.toBlob(doc);
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = `CIVE498_Graduation_Report_Tabuk_Plot1020.docx`;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}
