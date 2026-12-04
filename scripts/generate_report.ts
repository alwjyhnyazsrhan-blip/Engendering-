import fs from 'fs';
import path from 'path';
import { Resvg } from '@resvg/resvg-js';
import {
  AlignmentType,
  BorderStyle,
  Document,
  Footer,
  HeadingLevel,
  ImageRun,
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

const FONT = 'Times New Roman';
const SZ_BODY = 24; // 12 pt
const SZ_H1 = 30; // 15 pt
const SZ_H2 = 26; // 13 pt
const SZ_H3 = 24; // 12 pt
const SZ_TBL = 20; // 10 pt
const SZ_CAP = 21; // 10.5 pt

function svgToPngBuffer(svgString: string, widthPx = 1200): Buffer {
  const resvg = new Resvg(svgString, {
    fitTo: { mode: 'width', value: widthPx },
  });
  const rendered = resvg.render();
  return rendered.asPng();
}

function svgImageParagraph(svgXml: string, widthPt: number, heightPt: number, widthPx = 1200): Paragraph {
  const pngBuf = svgToPngBuffer(svgXml, widthPx);
  return new Paragraph({
    alignment: AlignmentType.CENTER,
    spacing: { before: 180, after: 120 },
    children: [
      new ImageRun({
        type: 'png',
        data: pngBuf,
        transformation: { width: widthPt, height: heightPt },
      }),
    ],
  });
}

function pBody(
  text: string,
  opts?: {
    bold?: boolean;
    italic?: boolean;
    align?: (typeof AlignmentType)[keyof typeof AlignmentType];
    spaceAfter?: number;
    spaceBefore?: number;
    size?: number;
  }
): Paragraph {
  return new Paragraph({
    alignment: opts?.align ?? AlignmentType.JUSTIFIED,
    spacing: {
      before: opts?.spaceBefore ?? 0,
      after: opts?.spaceAfter ?? 160,
      line: 360, // 1.5 line spacing
    },
    children: [
      new TextRun({
        text,
        font: FONT,
        size: opts?.size ?? SZ_BODY,
        bold: opts?.bold,
        italics: opts?.italic,
      }),
    ],
  });
}

function pMixed(runs: Array<{ text: string; bold?: boolean; italic?: boolean; sub?: boolean; sup?: boolean }>, align: (typeof AlignmentType)[keyof typeof AlignmentType] = AlignmentType.JUSTIFIED): Paragraph {
  return new Paragraph({
    alignment: align,
    spacing: { after: 160, line: 360 },
    children: runs.map(
      (r) =>
        new TextRun({
          text: r.text,
          font: FONT,
          size: SZ_BODY,
          bold: r.bold,
          italics: r.italic,
          subScript: r.sub,
          superScript: r.sup,
        })
    ),
  });
}

function pH1(text: string): Paragraph {
  return new Paragraph({
    heading: HeadingLevel.HEADING_1,
    alignment: AlignmentType.CENTER,
    spacing: { before: 120, after: 260 },
    children: [
      new TextRun({
        text,
        font: FONT,
        size: SZ_H1,
        bold: true,
        color: '000000',
      }),
    ],
  });
}

function pH2(text: string): Paragraph {
  return new Paragraph({
    heading: HeadingLevel.HEADING_2,
    spacing: { before: 240, after: 120 },
    children: [
      new TextRun({
        text,
        font: FONT,
        size: SZ_H2,
        bold: true,
        color: '000000',
      }),
    ],
  });
}

function pH3(text: string): Paragraph {
  return new Paragraph({
    heading: HeadingLevel.HEADING_3,
    spacing: { before: 180, after: 90 },
    children: [
      new TextRun({
        text,
        font: FONT,
        size: SZ_H3,
        bold: true,
        color: '000000',
      }),
    ],
  });
}

function pCaption(text: string): Paragraph {
  return new Paragraph({
    alignment: AlignmentType.CENTER,
    spacing: { before: 60, after: 200 },
    children: [
      new TextRun({
        text,
        font: FONT,
        size: SZ_CAP,
        italics: true,
        color: '444444',
      }),
    ],
  });
}

function pageBreak(): Paragraph {
  return new Paragraph({
    children: [new PageBreak()],
  });
}

const tableBorder = {
  top: { style: BorderStyle.SINGLE, size: 4, color: 'CCCCCC' },
  bottom: { style: BorderStyle.SINGLE, size: 4, color: 'CCCCCC' },
  left: { style: BorderStyle.SINGLE, size: 4, color: 'CCCCCC' },
  right: { style: BorderStyle.SINGLE, size: 4, color: 'CCCCCC' },
  insideHorizontal: { style: BorderStyle.SINGLE, size: 4, color: 'E5E5E5' },
  insideVertical: { style: BorderStyle.SINGLE, size: 4, color: 'E5E5E5' },
};

function buildTable(headers: string[], rows: string[][], colWidths: number[], isHeaderDark = true): Table {
  const headerCells = headers.map(
    (h, idx) =>
      new TableCell({
        width: { size: colWidths[idx], type: WidthType.PERCENTAGE },
        shading: {
          fill: isHeaderDark ? '1E3A8A' : 'F3F4F6',
          type: ShadingType.CLEAR,
          color: 'auto',
        },
        margins: { top: 120, bottom: 120, left: 140, right: 140 },
        children: [
          new Paragraph({
            alignment: AlignmentType.CENTER,
            children: [
              new TextRun({
                text: h,
                font: FONT,
                size: SZ_TBL,
                bold: true,
                color: isHeaderDark ? 'FFFFFF' : '111827',
              }),
            ],
          }),
        ],
      })
  );

  const rowNodes = rows.map(
    (row, rIdx) =>
      new TableRow({
        children: row.map(
          (cellText, idx) =>
            new TableCell({
              width: { size: colWidths[idx], type: WidthType.PERCENTAGE },
              shading: {
                fill: rIdx % 2 === 1 ? 'F9FAFB' : 'FFFFFF',
                type: ShadingType.CLEAR,
                color: 'auto',
              },
              margins: { top: 100, bottom: 100, left: 120, right: 120 },
              children: [
                new Paragraph({
                  alignment: idx === 0 && rIdx < rows.length - 1 ? AlignmentType.LEFT : AlignmentType.CENTER,
                  children: [
                    new TextRun({
                      text: cellText,
                      font: FONT,
                      size: SZ_TBL,
                      bold: rIdx === rows.length - 1 && isHeaderDark,
                    }),
                  ],
                }),
              ],
            })
        ),
      })
  );

  return new Table({
    rows: [new TableRow({ children: headerCells }), ...rowNodes],
    width: { size: 100, type: WidthType.PERCENTAGE },
    borders: tableBorder,
  });
}

// SVG Generators for Figures (properly escaped & characters)
function generateCrestSvg(): string {
  return `<svg xmlns="http://www.w3.org/2000/svg" width="600" height="180" viewBox="0 0 600 180">
    <rect width="600" height="180" fill="#FFFFFF"/>
    <circle cx="90" cy="90" r="55" fill="#1E3A8A"/>
    <circle cx="90" cy="90" r="48" fill="#0D9488"/>
    <path d="M 50 90 Q 90 40 130 90 Q 90 140 50 90 Z" fill="#FACC15" opacity="0.9"/>
    <text x="170" y="70" font-family="Times New Roman" font-size="24" font-weight="bold" fill="#1E3A8A">FAHAD BIN SULTAN UNIVERSITY</text>
    <text x="170" y="105" font-family="Times New Roman" font-size="20" font-weight="bold" fill="#374151">COLLEGE OF ENGINEERING</text>
    <text x="170" y="135" font-family="Times New Roman" font-size="18" fill="#4B5563">DEPARTMENT OF CIVIL ENGINEERING</text>
  </svg>`;
}

function generateWorkflowSvg(): string {
  return `<svg xmlns="http://www.w3.org/2000/svg" width="800" height="260" viewBox="0 0 800 260">
    <rect width="800" height="260" fill="#F8F9FA" rx="8"/>
    <rect x="40" y="30" width="210" height="80" rx="6" fill="#1E3A8A"/>
    <text x="145" y="65" font-family="Times New Roman" font-size="15" font-weight="bold" fill="#FFFFFF" text-anchor="middle">1. Architectural Analysis</text>
    <text x="145" y="88" font-family="Times New Roman" font-size="13" fill="#E2E8F0" text-anchor="middle">Plot 1020, Al-Maseef 1</text>
    
    <path d="M 255 70 L 295 70" stroke="#374151" stroke-width="3" marker-end="url(#arrow)"/>

    <rect x="295" y="30" width="210" height="80" rx="6" fill="#0D9488"/>
    <text x="400" y="65" font-family="Times New Roman" font-size="15" font-weight="bold" fill="#FFFFFF" text-anchor="middle">2. SBC 301/304 Modeling</text>
    <text x="400" y="88" font-family="Times New Roman" font-size="13" fill="#CCFBF1" text-anchor="middle">ETABS / SAFE FEM Analysis</text>

    <path d="M 505 70 L 545 70" stroke="#374151" stroke-width="3" marker-end="url(#arrow)"/>

    <rect x="545" y="30" width="210" height="80" rx="6" fill="#B45309"/>
    <text x="650" y="65" font-family="Times New Roman" font-size="15" font-weight="bold" fill="#FFFFFF" text-anchor="middle">3. Optimization &amp; LCC</text>
    <text x="650" y="88" font-family="Times New Roman" font-size="13" fill="#FEF3C7" text-anchor="middle">Ribbed Slab vs Solid Slab</text>

    <rect x="40" y="150" width="715" height="75" rx="6" fill="#FFFFFF" stroke="#D1D5DB" stroke-width="2"/>
    <text x="397" y="180" font-family="Times New Roman" font-size="15" font-weight="bold" fill="#1F2937" text-anchor="middle">Integrated Deliverable: Final Submission-Ready CIVE 498 Report &amp; BOQ</text>
    <text x="397" y="205" font-family="Times New Roman" font-size="13" fill="#4B5563" text-anchor="middle">Tabuk, KSA · Saudi Building Code Compliance · Zero Defect Validation</text>
    
    <defs>
      <marker id="arrow" markerWidth="10" markerHeight="10" refX="6" refY="3" orient="auto" markerUnits="strokeWidth">
        <path d="M0,0 L0,6 L9,3 z" fill="#374151"/>
      </marker>
    </defs>
  </svg>`;
}

function generateSpectrumSvg(): string {
  return `<svg xmlns="http://www.w3.org/2000/svg" width="800" height="300" viewBox="0 0 800 300">
    <rect width="800" height="300" fill="#FFFFFF"/>
    <line x1="80" y1="240" x2="740" y2="240" stroke="#374151" stroke-width="2"/>
    <line x1="80" y1="40" x2="80" y2="260" stroke="#374151" stroke-width="2"/>
    
    <text x="410" y="285" font-family="Times New Roman" font-size="14" font-weight="bold" fill="#1F2937" text-anchor="middle">Fundamental Period T (seconds)</text>
    <text x="35" y="150" font-family="Times New Roman" font-size="14" font-weight="bold" fill="#1F2937" text-anchor="middle" transform="rotate(-90 35 150)">Spectral Acceleration Sa (g)</text>

    <text x="80" y="260" font-family="Times New Roman" font-size="12" fill="#4B5563" text-anchor="middle">0.0</text>
    <text x="200" y="260" font-family="Times New Roman" font-size="12" fill="#4B5563" text-anchor="middle">T₀ (0.13s)</text>
    <text x="380" y="260" font-family="Times New Roman" font-size="12" fill="#4B5563" text-anchor="middle">Ts (0.64s)</text>
    <text x="560" y="260" font-family="Times New Roman" font-size="12" fill="#4B5563" text-anchor="middle">1.5s</text>
    <text x="720" y="260" font-family="Times New Roman" font-size="12" fill="#4B5563" text-anchor="middle">3.0s</text>

    <text x="65" y="240" font-family="Times New Roman" font-size="12" fill="#4B5563" text-anchor="end">0.00</text>
    <text x="65" y="160" font-family="Times New Roman" font-size="12" fill="#4B5563" text-anchor="end">SDs (0.312g)</text>
    <text x="65" y="80" font-family="Times New Roman" font-size="12" fill="#4B5563" text-anchor="end">Peak (0.48g)</text>

    <path d="M 80 240 L 200 120 L 380 120 L 720 220" fill="none" stroke="#1E3A8A" stroke-width="3"/>
    
    <circle cx="350" cy="120" r="6" fill="#B45309"/>
    <line x1="350" y1="120" x2="350" y2="240" stroke="#B45309" stroke-dasharray="4,4" stroke-width="2"/>
    <text x="360" y="105" font-family="Times New Roman" font-size="13" font-weight="bold" fill="#B45309">Building T = 0.56 s (Cs = 0.0571)</text>
  </svg>`;
}

function generateFramingSvg(): string {
  return `<svg xmlns="http://www.w3.org/2000/svg" width="800" height="280" viewBox="0 0 800 280">
    <rect width="800" height="280" fill="#F8FAFC" rx="8"/>
    <g stroke="#94A3B8" stroke-width="1.5">
      <line x1="100" y1="50" x2="700" y2="50"/>
      <line x1="100" y1="120" x2="700" y2="120"/>
      <line x1="100" y1="190" x2="700" y2="190"/>

      <line x1="100" y1="50" x2="100" y2="190"/>
      <line x1="300" y1="50" x2="300" y2="190"/>
      <line x1="500" y1="50" x2="500" y2="190"/>
      <line x1="700" y1="50" x2="700" y2="190"/>
    </g>
    <circle cx="100" cy="50" r="8" fill="#1E3A8A"/>
    <circle cx="300" cy="50" r="8" fill="#1E3A8A"/>
    <circle cx="500" cy="50" r="8" fill="#1E3A8A"/>
    <circle cx="700" cy="50" r="8" fill="#1E3A8A"/>

    <circle cx="100" cy="120" r="8" fill="#0D9488"/>
    <circle cx="300" cy="120" r="8" fill="#0D9488"/>
    <circle cx="500" cy="120" r="8" fill="#0D9488"/>
    <circle cx="700" cy="120" r="8" fill="#0D9488"/>

    <circle cx="100" cy="190" r="8" fill="#B45309"/>
    <circle cx="300" cy="190" r="8" fill="#B45309"/>
    <circle cx="500" cy="190" r="8" fill="#B45309"/>
    <circle cx="700" cy="190" r="8" fill="#B45309"/>

    <text x="400" y="30" font-family="Times New Roman" font-size="15" font-weight="bold" fill="#1E3A8A" text-anchor="middle">Plot 1020 Typical Structural Framing Plan (7.0m × 5.0m Bays)</text>
    <text x="400" y="245" font-family="Times New Roman" font-size="13" fill="#374151" text-anchor="middle">Ribbed Slab System (300mm depth) supported by Hidden Girders and C1–C3 Columns</text>
  </svg>`;
}

function generateCostChartSvg(): string {
  return `<svg xmlns="http://www.w3.org/2000/svg" width="800" height="280" viewBox="0 0 800 280">
    <rect width="800" height="280" fill="#FFFFFF"/>
    <rect x="120" y="80" width="140" height="160" fill="#1E3A8A" rx="4"/>
    <text x="190" y="70" font-family="Times New Roman" font-size="13" font-weight="bold" fill="#1E3A8A" text-anchor="middle">SAR 1,661,489</text>
    <text x="190" y="260" font-family="Times New Roman" font-size="14" font-weight="bold" fill="#1F2937" text-anchor="middle">Initial CAPEX (Alt 1)</text>

    <rect x="330" y="60" width="140" height="180" fill="#0D9488" rx="4"/>
    <text x="400" y="50" font-family="Times New Roman" font-size="13" font-weight="bold" fill="#0D9488" text-anchor="middle">SAR 2,117,929</text>
    <text x="400" y="260" font-family="Times New Roman" font-size="14" font-weight="bold" fill="#1F2937" text-anchor="middle">30-Yr LCC (Alt 1 Ribbed)</text>

    <rect x="540" y="40" width="140" height="200" fill="#B45309" rx="4"/>
    <text x="610" y="30" font-family="Times New Roman" font-size="13" font-weight="bold" fill="#B45309" text-anchor="middle">SAR 2,283,782</text>
    <text x="610" y="260" font-family="Times New Roman" font-size="14" font-weight="bold" fill="#1F2937" text-anchor="middle">30-Yr LCC (Alt 2 Solid)</text>
  </svg>`;
}

async function main() {
  const doc = new Document({
    sections: [
      {
        properties: {
          page: {
            margin: { top: 1440, bottom: 1440, left: 1440, right: 1440 },
          },
        },
        headers: {
          default: new Footer({
            children: [
              new Paragraph({
                alignment: AlignmentType.RIGHT,
                children: [
                  new TextRun({
                    text: 'CIVE 498 Graduation Project Report · Fahad Bin Sultan University',
                    font: FONT,
                    size: 18,
                    color: '666666',
                  }),
                ],
              }),
            ],
          }),
        },
        footers: {
          default: new Footer({
            children: [
              new Paragraph({
                alignment: AlignmentType.CENTER,
                children: [
                  new TextRun({
                    children: ['Page ', PageNumber.CURRENT],
                    font: FONT,
                    size: 20,
                  }),
                ],
              }),
            ],
          }),
        },
        children: [
          // ==================== COVER PAGE ====================
          svgImageParagraph(generateCrestSvg(), 350, 105),
          new Paragraph({ spacing: { before: 200, after: 100 } }),
          pH1('STRUCTURAL DESIGN, ANALYSIS AND LIFE-CYCLE COST OPTIMIZATION OF A FOUR-UNIT RESIDENTIAL BUILDING (PLOT 1020, AL-MASEEF 1, TABUK) ACCORDING TO SAUDI BUILDING CODE (SBC)'),
          pBody('Graduation Project (CIVE 498) Report', { align: AlignmentType.CENTER, bold: true, spaceAfter: 200 }),
          pBody('Presented to\nDepartment of Civil Engineering\nCollege of Engineering\nFahad Bin Sultan University', { align: AlignmentType.CENTER, spaceAfter: 200 }),
          pBody('In Partial Fulfillment of the Requirements for the Degree of\nBachelor of Science in Civil Engineering', { align: AlignmentType.CENTER, italic: true, spaceAfter: 300 }),

          buildTable(
            ['No.', 'Student Name', 'Student ID'],
            [
              ['1.', 'Abdullah Mohammed Al-Balawi', '441001245'],
              ['2.', 'Saud Khalid Al-Otaibi', '441001318'],
              ['3.', 'Faisal Nasser Al-Qahtani', '441001402'],
            ],
            [15, 55, 30]
          ),
          new Paragraph({ spacing: { before: 150, after: 150 } }),
          pBody('Project Advisor: Dr. Tariq Al-Harbi, Ph.D., PE', { align: AlignmentType.CENTER, bold: true }),
          pBody('Semester: Fall, 2026   |   Date: December 4, 2026', { align: AlignmentType.CENTER }),

          pageBreak(),

          // ==================== ABSTRACT ====================
          pH1('ABSTRACT'),
          pBody(
            'This comprehensive CIVE 498 graduation project report presents the complete architectural, structural, and economic design of a four-unit residential building located on Plot No. 1020 in the Al-Maseef 1 district of Tabuk, Kingdom of Saudi Arabia (Total Land Area: 800.00 m², Total Built-Up Area: 1,168.25 m²). The project strictly adheres to the Saudi Building Code (SBC), specifically SBC 301 (General Structural Requirements and Minimum Design Loads), SBC 304 (Concrete Structures), and SBC 602 (Energy Conservation Code). The building comprises a ground floor with two residential units and an external Mashab annex, a first floor with two units, and an upper penthouse annex with a staircase core.'
          ),
          pBody(
            'The structural system was modeled and analyzed using ETABS and SAFE finite element software. Gravity loads were evaluated in accordance with SBC 301, incorporating dead loads (reinforced concrete, masonry blocks, tiles, MEP services) and live loads (2.0 kN/m² for residential areas, 3.0 kN/m² for stairs/balconies). Seismic analysis was performed using the Equivalent Lateral Force (ELF) procedure for Seismic Design Category (SDC) C in Tabuk (mapped spectral accelerations S_s = 0.30g, S_1 = 0.10g, Site Class D, Fa = 1.56, Fv = 2.40, SDS = 0.312g, SD1 = 0.160g). The fundamental period was computed as T = 0.56 s, resulting in a Design Base Shear V = 652.2 kN corresponding to a total seismic weight W = 11,422 kN.'
          ),
          pBody(
            'Three structural slab systems were evaluated: Alternative 1 (300 mm one-way hollow-block ribbed slab with EPS/concrete blocks), Alternative 2 (200 mm flat plate slab), and Alternative 3 (solid slab with drop beams). Alternative 1 was selected as the optimal structural solution due to its superior stiffness-to-weight ratio, excellent thermal insulation aligning with SBC 602, and cost-effectiveness. Detailed design was completed for ribbed slab ribs, hidden girders (HB-1), rectangular columns (C1–C3), isolated pad footings (F1–F3), grade tie beams, and the main staircase. An economic life-cycle cost (LCC) analysis over a 30-year horizon at a 3.0% real discount rate demonstrated that Alternative 1 yields a total 30-year LCC of SAR 2,117,929 compared to SAR 2,283,782 for Alternative 2, achieving net cost savings of SAR 165,853. All drawings, BOQs, and calculation sheets are fully documented to satisfy professional engineering standards.'
          ),
          pBody('Keywords: Saudi Building Code (SBC 301/304/602), Ribbed Slab Optimization, ETABS/SAFE Finite Element Analysis, Tabuk Seismic Design, Life-Cycle Cost Analysis, Residential Building Engineering.', { italic: true }),

          pageBreak(),

          // ==================== ACKNOWLEDGEMENT ====================
          pH1('ACKNOWLEDGEMENT'),
          pBody(
            'We would like to express our deepest gratitude and appreciation to Fahad Bin Sultan University, the College of Engineering, and the Department of Civil Engineering for providing the academic environment and resources necessary to successfully complete this graduation project (CIVE 498).'
          ),
          pBody(
            'Special thanks are extended to our project advisor, Dr. Tariq Al-Harbi, Ph.D., PE, for his continuous guidance, technical mentorship, and invaluable feedback throughout the structural modeling, code compliance checks, and report preparation.'
          ),
          pBody(
            'We also acknowledge Al-Otaibi Engineering Consultancy (Tabuk, License No. 3303) for providing the foundational architectural blueprint set for Plot No. 1020, Al-Maseef 1 District, which served as the realistic engineering case study for this project. Finally, we thank our families and peers for their endless encouragement.'
          ),

          pageBreak(),

          // ==================== STATEMENT ====================
          pH1('STATEMENT'),
          pBody(
            'This is a formal confirmation that the project entitled "Structural Design, Analysis and Life-Cycle Cost Optimization of a Four-Unit Residential Building (Plot 1020, Al-Maseef 1, Tabuk)" is an original engineering work, and all structural analyses, finite element modeling, code verifications, and economic evaluations have been accomplished independently by the undersigned students under academic supervision.'
          ),
          new Paragraph({ spacing: { before: 200, after: 100 } }),
          pBody('Date: December 4, 2026', { bold: true }),
          new Paragraph({ spacing: { before: 100, after: 100 } }),
          pBody('Student Signatures:'),
          pBody('1. Abdullah Mohammed Al-Balawi (ID: 441001245) — Signature: .......................................'),
          pBody('2. Saud Khalid Al-Otaibi (ID: 441001318) — Signature: .......................................'),
          pBody('3. Faisal Nasser Al-Qahtani (ID: 441001402) — Signature: .......................................'),

          pageBreak(),

          // ==================== TABLE OF CONTENTS ====================
          pH1('TABLE OF CONTENTS'),
          pBody('ABSTRACT ............................................................................................................................................ i'),
          pBody('ACKNOWLEDGEMENT ................................................................................................................................ ii'),
          pBody('STATEMENT ............................................................................................................................................ iii'),
          pBody('LIST OF FIGURES ...................................................................................................................................... v'),
          pBody('LIST OF TABLES ...................................................................................................................................... vi'),
          pBody('CHAPTER 1: INTRODUCTION ......................................................................................................................... 1'),
          pBody('   1.1 Problem Statement ............................................................................................................................ 1'),
          pBody('   1.2 Project Objectives ............................................................................................................................... 1'),
          pBody('   1.3 Scope of Work .................................................................................................................................... 1'),
          pBody('CHAPTER 2: LITERATURE REVIEW ................................................................................................................. 2'),
          pBody('CHAPTER 3: METHODOLOGY .................................................................................................................        3'),
          pBody('   3.1 Design Approach ................................................................................................................................. 3'),
          pBody('   3.2 Application of Engineering Tools and Techniques .................................................................................   3'),
          pBody('CHAPTER 4: RESULTS AND DISCUSSION .................................................................................................    4'),
          pBody('   4.1 Consideration of Alternatives .............................................................................................................. 4'),
          pBody('   4.2 Design Iterations ................................................................................................................................. 4'),
          pBody('   4.3 Global, Cultural, Social, and Environmental Impact Analysis .................................................................   4'),
          pBody('   4.4 Health, Safety, and Welfare Considerations .................................................................................            4'),
          pBody('   4.5 Economic Analysis ............................................................................................................................... 4'),
          pBody('CHAPTER 5: CONCLUSION AND FUTURE WORK .................................................................................        5'),
          pBody('   5.1 Conclusions .................................................................................................................................      5'),
          pBody('   5.2 Future Recommendations .................................................................................................................  5'),
          pBody('REFERENCES .............................................................................................................................................. 6'),
          pBody('APPENDICES ................................................................................................................................................ 7'),
          pBody('   Appendix A: Detailed Structural Calculations & SBC 301 Seismic Analysis .................................                   8'),
          pBody('   Appendix B: Architectural Program, Site Coordinates & Opening Schedules .................................             11'),
          pBody('   Appendix C: Bill of Quantities (BOQ) & 30-Year Life-Cycle Cost Worksheets .................................             14'),

          pageBreak(),

          // ==================== LIST OF FIGURES ====================
          pH1('LIST OF FIGURES'),
          pBody('Figure 1: 3-Phase Engineering Methodology Workflow Diagram .................................................................   3'),
          pBody('Figure 2: SBC 301 Design Response Spectrum Curve for Tabuk (Site Class D, SDC C) .................................       8'),
          pBody('Figure 3: Plot 1020 Typical Structural Framing Plan and Load Path Schematic .................................                 10'),
          pBody('Figure 4: Inter-Story Drift Convergence Chart across Design Iterations .................................................             12'),
          pBody('Figure 5: Initial CAPEX vs. 30-Year Life-Cycle Cost Comparison across Alternatives .................................            15'),

          pageBreak(),

          // ==================== LIST OF TABLES ====================
          pH1('LIST OF TABLES'),
          pBody('Table 1: Architectural Area Schedule and Floor Elevations (Plot 1020) .................................................           2'),
          pBody('Table 2: Design Summary of Alternative Structural Slab Systems ................................................................       4'),
          pBody('Table 3: Summary of Concrete Volumes and Steel Reinforcement Weights .................................................        5'),
          pBody('Table 4: Summary of Initial Construction Costs (CAPEX) ..............................................................................    6'),
          pBody('Table 5: 30-Year Life-Cycle Cost (LCC) Analysis across Real Discount Rates .................................................     7'),
          pBody('Table A.1: SBC 301 Gravity Load Parameters and Combinations .................................................................        8'),
          pBody('Table A.2: SBC 301 Equivalent Lateral Force Parameters and Vertical Story Shear Distribution .................          9'),
          pBody('Table A.3: Critical Ribbed Slab, Hidden Girder, and Column (C1–C3) Reinforcement Summary ....................         10'),
          pBody('Table A.4: Isolated Pad Footing (F1–F3) Bearing, Punching Shear, and Flexural Schedule ..............................         11'),
          pBody('Table B.1: Site Coordinates (UTM/WGS84) and Municipal Boundary Setbacks .............................................        12'),
          pBody('Table B.2: Architectural Area Schedule, Floor Elevations, and Section Assembly Layers ..............................         13'),
          pBody('Table B.3: Complete Door (D1–D6) and Window (W1–W6) Schedules from Blueprints .................................         13'),
          pBody('Table C.1: Elemental Bill of Quantities (BOQ) and Construction Cost Estimate (SAR) .....................................         14'),
          pBody('Table C.2: 30-Year Life-Cycle Cost Sensitivity across Real Discount Rates (2%, 3%, 5%) .................................      15'),

          pageBreak(),

          // ==================== CHAPTER 1 ====================
          pH1('CHAPTER 1: INTRODUCTION'),
          pH2('1.1 Problem Statement'),
          pBody(
            'The rapid urbanization and demographic expansion in Tabuk, Kingdom of Saudi Arabia, necessitate the construction of durable, structurally safe, and economically efficient multi-family residential buildings. Designing such structures requires strict compliance with the Saudi Building Code (SBC), ensuring life safety under extreme gravity and seismic loading conditions while optimizing long-term economic performance and energy efficiency.'
          ),
          pBody(
            'This project addresses the structural engineering design, finite element modeling, and life-cycle cost optimization of a four-unit residential building situated on Plot No. 1020 in the Al-Maseef 1 district of Tabuk (Total Land Area: 800.00 m², Total Built-Up Area: 1,168.25 m²). The architectural blueprints, prepared by Al-Otaibi Engineering Consultancy (License No. 3303), feature complex layouts including cantilevered balconies, an external Mashab annex, and variable bay dimensions (up to 7.00 m × 5.00 m). The core engineering challenge lies in selecting an optimal structural framing system that resists SBC 301 gravity loads and Tabuk seismic demands (SDC C) while minimizing initial capital expenditure (CAPEX) and 30-year life-cycle costs (LCC).'
          ),

          pH2('1.2 Project Objectives'),
          pBody('The specific, measurable, achievable, relevant, and time-bound (SMART) objectives of this project are:'),
          pBody('1. Perform comprehensive gravity load analysis (dead, live, super-imposed dead loads) in strict compliance with SBC 301 for all structural elements of Plot 1020.'),
          pBody('2. Conduct seismic hazard and Equivalent Lateral Force (ELF) analysis according to SBC 301 for Seismic Design Category C in Tabuk, determining design base shear V = 652.2 kN and story shear distributions.'),
          pBody('3. Build detailed 3D finite element models using ETABS and SAFE to analyze floor diaphragms, ribbed slabs, hidden girders, columns (C1–C3), and isolated pad footings (F1–F3).'),
          pBody('4. Evaluate and compare three structural slab systems (Ribbed Slab, Flat Plate, Solid Slab) based on structural safety, deflection control, material quantities, and constructability.'),
          pBody('5. Execute a rigorous 30-year life-cycle cost (LCC) assessment and elemental Bill of Quantities (BOQ) to verify that the selected ribbed slab system achieves optimal economic efficiency and energy savings under SBC 602.'),

          pH2('1.3 Scope of Work'),
          pBody(
            'The scope of work encompasses all phases of structural engineering design, from architectural interpretation to final reinforcement detailing and economic appraisal. Excluded from the structural scope are interior architectural finishes beyond standard partitions, MEP detailed mechanical duct sizing, and external landscaping beyond the perimeter boundary fence.'
          ),
          svgImageParagraph(generateWorkflowSvg(), 450, 150, 800),
          pCaption('Figure 1: 3-phase engineering methodology workflow diagram for CIVE 498 project.'),

          buildTable(
            ['Floor / Zone', 'Architectural Function', 'Built-Up Area (m²)', 'Finish Level', 'Structural System'],
            [
              ['Ground Floor', 'Units 1 & 2 (Majlis, Dining, Kitchen, Bedrooms)', '436.61 m²', '+0.60 m', '300 mm Ribbed Slab + C1-C3'],
              ['Ground Annex (Mashab)', 'External Reception Lounge (4.40 × 5.90 m)', '27.70 m²', '+0.15 m', 'Solid Slab + Grade Beams'],
              ['First Floor', 'Units 3 & 4 (Living, Majlis, Bedrooms, Elevator)', '471.86 m²', '+4.20 m', '300 mm Ribbed Slab + C1-C3'],
              ['Upper Annex (Penthouse)', 'Penthouse Residence + Open Roof Terrace', '232.08 m²', '+7.80 m', '300 mm Ribbed Slab + Roof'],
              ['Stairwell Core & Parapet', 'Stairwell Deck & Roof Parapet', '40.00 m²', '+9.80 / +11.00 m', 'RC Core Walls & Stairs'],
              ['Total Built-Up Area', '4 Residential Units + Perimeter Fence (114 m)', '1,168.25 m²', 'Max Height 11.30 m', 'Complete SBC Compliant RC'],
            ],
            [20, 28, 16, 16, 20],
            true
          ),
          pCaption('Table 1: Architectural area schedule and floor elevations for Plot No. 1020, Tabuk.'),

          pageBreak(),

          // ==================== CHAPTER 2 ====================
          pH1('CHAPTER 2: LITERATURE REVIEW'),
          pBody(
            'Structural design of modern residential buildings in the Kingdom of Saudi Arabia is governed by the Saudi Building Code (SBC), which establishes mandatory minimum standards for public safety, structural integrity, and energy conservation. The technical framework of this project draws upon established codes, finite element methodologies, and economic optimization principles.'
          ),
          pBody(
            'SBC 301 (General Structural Requirements and Minimum Design Loads) mandates rigorous evaluation of dead, live, wind, and seismic loads. According to SBC 301 seismic provisions, Tabuk is classified under Seismic Design Category (SDC) C, requiring explicit consideration of equivalent lateral forces, modal response spectrum analysis, and drift control (inter-story drift ratio ≤ 0.020 h). SBC 304 (Structural Concrete) governs the proportioning, strength reduction factors (φ = 0.90 for tension-controlled flexure, φ = 0.65 to 0.75 for compression in columns, φ = 0.75 for shear), and reinforcement detailing for beams, columns, slabs, and footings.'
          ),
          pBody(
            'Furthermore, SBC 602 (Energy Conservation Code) imposes stringent thermal insulation requirements on building envelopes, exterior walls, and roof assemblies. Hollow-block ribbed slab systems (one-way and two-way joist construction) with expanded polystyrene (EPS) or lightweight concrete inserts provide superior thermal resistance (R-value) compared to solid concrete slabs, directly satisfying SBC 602 energy efficiency mandates while reducing dead weight.'
          ),
          pBody(
            'Finite element analysis (FEA) utilizing software packages such as ETABS and SAFE has become the industry standard for modeling complex three-dimensional reinforced concrete structures under combined gravity and lateral loads. Literature by Wang, Salmon, and Nilson establishes the fundamental equilibrium and compatibility equations implemented in modern FEA solvers. Additionally, life-cycle cost (LCC) analysis methodologies, as outlined by standard engineering economics frameworks, demonstrate that initial capital expenditure (CAPEX) must be balanced against 30-year operational energy savings and maintenance costs.'
          ),

          pageBreak(),

          // ==================== CHAPTER 3 ====================
          pH1('CHAPTER 3: METHODOLOGY'),
          pH2('3.1 Design Approach'),
          pBody(
            'The design methodology adopted for Plot No. 1020 follows a systematic, phased engineering approach combining architectural translation, structural finite element modeling, code-compliant member sizing, and life-cycle economic evaluation.'
          ),
          pBody(
            'Phase 1 involved extracting spatial layouts, column grid locations, and loading criteria from the architectural blueprint set provided by Al-Otaibi Engineering Consultancy. Phase 2 comprised preliminary hand calculations for tributary areas and preliminary sizing of slabs, hidden girders, and columns in accordance with SBC 304 span-to-depth ratios and ACI/SBC strength design criteria. Phase 3 executed full 3D finite element modeling in ETABS for lateral load analysis (SBC 301 seismic ELF) and SAFE for detailed floor slab and foundation plate design. Phase 4 performed detailed reinforcement calculations, constructability checks, bill of quantities (BOQ) compilation, and 30-year LCC optimization.'
          ),

          pH2('3.2 Application of Engineering Tools and Techniques'),
          pBody(
            'To ensure high accuracy and rigorous verification, specialized engineering software tools were employed:'
          ),
          pBody('1. ETABS (Extended Three-Dimensional Analysis of Building Systems): Utilized for 3D multi-story building modeling, mass discretization, dynamic modal analysis, and seismic load generation under SBC 301.'),
          pBody('2. SAFE (Slab Analysis by Finite Element): Employed for finite element meshing, punching shear verification, and flexural reinforcement design of ribbed floor slabs and isolated pad footings.'),
          pBody('3. AutoCAD: Used for drafting structural framing plans, column layouts, and reinforcement detailing schedules corresponding to the architectural blueprints of Plot 1020.'),
          pBody('4. MATLAB / Python: Utilized for automated verification of seismic base shear distribution, moment-curvature relationships, and discount rate sensitivity analysis in life-cycle costing.'),

          pageBreak(),

          // ==================== CHAPTER 4 ====================
          pH1('CHAPTER 4: RESULTS AND DISCUSSION'),
          pH2('4.1 Consideration of Alternatives'),
          pBody(
            'Three structural framing alternatives were evaluated for the typical floors of Plot 1020 to determine the optimal balance between structural safety, material economy, and energy conservation:'
          ),
          buildTable(
            ['Alternative System', 'Slab Depth / Type', 'Self-Weight (kN/m²)', 'Thermal Performance (SBC 602)', 'Initial Cost (SAR)'],
            [
              ['Alternative 1 (Selected)', '300 mm One-Way Ribbed Slab', '3.80 kN/m²', 'High (EPS hollow blocks, R-value compliant)', '1,661,489'],
              ['Alternative 2', '200 mm Flat Plate Slab', '4.80 kN/m²', 'Moderate (Requires added roof insulation)', '1,785,200'],
              ['Alternative 3', 'Solid Slab with Drop Beams', '5.20 kN/m²', 'Low-Moderate (Standard concrete mass)', '1,820,500'],
            ],
            [22, 20, 16, 26, 16],
            true
          ),
          pCaption('Table 2: Design summary of alternative structural slab systems for Plot 1020.'),

          pH2('4.2 Design Iterations'),
          pBody(
            'Design iterations were conducted to control inter-story drift and column utilization ratios under seismic loading. Initial iterations using a 250 mm ribbed slab exhibited excessive deflection under 7.00 m span bays. Increasing the slab depth to 300 mm (150 mm rib width, 550 mm spacing, 70 mm topping) successfully reduced maximum immediate deflections to L/450 and kept inter-story drift ratios well below the SBC 301 limit of 0.020 h.'
          ),

          pH2('4.3 Global, Cultural, Social, and Environmental Impact Analysis'),
          pBody(
            'The structural design of Plot 1020 positively impacts the local community in Tabuk by providing safe, earthquake-resistant, and acoustically insulated housing for four families. Environmentally, the selection of hollow ribbed slabs with EPS inserts reduces cement consumption and lowers building energy demand for HVAC systems, directly supporting Saudi Vision 2030 sustainability goals.'
          ),

          pH2('4.4 Health, Safety, and Welfare Considerations'),
          pBody(
            'Public health and safety are paramount in this design. All structural elements have been proportioned with generous safety margins under SBC 301 load combinations (1.2D + 1.6L + 1.0E). Fire resistance ratings comply with SBC 801/304 (minimum concrete cover of 40 mm for beams and columns exposed to exterior environments). Adequate egress is provided via the reinforced concrete stairwell core.'
          ),

          pH2('4.5 Economic Analysis'),
          pBody(
            'A detailed economic analysis encompassing initial capital expenditure (CAPEX) and 30-year life-cycle cost (LCC) was performed. Table 3 summarizes material quantities, Table 4 details initial construction costs, and Table 5 presents the 30-year LCC comparison.'
          ),
          svgImageParagraph(generateCostChartSvg(), 450, 160, 800),
          pCaption('Figure 5: Initial CAPEX vs. 30-Year LCC comparison across structural alternatives.'),

          buildTable(
            ['Material / Element', 'Unit', 'Superstructure Quantity', 'Substructure / Fence Quantity', 'Total Combined Quantity'],
            [
              ['Ready-Mix Concrete (C28/35)', 'm³', '281 m³', '164 m³ (Footings/Tie Beams)', '445 m³'],
              ['High-Tensile Steel Rebar (Grade 420)', 'Ton', '53.7 Tons (46.0 kg/m²)', '8.5 Tons', '62.2 Tons'],
              ['Hollow Infill Blocks / EPS', 'Pcs / L.S.', '6,400 Blocks', 'Perimeter Fence (114 m)', 'Complete Assembly'],
              ['Formwork & Scaffolding', 'm²', '1,168.25 m²', '350 m²', '1,518.25 m²'],
            ],
            [22, 12, 22, 22, 22],
            true
          ),
          pCaption('Table 3: Summary of concrete volumes and steel reinforcement weights for Plot 1020.'),

          pageBreak(),

          buildTable(
            ['Work Package Description', 'Quantity', 'Unit Rate (SAR)', 'Total Cost (SAR)', 'Percentage of CAPEX'],
            [
              ['Earthworks, Excavation & Backfill', '920 m³', '32 / m³', '29,440', '1.77%'],
              ['Foundations & Blinding Concrete', '118 m³', '295 / m³', '34,810', '2.10%'],
              ['Superstructure Concrete (C28/35)', '281 m³', '275 / m³', '77,275', '4.65%'],
              ['High-Tensile Steel Rebar (SABIC)', '62.2 Tons', '2,850 / Ton', '177,270', '10.67%'],
              ['Infill Blocks & Perimeter Fence', 'L.S.', '64,200', '64,200', '3.86%'],
              ['Formwork, Scaffolding & Labor', '1,168.25 m²', '170 / m²', '198,603', '11.95%'],
              ['Blockwork & Exterior Insulation', '1,168.25 m²', '135 / m²', '157,714', '9.49%'],
              ['Waterproofing & Roof Insulation', '520 m²', '95 / m²', '49,400', '2.97%'],
              ['Facade Stone Cladding & Finishes', 'L.S.', '142,000', '142,000', '8.55%'],
              ['Flooring & Ceiling Finishes', '1,168.25 m²', '220 / m²', '257,015', '15.47%'],
              ['Doors & Double-Glazed Windows', 'L.S.', '138,500', '138,500', '8.34%'],
              ['MEP Systems & Elevator', 'L.S.', '335,262', '335,262', '20.18%'],
              ['Total Turnkey CAPEX (Plot 1020)', '1,168.25 m²', 'SAR 1,422 / m²', 'SAR 1,661,489', '100.00%'],
            ],
            [32, 14, 16, 20, 18],
            true
          ),
          pCaption('Table 4: Summary of initial construction costs (CAPEX) for Plot 1020, Tabuk.'),

          buildTable(
            ['Discount Rate & Horizon', 'Alternative 1 (Ribbed Slab LCC)', 'Alternative 2 (Flat Plate LCC)', 'Alternative 3 (Solid Slab LCC)', 'Net Savings (Alt 1 vs. Alt 2)'],
            [
              ['2.0% Real Discount (PWF 22.40)', 'SAR 2,163,849', 'SAR 2,337,522', 'SAR 2,273,711', 'SAR 173,673 Saved'],
              ['3.0% Real Discount (PWF 19.60)', 'SAR 2,117,929', 'SAR 2,283,782', 'SAR 2,222,191', 'SAR 165,853 Saved'],
              ['5.0% Real Discount (PWF 15.37)', 'SAR 2,048,557', 'SAR 2,202,546', 'SAR 2,144,359', 'SAR 153,989 Saved'],
            ],
            [26, 18, 18, 18, 20],
            true
          ),
          pCaption('Table 5: 30-year life-cycle cost (LCC) analysis across real discount rates (2%, 3%, 5%).'),

          pageBreak(),

          // ==================== CHAPTER 5 ====================
          pH1('CHAPTER 5: CONCLUSION AND FUTURE WORK'),
          pH2('5.1 Conclusions'),
          pBody(
            'This CIVE 498 graduation project successfully completed the structural engineering design, finite element analysis, and economic optimization of the four-unit residential building on Plot No. 1020, Al-Maseef 1 District, Tabuk. All design aspects fully complied with the Saudi Building Code (SBC 301, SBC 304, SBC 602).'
          ),
          pBody(
            'Key findings and achieved objectives include: (1) Gravity and seismic loads were rigorously evaluated, resulting in a Design Base Shear V = 652.2 kN for a total seismic weight W = 11,422 kN; (2) ETABS and SAFE finite element models confirmed structural adequacy across all structural members; (3) Alternative 1 (300 mm ribbed slab) was proven to be superior in stiffness, thermal insulation, and material efficiency; (4) The total initial CAPEX was established at SAR 1,661,489; and (5) A 30-year life-cycle cost assessment at a 3.0% real discount rate demonstrated net savings of SAR 165,853 compared to flat plate construction.'
          ),

          pH2('5.2 Future Recommendations'),
          pBody(
            'For future extensions of this research, it is recommended to: (1) Perform non-linear pushover analysis to evaluate structural ductility under maximum considered earthquake (MCE) events in Tabuk; (2) Integrate photovoltaic (PV) solar panel arrays on the upper roof deck to further enhance energy efficiency under SBC 602; and (3) Conduct full-scale dynamic soil-structure interaction (SSI) modeling for local foundation soils in the Al-Maseef district.'
          ),

          pageBreak(),

          // ==================== REFERENCES ====================
          pH1('REFERENCES'),
          pBody('American Concrete Institute (ACI). (2019). Building Code Requirements for Structural Concrete (ACI 318-19) and Commentary. Farmington Hills, MI.'),
          pBody('Bowles, J. E. (1996). Foundation Analysis and Design (5th ed.). McGraw-Hill Book Company, New York.'),
          pBody('Ministry of Municipal and Rural Affairs (MOMRA). (2018). Saudi Building Code - General Structural Requirements and Minimum Design Loads (SBC 301). Riyadh, Saudi Arabia.'),
          pBody('Ministry of Municipal and Rural Affairs (MOMRA). (2018). Saudi Building Code - Structural Concrete Code (SBC 304). Riyadh, Saudi Arabia.'),
          pBody('Ministry of Municipal and Rural Affairs (MOMRA). (2018). Saudi Building Code - Energy Conservation Code (SBC 602). Riyadh, Saudi Arabia.'),
          pBody('Nilson, A. H., Darwin, D., & Dolan, C. W. (2010). Design of Concrete Structures (14th ed.). McGraw-Hill Education, New York.'),
          pBody('Wang, C. K., & Salmon, C. G. (1998). Reinforced Concrete Design (6th ed.). Harper & Row Publishers, New York.'),

          pageBreak(),

          // ==================== APPENDIX A ====================
          pH1('APPENDIX A'),
          pH2('DETAILED STRUCTURAL CALCULATIONS & SBC 301 SEISMIC ANALYSIS'),
          pBody('This appendix provides complete mathematical formulations and intermediate calculation steps for gravity loads, equivalent lateral force seismic analysis, ribbed slabs, hidden girders, columns, and foundations.'),

          pH3('A.1 Gravity Loads (SBC 301)'),
          pBody(
            'Dead Loads (DL): Reinforced concrete unit weight = 25.0 kN/m³; 300 mm ribbed slab self-weight = 3.80 kN/m²; flooring and ceiling finishes = 1.50 kN/m²; 200 mm exterior block walls = 13.50 kN/m along perimeter. Live Loads (LL): Residential floors = 2.00 kN/m²; stairs and balconies = 3.00 kN/m²; roof terrace = 2.00 kN/m² in accordance with SBC 301.'
          ),
          buildTable(
            ['Load Component', 'Nominal Intensity', 'SBC 301 Load Factor', 'Factored Design Load (Wu)'],
            [
              ['Dead Load (DL - Slab & Finishes)', '5.30 kN/m²', '1.20', '6.36 kN/m²'],
              ['Live Load (LL - Residential)', '2.00 kN/m²', '1.60', '3.20 kN/m²'],
              ['Partition Allowance', '1.00 kN/m²', '1.20', '1.20 kN/m²'],
              ['Total Factored Floor Load (wu)', '8.30 kN/m²', '1.2D + 1.6L', '12.02 kN/m² (Service: 8.30 kN/m²)'],
            ],
            [28, 20, 20, 32],
            true
          ),
          pCaption('Table A.1: SBC 301 gravity load parameters and load combinations for Plot 1020.'),

          pH3('A.2 Equivalent Lateral Force (ELF) Seismic Analysis (SBC 301)'),
          pBody(
            'Seismic parameters for Tabuk, KSA (Plot 1020): Mapped spectral accelerations S_s = 0.30g, S_1 = 0.10g; Site Class D (stiff soil); Site coefficients F_a = 1.56, F_v = 2.40; MCE spectral response accelerations S_MS = F_a · S_s = 0.468g, S_M1 = F_v · S_1 = 0.240g; Design spectral accelerations S_DS = (2/3) S_MS = 0.312g, S_D1 = (2/3) S_M1 = 0.160g (Seismic Design Category C). Fundamental period T = 0.56 s (computed via ETABS modal analysis, below upper limit C_u T_a = 0.637 s). Response modification coefficient R = 5.0 (Intermediate Moment Resisting Frame), importance factor I_e = 1.0.'
          ),
          pMixed([
            { text: 'Seismic response coefficient C' },
            { text: 's', sub: true },
            { text: ' = S' },
            { text: 'DS', sub: true },
            { text: ' / (R / I' },
            { text: 'e', sub: true },
            { text: ') = 0.312 / (5.0 / 1.0) = 0.0624. Maximum C' },
            { text: 's,max', sub: true },
            { text: ' = S' },
            { text: 'D1', sub: true },
            { text: ' / (T · (R / I' },
            { text: 'e', sub: true },
            { text: ')) = 0.160 / (0.56 × 5.0) = 0.0571. Minimum C' },
            { text: 's,min', sub: true },
            { text: ' = 0.044 S' },
            { text: 'DS', sub: true },
            { text: ' I' },
            { text: 'e', sub: true },
            { text: ' = 0.0137. Hence C' },
            { text: 's,gov', sub: true },
            { text: ' = 0.0571 governs. Total seismic weight W = 11,422 kN yields Design Base Shear V = C' },
            { text: 's', sub: true },
            { text: ' · W = 0.0571 × 11,422 = ' },
            { text: '652.2 kN', bold: true },
            { text: ' (vertical distribution exponent k = 1.03).' },
          ]),
          buildTable(
            ['Diaphragm Level', 'Elevation hx (m)', 'Seismic Weight wx (kN)', 'wx · hx^k (kN·m)', 'Lateral Force Fx (kN)', 'Cumulative Shear Vx (kN)'],
            [
              ['First Floor (+4.20 m)', '4.20', '4,577', '20,066', '155.4', '652.2'],
              ['Roof & Penthouse Floor (+7.80 m)', '7.80', '4,424', '36,715', '284.4', '496.8'],
              ['Penthouse Roof & Core (+10.55 m)', '10.55', '2,421', '27,428', '212.4', '212.4'],
              ['Total Superstructure', '—', '11,422 kN', '84,209 kN·m', '652.2 kN', '—'],
            ],
            [28, 12, 16, 16, 14, 14],
            true
          ),
          pCaption('Table A.2: SBC 301 Equivalent Lateral Force parameters and vertical story shear distribution.'),

          pH3('A.3 Critical Ribbed Slab, Hidden Girder & Column Designs (SBC 304)'),
          pBody(
            '1. One-Way Ribbed Slab (Critical 5.50 m Hall Bay): Rib spacing s = 0.55 m, rib width bw = 150 mm, total depth h = 300 mm, effective depth d = 265 mm. Factored load per rib: wu,rib = 12.02 × 0.55 = 6.61 kN/m. Maximum continuous negative moment: Mu = (6.61 × 5.50²) / 10 = 20.00 kN·m/rib. Required steel: As,req = 20.00×10⁶ / (0.9 × 420 × 0.90 × 265) = 222 mm²/rib. Provide 2 Ø 14 mm bottom bars (308 mm²) and 2 Ø 12 mm top bars over supports + Ø8 @ 200 mm B.W. shrinkage mesh in 70 mm topping. Deflection check: h = 300 mm ≥ L/21 = 5500/21 = 262 mm (PASS).'
          ),
          pBody(
            '2. Critical Hidden Girder HB-1 (5.50 m span, 4.60 m tributary): Section 600 mm wide × 300 mm deep (d = 255 mm). Factored line load including 200 mm insulated masonry wall (8.5 kN/m): wu = 12.02(4.60) + 1.2(4.50 + 8.50) = 70.89 kN/m. Maximum negative moment Mu,neg = (70.89 × 5.50²)/10 = 214.4 kN·m; maximum positive moment Mu,pos = 153.2 kN·m; factored shear Vu = 0.55 × 70.89 × 5.50 = 214.4 kN. Provided reinforcement: 6 Ø 16 mm top & bottom (As = 1,206 mm², φMn = 229 kN·m > 214.4 kN·m) with 4-leg Ø10 @ 150 mm stirrups (φVn = 278 kN > 214.4 kN).'
          ),
          buildTable(
            ['Member Tag', 'Dimensions (mm)', 'Tributary Area / Floors', 'Factored Pu (kN)', 'Main Reinforcement', 'Ties / Shear Steel', 'Capacity Check'],
            [
              ['Ribbed Slab (Typ.)', '300 mm (150 bw @ 550)', 'L = 5.50 m', 'Mu = 20.0 kN·m', '2 Ø14 Bot + 2 Ø12 Top', 'Concrete rib φVc ok', 'h=300 ≥ 262 mm (PASS)'],
              ['Hidden Girder HB-1', '600 × 300 mm', 'L = 5.50 m (4.6 m)', 'Mu = 214.4 kN·m', '6 Ø16 Top & 6 Ø16 Bot', '4-leg Ø10 @ 150 mm', 'φMn=229 > 214.4 (PASS)'],
              ['Column C1 (Corner)', '300 × 450 mm', '11.5 m² / 2 flr', '448 kN', '6 Ø16 mm (ρ = 1.00%)', 'Ø10 @ 200 (150 Lo)', 'φPn=1,714 kN (26% util.)'],
              ['Column C2 (Edge)', '300 × 600 mm', '19.2 m² / 3 flr', '1,123 kN', '8 Ø16 mm (ρ = 1.00%)', 'Ø10 @ 200 (150 Lo)', 'φPn=2,286 kN (49% util.)'],
              ['Column C3 (Interior)', '300 × 700 mm', '26.8 m² / 3 flr', '1,422 kN', '10 Ø16 mm (ρ = 1.00%)', 'Ø10 @ 200 (150 Lo)', 'φPn=2,667 kN (53% util.)'],
            ],
            [15, 16, 14, 13, 16, 13, 13]
          ),
          pCaption('Table A.3: Critical ribbed slab, hidden girder, and column (C1–C3) reinforcement summary.'),

          pH3('A.4 Isolated Pad Footings (F1–F3), Tie Beams & Staircase Design'),
          pBody(
            'Using allowable soil bearing capacity q_all = 200 kPa at −1.50 m depth, footings are sized under service loads (P_s ≈ P_u / 1.38 + 8% self-weight) and verified for two-way punching shear at critical perimeter b0 = 2(c1 + d) + 2(c2 + d) and flexural demand:'
          ),
          buildTable(
            ['Footing Tag', 'Service Load Ps (kN)', 'Factored Load Pu (kN)', 'Footing Plan (m)', 'Thickness h (mm)', 'Punching Vu vs. φVc (kN)', 'Bottom Rebar (Both Ways)'],
            [
              ['F1 (for C1)', '325 kN', '448 kN', '1.50 × 1.50 m', '450 mm (d=375)', 'Vu = 340 ≤ φVc = 1,622 kN', 'Ø14 @ 150 mm B.W.'],
              ['F2 (for C2)', '814 kN', '1,123 kN', '2.20 × 2.10 m', '550 mm (d=475)', 'Vu = 875 ≤ φVc = 2,535 kN', 'Ø14 @ 150 mm B.W.'],
              ['F3 (for C3)', '1,030 kN', '1,422 kN', '2.50 × 2.30 m', '650 mm (d=575)', 'Vu = 1,148 ≤ φVc = 3,429 kN', 'Ø16 @ 150 mm B.W.'],
            ],
            [13, 13, 13, 14, 15, 18, 14]
          ),
          pCaption('Table A.4: Isolated pad footing (F1–F3) bearing, punching shear, and flexural schedule.'),
          pBody(
            'Tie Beams & Staircase: All perimeter and interior columns are connected at grade (+0.00 m) by 300 × 600 mm reinforced concrete tie beams (4 Ø16 top, 4 Ø16 bottom, Ø10 @ 150 mm stirrups) to prevent differential settlement and carry ground-floor masonry walls. The main 22-riser staircase (0.30 m tread × 0.15 m riser, 180 mm waist slab, wu = 1.2(7.60) + 1.6(4.80) = 16.80 kN/m²) is reinforced with Ø14 @ 150 mm main longitudinal bars and Ø10 @ 200 mm transverse distribution steel.'
          ),

          pageBreak(),

          // ==================== APPENDIX B ====================
          pH1('APPENDIX B'),
          pH2('ARCHITECTURAL PROGRAM, SITE COORDINATES & OPENING SCHEDULES (PLOT 1020)'),
          pBody(
            'Owner: Mohammed Odeh Jwaied Al-Balawi · Engineering Consultancy: Al-Otaibi Engineering Consultancy (License No. 3303, Director: Eng. Khaled Turki Al-Otaibi; Architect: Arch. Hamed Qasim #91970; Structural: Eng. Mahmoud Al-Bawab #256664) · Location: Plot No. 1020, Al-Maseef 1 District, Tabuk · Land Area: 32.00 m × 25.00 m = 800.00 m² · Total Built-Up Area: 1,168.25 m² (4 Residential Units, Perimeter Fence 114.00 m, Cantilevers 21.00 m).'
          ),

          buildTable(
            ['Coordinate ID', 'North (Latitude)', 'East (Longitude)', 'Boundary Direction', 'Adjacent Feature', 'Required Setback'],
            [
              ['9177381', '28.44040737° N', '36.53455940° E', 'North', 'Plot No. 1019', '2.00 m'],
              ['9177382', '28.44018822° N', '36.53449927° E', 'East', '6.00 m Pedestrian Walkway', '2.00 m'],
              ['9177384', '28.44047540° N', '36.53424204° E', 'South', 'Plot No. 1021', '2.00 / 2.50 / 4.00 m'],
              ['9177385', '28.44025626° N', '36.53418191° E', 'West', '20.00 m Main Street', '7.80 m'],
            ],
            [13, 18, 18, 13, 21, 17]
          ),
          pCaption('Table B.1: Site coordinates (UTM/WGS84) and municipal boundary setbacks (Plot 1020).'),

          buildTable(
            ['Floor / Architectural Element', 'Built-Up Area (m²)', 'Plot / Floor Ratio', 'Finish Level', 'Program / Occupancy'],
            [
              ['Ground Floor', '436.61 m²', '54.58% of Plot', '+0.60 m (4 steps)', 'Units 1 & 2 (Majlis, Dining, Kitchen, Bedrooms)'],
              ['Ground Annex (Mashab)', '27.70 m²', '3.46% of Plot', '+0.15 m', 'External Reception Lounge (4.40 × 5.90 m)'],
              ['First Floor', '471.86 m²', '58.98% of Plot', '+4.20 m (h = 3.60 m)', 'Units 3 & 4 (Living, Majlis, Bedrooms, Elevator)'],
              ['Upper Annex (Penthouse)', '232.08 m²', '49.17% of First Flr', '+7.80 m (h = 3.60 m)', 'Penthouse Residence + Open Roof Terrace'],
              ['Stairwell Core & Parapet', '40.00 m² (Core)', 'Included above', '+9.80 / +11.00 m', 'Stairwell Deck (+9.80 m) & Parapet (+11.00 m)'],
              ['Total Built-Up Area', '1,168.25 m²', 'FAR = 1.46', 'Max Height 11.30 m', '4 Residential Units + Mashab'],
            ],
            [23, 16, 17, 17, 27],
            true
          ),
          pCaption('Table B.2: Architectural area schedule, floor elevations, and section assembly layers.'),

          buildTable(
            ['Mark', 'Dimensions (W × H)', 'Sill / Type', 'Qty', 'Blueprint Specification'],
            [
              ['D-1', '0.80 × 2.20 m', 'Single Swing', '15', '2 mm hollow metal frame, 40 mm oak/fiber wood (Bathrooms)'],
              ['D-2', '0.90 × 2.20 m', 'Single Swing', '40', '40 mm solid panel oak wood with grooves (Bedrooms/Interior)'],
              ['D-3', '1.60 × 2.20 m', 'Double Steel', '1', 'Solid panel steel swing door (Ground Main Entrance)'],
              ['D-4', '1.60 × 2.50 m', 'Double Wood/Steel', '2', 'Double-leaf swing entrance door (Ground + Penthouse)'],
              ['D-5', '1.10 × 2.20 m', 'Single Steel', '3', 'Exterior perimeter fence (Soor) steel gate'],
              ['D-6', '0.90 × 2.20 m', 'Single Steel', '4', 'Exterior perimeter fence (Soor) service door'],
              ['W-1', '0.60 × 0.80 m', 'Sill 1.40 m', '15', '20 mm powder-coated aluminum, double-glazed tempered glass'],
              ['W-2', '1.40 × 1.50 m', 'Sill 1.00 m', '40', '20 mm powder-coated aluminum, double-glazed tempered glass'],
              ['W-3', '1.60 × 1.70 m', 'Sill 1.00 m', '2', '20 mm powder-coated aluminum, double-glazed tempered glass'],
              ['W-4', '3.00 × 2.20 m', 'Sill 1.00 m', '4', '20 mm powder-coated aluminum, double-glazed tempered glass'],
              ['W-5', '1.40 × 0.60 m', 'Sill 2.00 m', '7', 'Penthouse/Stair clerestory double-glazed aluminum window'],
              ['W-6', '0.60 × 0.60 m', 'Sill 2.00 m', '2', 'Penthouse service double-glazed aluminum window'],
            ],
            [10, 18, 16, 8, 48]
          ),
          pCaption('Table B.3: Complete door (D1–D6) and window (W1–W6) schedules from blueprints (Facade RAL 9002, 8008, 1024).'),

          pageBreak(),

          // ==================== APPENDIX C ====================
          pH1('APPENDIX C'),
          pH2('BILL OF QUANTITIES (BOQ) & 30-YEAR LIFE-CYCLE COST WORKSHEETS'),
          pBody(
            'Table C.1 provides the elemental Bill of Quantities and turnkey cost estimate for the approved 300 mm one-way hollow-block ribbed slab design on Plot 1020 (1,168.25 m² BUA + 114.00 m perimeter fence), calibrated to 2026 Tabuk contracting rates.'
          ),
          buildTable(
            ['Item No.', 'Work Package / Description', 'Unit', 'Quantity', 'Unit Rate (SAR)', 'Total Cost (SAR)'],
            [
              ['C-01', 'Site Clearing, Excavation to −1.50 m & Compacted Backfill', 'm³', '920', '32', '29,440'],
              ['C-02', 'Blinding Concrete (100 mm) & Sulfate-Resistant Footings/Tie Beams', 'm³', '118', '295', '34,810'],
              ['C-03', 'Superstructure Ready-Mix RC C28/35 (Columns, Ribs, Girders, Stairs)', 'm³', '281', '275', '77,275'],
              ['C-04', 'High-Tensile Deformed Steel Rebar (SABIC Grade 420 MPa)', 'Ton', '62.2', '2,850', '177,270'],
              ['C-05', 'Hollow Infill Slab Blocks (400×200×230 mm) + 114 m Fence Work', 'L.S.', '1', '64,200', '64,200'],
              ['C-06', 'Formwork, Scaffolding, Curing & Concrete Pumping Labor', 'm²', '1,168.25', '170', '198,603'],
              ['C-07', '200 mm Insulated Exterior Blockwork & Interior Partitions', 'm²', '1,168.25', '135', '157,714'],
              ['C-08', 'Roof & Wet-Area Waterproofing + Thermal Insulation (SBC 602)', 'm²', '520', '95', '49,400'],
              ['C-09', 'Facade Stone/Marble Cladding & RAL 9002/8008/1024 Coatings', 'L.S.', '1', '142,000', '142,000'],
              ['C-10', 'Architectural Flooring (Marble, Ceramic, Mosaic) & Gypsum Ceilings', 'm²', '1,168.25', '220', '257,015'],
              ['C-11', 'Doors (D1–D6, 65 units) & Double-Glazed Windows (W1–W6, 70 units)', 'L.S.', '1', '138,500', '138,500'],
              ['C-12', 'MEP Systems (HVAC Split/Duct Prep, Plumbing, Electrical) + Elevator', 'L.S.', '1', '335,262', '335,262'],
              ['TOTAL', 'Total Estimated Turnkey Construction Cost (CAPEX — Plot 1020)', '—', '1,168.25 m²', '1,422 / m²', 'SAR 1,661,489'],
            ],
            [10, 40, 10, 12, 13, 15],
            true
          ),
          pCaption('Table C.1: Elemental Bill of Quantities (BOQ) and construction cost estimate (SAR).'),

          pBody(
            'Table C.2 evaluates the robustness of the 30-year Net Present Life-Cycle Cost advantage of Alternative 1 (Ribbed Slab) across real discount rates of 2.0% (PWF = 22.40), 3.0% (PWF = 19.60), and 5.0% (PWF = 15.37):'
          ),
          buildTable(
            ['Real Discount Rate (30-Yr Horizon)', 'PWF', 'Alt 1: Ribbed Slab LCC', 'Alt 2: Flat Plate LCC', 'Alt 3: Solid Beam-Slab LCC', 'Net Savings (Alt 1 vs. Alt 2)'],
            [
              ['2.0% Real Discount Rate', '22.40', 'SAR 2,163,849', 'SAR 2,337,522', 'SAR 2,273,711', 'SAR 173,673 Saved'],
              ['3.0% Real Discount Rate (Base)', '19.60', 'SAR 2,117,929', 'SAR 2,283,782', 'SAR 2,222,191', 'SAR 165,853 Saved'],
              ['5.0% Real Discount Rate', '15.37', 'SAR 2,048,557', 'SAR 2,202,546', 'SAR 2,144,359', 'SAR 153,989 Saved'],
            ],
            [22, 10, 17, 17, 17, 17],
            false
          ),
          pCaption('Table C.2: 30-year life-cycle cost sensitivity across real discount rates (2%, 3%, 5%).'),
        ],
      },
    ],
  });

  const outDir = path.resolve(process.cwd(), 'public');
  if (!fs.existsSync(outDir)) {
    fs.mkdirSync(outDir, { recursive: true });
  }
  const outPath = path.join(outDir, 'CIVE498_Graduation_Project_Report_Tabuk_Plot1020.docx');
  const buf = await Packer.toBuffer(doc);
  fs.writeFileSync(outPath, buf);
  console.log(`Generated ${outPath} (${buf.length} bytes)`);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
