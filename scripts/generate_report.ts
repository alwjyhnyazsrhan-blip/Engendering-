import fs from 'fs';
import path from 'path';
import { execSync } from 'child_process';
import { Resvg } from '@resvg/resvg-js';
import {
  AlignmentType,
  BorderStyle,
  Document,
  Footer,
  Header,
  HeadingLevel,
  ImageRun,
  NumberFormat,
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
const SZ_TBL = 19; // 9.5 pt
const SZ_CAP = 20; // 10 pt

function svgToPngBuffer(svgString: string, widthPx = 1600): Buffer {
  const resvg = new Resvg(svgString, {
    fitTo: { mode: 'width', value: widthPx },
  });
  const rendered = resvg.render();
  return rendered.asPng();
}

function svgImageParagraph(svgXml: string, widthPt: number, heightPt: number, widthPx = 1600): Paragraph {
  const pngBuf = svgToPngBuffer(svgXml, widthPx);
  return new Paragraph({
    alignment: AlignmentType.CENTER,
    spacing: { before: 80, after: 60 },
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
    line?: number;
  }
): Paragraph {
  return new Paragraph({
    alignment: opts?.align ?? AlignmentType.JUSTIFIED,
    spacing: {
      before: opts?.spaceBefore ?? 0,
      after: opts?.spaceAfter ?? 110,
      line: opts?.line ?? 330, // 1.4-1.5 line spacing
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

function pTocLine(title: string, pageNum: string, isBold = false): Paragraph {
  return new Paragraph({
    alignment: AlignmentType.BOTH,
    spacing: { before: 10, after: 30, line: 240 },
    children: [
      new TextRun({
        text: title,
        font: FONT,
        size: SZ_BODY,
        bold: isBold,
      }),
      new TextRun({
        text: ' ' + '.'.repeat(Math.max(2, 85 - title.length)) + ' ',
        font: FONT,
        size: SZ_BODY,
        color: '666666',
      }),
      new TextRun({
        text: pageNum,
        font: FONT,
        size: SZ_BODY,
        bold: isBold,
      }),
    ],
  });
}

function pMixed(
  runs: Array<{ text: string; bold?: boolean; italic?: boolean; sub?: boolean; sup?: boolean }>,
  align: (typeof AlignmentType)[keyof typeof AlignmentType] = AlignmentType.JUSTIFIED,
  spaceAfter = 110
): Paragraph {
  return new Paragraph({
    alignment: align,
    spacing: { after: spaceAfter, line: 330 },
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
    spacing: { before: 80, after: 160 },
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
    spacing: { before: 140, after: 70 },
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
    spacing: { before: 120, after: 60 },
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
    spacing: { before: 40, after: 100 },
    children: [
      new TextRun({
        text,
        font: FONT,
        size: SZ_CAP,
        italics: true,
        color: '333333',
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

function buildTable(headers: string[], rows: string[][], colWidths: number[], isHeaderDark = true, padY = 60): Table {
  const headerCells = headers.map(
    (h, idx) =>
      new TableCell({
        width: { size: colWidths[idx], type: WidthType.PERCENTAGE },
        shading: {
          fill: isHeaderDark ? '1E3A8A' : 'F3F4F6',
          type: ShadingType.CLEAR,
          color: 'auto',
        },
        margins: { top: padY + 20, bottom: padY + 20, left: 100, right: 100 },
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
              margins: { top: padY, bottom: padY, left: 80, right: 80 },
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

// ==================== HIGH-DEFINITION VECTOR GRAPHIC GENERATORS ====================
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
  return `<svg xmlns="http://www.w3.org/2000/svg" width="900" height="230" viewBox="0 0 900 230">
    <rect width="900" height="230" fill="#F8FAFC" rx="8" stroke="#E2E8F0" stroke-width="1.5"/>
    
    <!-- Step 1 -->
    <rect x="30" y="20" width="250" height="85" rx="6" fill="#1E3A8A"/>
    <text x="155" y="50" font-family="Times New Roman" font-size="15" font-weight="bold" fill="#FFFFFF" text-anchor="middle">1. Architectural Analysis</text>
    <text x="155" y="72" font-family="Times New Roman" font-size="12.5" fill="#E2E8F0" text-anchor="middle">Plot 1020 · Al-Maseef 1 · Tabuk</text>
    <text x="155" y="90" font-family="Times New Roman" font-size="11.5" fill="#93C5FD" text-anchor="middle">BUA: 1,168.25 m² · Height: 11.30 m</text>
    
    <!-- Arrow 1 to 2 -->
    <path d="M 290 62 L 325 62" stroke="#475569" stroke-width="3" marker-end="url(#arrowhead)"/>

    <!-- Step 2 -->
    <rect x="330" y="20" width="250" height="85" rx="6" fill="#0D9488"/>
    <text x="455" y="50" font-family="Times New Roman" font-size="15" font-weight="bold" fill="#FFFFFF" text-anchor="middle">2. SBC 301/304 Modeling</text>
    <text x="455" y="72" font-family="Times New Roman" font-size="12.5" fill="#CCFBF1" text-anchor="middle">ETABS &amp; SAFE FEM Analysis</text>
    <text x="455" y="90" font-family="Times New Roman" font-size="11.5" fill="#99F6E4" text-anchor="middle">SDC C · V = 652.2 kN · W = 11,422 kN</text>

    <!-- Arrow 2 to 3 -->
    <path d="M 590 62 L 625 62" stroke="#475569" stroke-width="3" marker-end="url(#arrowhead)"/>

    <!-- Step 3 -->
    <rect x="630" y="20" width="240" height="85" rx="6" fill="#B45309"/>
    <text x="750" y="50" font-family="Times New Roman" font-size="15" font-weight="bold" fill="#FFFFFF" text-anchor="middle">3. Optimization &amp; LCC</text>
    <text x="750" y="72" font-family="Times New Roman" font-size="12.5" fill="#FEF3C7" text-anchor="middle">300 mm Ribbed vs. Flat Plate</text>
    <text x="750" y="90" font-family="Times New Roman" font-size="11.5" fill="#FDE68A" text-anchor="middle">30-Yr Savings: SAR 165,853</text>

    <!-- Final Integration Banner -->
    <rect x="30" y="125" width="840" height="80" rx="6" fill="#FFFFFF" stroke="#CBD5E1" stroke-width="2"/>
    <text x="450" y="155" font-family="Times New Roman" font-size="15" font-weight="bold" fill="#1E293B" text-anchor="middle">Integrated Deliverable: Final Submission-Ready CIVE 498 Graduation Report</text>
    <text x="450" y="182" font-family="Times New Roman" font-size="13" fill="#475569" text-anchor="middle">Kingdom of Saudi Arabia · Saudi Building Code (SBC 301 / 304 / 602) · Zero Defect Compliance</text>
    
    <defs>
      <marker id="arrowhead" markerWidth="10" markerHeight="10" refX="7" refY="3.5" orient="auto">
        <polygon points="0 0, 8 3.5, 0 7" fill="#475569"/>
      </marker>
    </defs>
  </svg>`;
}

function generateResponseSpectrumSvg(): string {
  return `<svg xmlns="http://www.w3.org/2000/svg" width="900" height="260" viewBox="0 0 900 260">
    <rect width="900" height="260" fill="#FFFFFF" rx="8" stroke="#E2E8F0" stroke-width="1.5"/>
    <text x="450" y="25" font-family="Times New Roman" font-size="14.5" font-weight="bold" fill="#1E3A8A" text-anchor="middle">SBC 301 Design Response Spectrum Curve — Tabuk, KSA (Site Class D, SDC C)</text>
    
    <!-- Axes -->
    <line x1="100" y1="210" x2="840" y2="210" stroke="#334155" stroke-width="2"/>
    <line x1="100" y1="210" x2="100" y2="45" stroke="#334155" stroke-width="2"/>

    <!-- Y-Axis Labels -->
    <text x="90" y="214" font-family="Times New Roman" font-size="11" fill="#475569" text-anchor="end">0.00</text>
    <text x="90" y="160" font-family="Times New Roman" font-size="11" fill="#475569" text-anchor="end">0.10g</text>
    <text x="90" y="110" font-family="Times New Roman" font-size="11" fill="#475569" text-anchor="end">0.20g</text>
    <text x="90" y="65" font-family="Times New Roman" font-size="11" font-weight="bold" fill="#0D9488" text-anchor="end">SDS = 0.312g</text>

    <!-- Grid lines -->
    <line x1="100" y1="160" x2="840" y2="160" stroke="#F1F5F9" stroke-width="1"/>
    <line x1="100" y1="110" x2="840" y2="110" stroke="#F1F5F9" stroke-width="1"/>
    <line x1="100" y1="65" x2="840" y2="65" stroke="#E2E8F0" stroke-dasharray="4,4" stroke-width="1.5"/>

    <!-- X-Axis Labels -->
    <text x="100" y="228" font-family="Times New Roman" font-size="11" fill="#475569" text-anchor="middle">0.0</text>
    <text x="160" y="228" font-family="Times New Roman" font-size="11" font-weight="bold" fill="#1E3A8A" text-anchor="middle">T0=0.10s</text>
    <text x="406" y="228" font-family="Times New Roman" font-size="11" font-weight="bold" fill="#1E3A8A" text-anchor="middle">Ts=0.51s</text>
    <text x="440" y="250" font-family="Times New Roman" font-size="11.5" font-weight="bold" fill="#DC2626" text-anchor="middle">T = 0.56s (Building)</text>
    <text x="550" y="228" font-family="Times New Roman" font-size="11" fill="#475569" text-anchor="middle">1.0s</text>
    <text x="700" y="228" font-family="Times New Roman" font-size="11" fill="#475569" text-anchor="middle">2.0s</text>
    <text x="830" y="228" font-family="Times New Roman" font-size="11" fill="#475569" text-anchor="middle">3.0s</text>

    <!-- Spectrum Curve -->
    <path d="M 100 150 L 160 65 L 406 65 C 480 95, 600 145, 830 180" fill="none" stroke="#0D9488" stroke-width="3"/>
    
    <!-- Building Fundamental Period Indicator -->
    <line x1="436" y1="210" x2="436" y2="78" stroke="#DC2626" stroke-width="1.5" stroke-dasharray="3,3"/>
    <circle cx="436" cy="78" r="4" fill="#DC2626"/>
    <text x="448" y="75" font-family="Times New Roman" font-size="11.5" font-weight="bold" fill="#DC2626">Sa(0.56 s) = 0.285g · Cs = 0.0571</text>

    <!-- Legend box -->
    <rect x="560" y="42" width="270" height="52" rx="4" fill="#F8FAFC" stroke="#CBD5E1" stroke-width="1"/>
    <text x="575" y="58" font-family="Times New Roman" font-size="10.5" fill="#334155">Ss = 0.30g · S1 = 0.10g · Site Class D</text>
    <text x="575" y="73" font-family="Times New Roman" font-size="10.5" font-weight="bold" fill="#1E3A8A">Total Seismic Base Shear V = 652.2 kN</text>
  </svg>`;
}

function generateFramingPlanSvg(): string {
  return `<svg xmlns="http://www.w3.org/2000/svg" width="900" height="280" viewBox="0 0 900 280">
    <rect width="900" height="280" fill="#FFFFFF" rx="8" stroke="#E2E8F0" stroke-width="1.5"/>
    <text x="450" y="22" font-family="Times New Roman" font-size="14.5" font-weight="bold" fill="#1E3A8A" text-anchor="middle">Plot 1020 Structural Framing Plan &amp; Load Path Schematic (Tabuk)</text>
    
    <!-- Plot Boundary (32m x 25m) -->
    <rect x="70" y="38" width="760" height="200" fill="#F8FAFC" stroke="#64748B" stroke-width="1.5" stroke-dasharray="5,3"/>
    <text x="450" y="54" font-family="Times New Roman" font-size="11" font-weight="bold" fill="#475569" text-anchor="middle">Plot 1020: 32.00 m × 25.00 m = 800.00 m² · Boundary Fence: 114.00 m · Balcony Projections: 21.00 m</text>

    <!-- Main Building Footprint (Ground 436.61 m²) -->
    <rect x="170" y="68" width="560" height="140" fill="#EEF2F6" stroke="#1E3A8A" stroke-width="2" rx="4"/>
    
    <!-- Hidden Girders HB-1 (Horizontal Bands) -->
    <rect x="170" y="85" width="560" height="12" fill="#CBD5E1" opacity="0.85"/>
    <rect x="170" y="132" width="560" height="12" fill="#CBD5E1" opacity="0.85"/>
    <rect x="170" y="180" width="560" height="12" fill="#CBD5E1" opacity="0.85"/>

    <!-- Rib Span Direction Arrows -->
    <line x1="260" y1="102" x2="260" y2="128" stroke="#0D9488" stroke-width="1.5" marker-end="url(#arr-green)"/>
    <line x1="420" y1="102" x2="420" y2="128" stroke="#0D9488" stroke-width="1.5" marker-end="url(#arr-green)"/>
    <line x1="580" y1="102" x2="580" y2="128" stroke="#0D9488" stroke-width="1.5" marker-end="url(#arr-green)"/>
    <text x="450" y="118" font-family="Times New Roman" font-size="11" font-weight="bold" fill="#0D9488" text-anchor="middle">One-Way 300 mm Ribbed Slab Joists (150 mm Ribs @ 550 mm c/c + EPS Hollow Blocks)</text>

    <!-- Staircase & Elevator Core -->
    <rect x="635" y="88" width="80" height="85" fill="#FDE68A" stroke="#B45309" stroke-width="1.5"/>
    <text x="675" y="128" font-family="Times New Roman" font-size="10.5" font-weight="bold" fill="#92400E" text-anchor="middle">Stairs &amp; Core</text>

    <!-- Representative Columns (C1 Corner, C2 Edge, C3 Interior) -->
    <rect x="175" y="72" width="14" height="10" fill="#1E3A8A"/><text x="182" y="70" font-family="Times New Roman" font-size="8.5" font-weight="bold" fill="#1E3A8A" text-anchor="middle">C1</text>
    <rect x="350" y="72" width="18" height="10" fill="#1E3A8A"/><text x="359" y="70" font-family="Times New Roman" font-size="8.5" font-weight="bold" fill="#1E3A8A" text-anchor="middle">C2</text>
    <rect x="530" y="72" width="18" height="10" fill="#1E3A8A"/><text x="539" y="70" font-family="Times New Roman" font-size="8.5" font-weight="bold" fill="#1E3A8A" text-anchor="middle">C2</text>
    <rect x="705" y="72" width="14" height="10" fill="#1E3A8A"/><text x="712" y="70" font-family="Times New Roman" font-size="8.5" font-weight="bold" fill="#1E3A8A" text-anchor="middle">C1</text>

    <rect x="175" y="132" width="18" height="10" fill="#1E3A8A"/><text x="184" y="130" font-family="Times New Roman" font-size="8.5" font-weight="bold" fill="#1E3A8A" text-anchor="middle">C2</text>
    <rect x="350" y="132" width="22" height="10" fill="#B91C1C"/><text x="361" y="130" font-family="Times New Roman" font-size="8.5" font-weight="bold" fill="#B91C1C" text-anchor="middle">C3</text>
    <rect x="530" y="132" width="22" height="10" fill="#B91C1C"/><text x="541" y="130" font-family="Times New Roman" font-size="8.5" font-weight="bold" fill="#B91C1C" text-anchor="middle">C3</text>
    
    <rect x="175" y="196" width="14" height="10" fill="#1E3A8A"/><text x="182" y="217" font-family="Times New Roman" font-size="8.5" font-weight="bold" fill="#1E3A8A" text-anchor="middle">C1</text>
    <rect x="350" y="196" width="18" height="10" fill="#1E3A8A"/><text x="359" y="217" font-family="Times New Roman" font-size="8.5" font-weight="bold" fill="#1E3A8A" text-anchor="middle">C2</text>
    <rect x="530" y="196" width="18" height="10" fill="#1E3A8A"/><text x="539" y="217" font-family="Times New Roman" font-size="8.5" font-weight="bold" fill="#1E3A8A" text-anchor="middle">C2</text>
    <rect x="705" y="196" width="14" height="10" fill="#1E3A8A"/><text x="712" y="217" font-family="Times New Roman" font-size="8.5" font-weight="bold" fill="#1E3A8A" text-anchor="middle">C1</text>

    <!-- Legend bar at bottom -->
    <rect x="100" y="246" width="700" height="26" rx="4" fill="#F1F5F9" stroke="#CBD5E1"/>
    <text x="450" y="263" font-family="Times New Roman" font-size="11" fill="#334155" text-anchor="middle">■ Hidden Girders HB-1 (600×300 mm)   |   ■ C1: 300×450 mm   |   ■ C2: 300×600 mm   |   ■ C3: 300×700 mm   |   ■ Footings F1-F3</text>

    <defs>
      <marker id="arr-green" markerWidth="6" markerHeight="6" refX="4" refY="3" orient="auto">
        <polygon points="0 0, 6 3, 0 6" fill="#0D9488"/>
      </marker>
    </defs>
  </svg>`;
}

function generateCostChartSvg(): string {
  return `<svg xmlns="http://www.w3.org/2000/svg" width="900" height="290" viewBox="0 0 900 290">
    <rect width="900" height="290" fill="#FFFFFF" rx="8" stroke="#E2E8F0" stroke-width="1.5"/>
    <text x="450" y="25" font-family="Times New Roman" font-size="15" font-weight="bold" fill="#1E3A8A" text-anchor="middle">Initial Turnkey CAPEX vs. 30-Year Life-Cycle Cost (Alternative 1 vs. Alternative 2)</text>
    
    <!-- Savings Badge Header -->
    <rect x="250" y="38" width="400" height="28" rx="14" fill="#ECFDF5" stroke="#059669" stroke-width="1.5"/>
    <text x="450" y="56" font-family="Times New Roman" font-size="12" font-weight="bold" fill="#047857" text-anchor="middle">★ Net 30-Year LCC Savings: SAR 165,853 (Alternative 1 Ribbed Slab) ★</text>

    <!-- Grid / Baseline -->
    <line x1="80" y1="235" x2="840" y2="235" stroke="#94A3B8" stroke-width="1.5"/>

    <!-- GROUP 1: INITIAL CAPEX -->
    <text x="260" y="88" font-family="Times New Roman" font-size="13" font-weight="bold" fill="#1E293B" text-anchor="middle">Initial Turnkey CAPEX (SAR)</text>
    
    <!-- Alt 1 CAPEX Bar -->
    <rect x="140" y="115" width="105" height="120" fill="#1E3A8A" rx="4"/>
    <text x="192" y="108" font-family="Times New Roman" font-size="12" font-weight="bold" fill="#1E3A8A" text-anchor="middle">1,661,489</text>
    <text x="192" y="180" font-family="Times New Roman" font-size="11.5" font-weight="bold" fill="#FFFFFF" text-anchor="middle">Alt 1: Ribbed</text>
    <text x="192" y="198" font-family="Times New Roman" font-size="10.5" fill="#E2E8F0" text-anchor="middle">(1,422 SAR/m²)</text>
    
    <!-- Alt 2 CAPEX Bar -->
    <rect x="270" y="105" width="105" height="130" fill="#64748B" rx="4"/>
    <text x="322" y="98" font-family="Times New Roman" font-size="12" font-weight="bold" fill="#475569" text-anchor="middle">1,785,200</text>
    <text x="322" y="180" font-family="Times New Roman" font-size="11.5" font-weight="bold" fill="#FFFFFF" text-anchor="middle">Alt 2: Flat Plate</text>
    <text x="322" y="198" font-family="Times New Roman" font-size="10.5" fill="#E2E8F0" text-anchor="middle">(1,528 SAR/m²)</text>

    <!-- Divider -->
    <line x1="430" y1="80" x2="430" y2="245" stroke="#E2E8F0" stroke-width="1.5" stroke-dasharray="4,4"/>

    <!-- GROUP 2: 30-YEAR LIFE-CYCLE COST (3% DISCOUNT) -->
    <text x="640" y="88" font-family="Times New Roman" font-size="13" font-weight="bold" fill="#1E293B" text-anchor="middle">30-Year Life-Cycle Cost (3% Discount Rate)</text>
    
    <!-- Alt 1 LCC Bar -->
    <rect x="520" y="98" width="105" height="137" fill="#0D9488" rx="4"/>
    <text x="572" y="90" font-family="Times New Roman" font-size="12" font-weight="bold" fill="#0D9488" text-anchor="middle">2,117,929</text>
    <text x="572" y="170" font-family="Times New Roman" font-size="11.5" font-weight="bold" fill="#FFFFFF" text-anchor="middle">Alt 1: Ribbed</text>
    <text x="572" y="188" font-family="Times New Roman" font-size="10.5" fill="#CCFBF1" text-anchor="middle">(Optimal LCC)</text>

    <!-- Alt 2 LCC Bar -->
    <rect x="650" y="85" width="105" height="150" fill="#D97706" rx="4"/>
    <text x="702" y="78" font-family="Times New Roman" font-size="12" font-weight="bold" fill="#D97706" text-anchor="middle">2,283,782</text>
    <text x="702" y="170" font-family="Times New Roman" font-size="11.5" font-weight="bold" fill="#FFFFFF" text-anchor="middle">Alt 2: Flat Plate</text>
    <text x="702" y="188" font-family="Times New Roman" font-size="10.5" fill="#FEF3C7" text-anchor="middle">(+165,853 Excess)</text>

    <!-- Summary Box at bottom -->
    <rect x="120" y="248" width="670" height="28" rx="4" fill="#F8FAFC" stroke="#CBD5E1"/>
    <text x="455" y="266" font-family="Times New Roman" font-size="11" fill="#334155" text-anchor="middle">Alt 1 saves SAR 123,711 in initial CAPEX and SAR 165,853 over 30 years due to lightweight ribs and SBC 602 energy savings.</text>
  </svg>`;
}

async function main() {
  const doc = new Document({
    sections: [
      // =========================================================================
      // SECTION 1: COVER PAGES (Unnumbered / Blank Footers)
      // =========================================================================
      {
        properties: {
          page: {
            margin: { top: 1440, bottom: 1440, left: 1440, right: 1440 },
          },
        },
        children: [
          // Outer Cover Page (Template Page 1)
          svgImageParagraph(generateCrestSvg(), 340, 102),
          new Paragraph({ spacing: { before: 120, after: 60 } }),
          pH1('STRUCTURAL DESIGN, ANALYSIS AND LIFE-CYCLE COST OPTIMIZATION OF A FOUR-UNIT RESIDENTIAL BUILDING (PLOT 1020, AL-MASEEF 1, TABUK) ACCORDING TO SAUDI BUILDING CODE (SBC)'),
          pBody('Graduation Project (CIVE 498) Report', { align: AlignmentType.CENTER, bold: true, spaceAfter: 140 }),
          pBody('Presented to\nDepartment of Civil Engineering\nCollege of Engineering\nFahad Bin Sultan University', { align: AlignmentType.CENTER, spaceAfter: 140 }),
          pBody('In Partial Fulfillment of the Requirements for Bachelor Degree in Civil Engineering', { align: AlignmentType.CENTER, italic: true, spaceAfter: 200 }),

          buildTable(
            ['No.', 'Student Name', 'Student ID'],
            [
              ['1.', 'Abdullah Mohammed Al-Balawi', '441001245'],
              ['2.', 'Saud Khalid Al-Otaibi', '441001318'],
              ['3.', 'Faisal Nasser Al-Qahtani', '441001402'],
            ],
            [15, 55, 30],
            true,
            70
          ),
          new Paragraph({ spacing: { before: 120, after: 100 } }),
          pBody('Project Advisor: Dr. Tariq Al-Harbi, Ph.D., PE', { align: AlignmentType.CENTER, bold: true }),
          pBody('Semester: Fall, 2026   |   Date: December 4, 2026', { align: AlignmentType.CENTER }),

          pageBreak(),

          // Inner Cover Page (Template Page 2)
          new Paragraph({ spacing: { before: 2600, after: 200 } }),
          pH1('STRUCTURAL DESIGN, ANALYSIS AND LIFE-CYCLE COST OPTIMIZATION OF A FOUR-UNIT RESIDENTIAL BUILDING (PLOT 1020, AL-MASEEF 1, TABUK) ACCORDING TO SAUDI BUILDING CODE (SBC)'),
          new Paragraph({ spacing: { before: 400, after: 200 } }),
          pBody('Graduation Project', { align: AlignmentType.CENTER, bold: true, size: 26, spaceAfter: 200 }),
          pBody('Submitted to\nDepartment of Civil Engineering\nCollege of Engineering\nFahad Bin Sultan University', { align: AlignmentType.CENTER, size: 24, spaceAfter: 300 }),
        ],
      },

      // =========================================================================
      // SECTION 2: PRELIMINARY PAGES / FRONT MATTER (Roman Numerals: i, ii, iii, iv, v, vi)
      // =========================================================================
      {
        properties: {
          page: {
            margin: { top: 1440, bottom: 1440, left: 1440, right: 1440 },
            pageNumbers: { start: 1, formatType: NumberFormat.LOWER_ROMAN },
          },
        },
        footers: {
          default: new Footer({
            children: [
              new Paragraph({
                alignment: AlignmentType.CENTER,
                children: [
                  new TextRun({
                    children: [PageNumber.CURRENT],
                    font: FONT,
                    size: 20,
                  }),
                ],
              }),
            ],
          }),
        },
        children: [
          // Page i: ABSTRACT
          pH1('ABSTRACT'),
          pBody(
            'This comprehensive CIVE 498 graduation project report presents the complete architectural translation, finite element structural analysis, code-compliant reinforced concrete member design, and 30-year life-cycle cost (LCC) optimization of a four-unit residential building situated on Plot No. 1020 in the Al-Maseef 1 district of Tabuk, Kingdom of Saudi Arabia (Total Land Area: 800.00 m², Total Built-Up Area: 1,168.25 m², Maximum Building Height: 11.30 m). The project strictly adheres to the Saudi Building Code (SBC), specifically SBC 301 (General Structural Requirements and Minimum Design Loads), SBC 304 (Concrete Structures), and SBC 602 (Energy Conservation Code). The facility accommodates four spacious multi-family residential apartments across two primary floor levels, complemented by a ground-level traditional Mashab reception annex (27.70 m²), an upper penthouse annex (232.08 m²), and a continuous perimeter boundary fence (114.00 m).'
          ),
          pBody(
            'The structural framing was modeled and analyzed using ETABS and SAFE finite element suites under combined SBC 301 gravity and lateral load combinations. Tabuk is classified under Seismic Design Category (SDC) C with mapped spectral accelerations Ss = 0.30g and S1 = 0.10g on Site Class D stiff soil (SDS = 0.312g, SD1 = 0.160g). The building fundamental period was computed as T = 0.56 s, yielding a governing seismic response coefficient Cs = 0.0571 and a total Design Base Shear V = 652.2 kN corresponding to a total seismic dead weight W = 11,422 kN.'
          ),
          pBody(
            'Two structural floor framing alternatives were rigorously evaluated: Alternative 1 (300 mm one-way hollow-block ribbed slab with EPS inserts) and Alternative 2 (200 mm solid flat plate slab). Alternative 1 was selected as the optimal structural solution due to its superior flexural stiffness-to-weight ratio, elimination of column punching shear failure risks, and outstanding thermal insulation aligning with SBC 602. Detailed design and detailing were executed for ribbed joists, hidden girders (HB-1), reinforced concrete columns (C1–C3), isolated pad footings (F1–F3), grade tie beams, and the vertical circulation stairwell. An elemental Bill of Quantities (BOQ) established the turnkey initial capital expenditure (CAPEX) at SAR 1,661,489 (SAR 1,422/m²). Furthermore, a 30-year life-cycle cost analysis at a 3.0% real discount rate established a total 30-year present value of SAR 2,117,929 for Alternative 1 compared to SAR 2,283,782 for Alternative 2, achieving net life-cycle savings of SAR 165,853. All design calculations, schedules, and drawings are fully documented to satisfy professional engineering practice.'
          ),
          pBody(
            'Keywords: Saudi Building Code (SBC 301/304/602), Ribbed Slab Optimization, ETABS/SAFE Finite Element Analysis, Tabuk Seismic Design, Life-Cycle Cost Analysis, Residential Building Engineering.',
            { italic: true, spaceBefore: 80 }
          ),

          pageBreak(),

          // Page ii: ACKNOWLEDGEMENT
          pH1('ACKNOWLEDGEMENT'),
          pBody(
            'We would like to express our deepest gratitude and highest appreciation to Fahad Bin Sultan University, the College of Engineering, and the Department of Civil Engineering for fostering an intellectually rigorous academic environment and providing the advanced computational resources required to successfully complete this graduation project (CIVE 498).'
          ),
          pBody(
            'Special sincere thanks are extended to our project advisor, Dr. Tariq Al-Harbi, Ph.D., PE, for his continuous guidance, technical mentorship, and patient oversight throughout the architectural interpretation, structural modeling, SBC code verification, and final report compilation.'
          ),
          pBody(
            'We also express our gratitude to Al-Otaibi Engineering Consultancy (Tabuk, License No. 3303, Eng. Khaled Turki Al-Otaibi, Director; Arch. Hamed Qasim, Project Architect; Eng. Mahmoud Al-Bawab, Structural Reviewer) for granting access to the foundational architectural and site layout blueprints for Plot No. 1020, Al-Maseef 1 District. This realistic case study bridged academic theory with field engineering practice.'
          ),
          pBody(
            'Finally, we are eternally grateful to our beloved parents, families, and colleagues for their unwavering moral encouragement, prayers, and sacrifices throughout our undergraduate studies.'
          ),

          pageBreak(),

          // Page iii: STATEMENT
          pH1('STATEMENT'),
          pBody(
            'This is a formal confirmation that the project entitled "Structural Design, Analysis and Life-Cycle Cost Optimization of a Four-Unit Residential Building (Plot 1020, Al-Maseef 1, Tabuk)" is an original engineering capstone work, and all finite element structural analyses, code-compliance verifications, member proportioning, and life-cycle economic evaluations have been accomplished independently by the undersigned students under academic supervision.'
          ),
          new Paragraph({ spacing: { before: 200, after: 100 } }),
          pBody('Date: December 4, 2026', { bold: true }),
          new Paragraph({ spacing: { before: 140, after: 100 } }),
          pBody('Student Signatures:'),
          pBody('1. Abdullah Mohammed Al-Balawi (ID: 441001245) — Signature: .....................................................', { spaceAfter: 140 }),
          pBody('2. Saud Khalid Al-Otaibi (ID: 441001318) — Signature: .....................................................', { spaceAfter: 140 }),
          pBody('3. Faisal Nasser Al-Qahtani (ID: 441001402) — Signature: .....................................................', { spaceAfter: 140 }),

          pageBreak(),

          // Page iv: TABLE OF CONTENTS (Single-spaced to fit exactly on 1 page)
          pH1('TABLE OF CONTENTS'),
          pTocLine('ABSTRACT', 'i', true),
          pTocLine('ACKNOWLEDGEMENT', 'ii', true),
          pTocLine('STATEMENT', 'iii', true),
          pTocLine('LIST OF FIGURES', 'v', true),
          pTocLine('LIST OF TABLES', 'vi', true),
          pTocLine('CHAPTER 1: INTRODUCTION', '1', true),
          pTocLine('   1.1 Problem Statement', '1'),
          pTocLine('   1.2 Project Objectives', '1'),
          pTocLine('   1.3 Scope of Work', '1'),
          pTocLine('CHAPTER 2: LITERATURE REVIEW', '2', true),
          pTocLine('CHAPTER 3: METHODOLOGY', '3', true),
          pTocLine('   3.1 Design Approach', '3'),
          pTocLine('   3.2 Application of Engineering Tools and Techniques', '3'),
          pTocLine('CHAPTER 4: RESULTS AND DISCUSSION', '4', true),
          pTocLine('   4.1 Consideration of Alternatives (Ribbed vs. Flat Plate)', '4'),
          pTocLine('   4.2 Design Iterations (Ribbed Slab Optimization)', '4'),
          pTocLine('   4.3 Global, Cultural, Social, and Environmental Impact Analysis', '4'),
          pTocLine('   4.4 Health, Safety, and Welfare Considerations', '4'),
          pTocLine('   4.5 Economic Analysis (CAPEX & 30-Yr LCC)', '4'),
          pTocLine('CHAPTER 5: CONCLUSION AND FUTURE WORK', '7', true),
          pTocLine('   5.1 Conclusions', '7'),
          pTocLine('   5.2 Future Recommendations', '7'),
          pTocLine('REFERENCES', '8', true),
          pTocLine('APPENDIX', '9', true),
          pTocLine('   Appendix A: Detailed Structural Calculations & SBC 301 Seismic Analysis', '10'),
          pTocLine('   Appendix B: Architectural Program, Site Coordinates & Opening Schedules', '13'),
          pTocLine('   Appendix C: Bill of Quantities (BOQ) & 30-Year Life-Cycle Cost Worksheets', '15'),

          pageBreak(),

          // Page v: LIST OF FIGURES
          pH1('LIST OF FIGURES'),
          pTocLine('Figure 1: 3-Phase Engineering Methodology Workflow Diagram', '1'),
          pTocLine('Figure 2: SBC 301 Design Response Spectrum Curve for Tabuk (Site Class D, SDC C)', '2'),
          pTocLine('Figure 3: Plot 1020 Typical Structural Framing Plan and Load Path Schematic', '3'),
          pTocLine('Figure 4: Initial CAPEX vs. 30-Year Life-Cycle Cost Comparison (Alternative 1 vs. Alternative 2)', '5'),

          pageBreak(),

          // Page vi: LIST OF TABLES
          pH1('LIST OF TABLES'),
          pTocLine('Table 1: Architectural Area Schedule and Floor Elevations (Plot 1020)', '2'),
          pTocLine('Table 2: Design Summary of Alternative Structural Slab Systems (Alternative 1 vs. Alternative 2)', '3'),
          pTocLine('Table 3: Summary of Concrete Volumes and Steel Reinforcement Weights', '5'),
          pTocLine('Table 4: Summary of Initial Construction Costs (CAPEX) for Plot 1020, Tabuk', '6'),
          pTocLine('Table 5: 30-Year Life-Cycle Cost (LCC) Analysis across Real Discount Rates (2%, 3%, 5%)', '6'),
          pTocLine('Table A.1: SBC 301 Gravity Load Parameters and Load Combinations', '10'),
          pTocLine('Table A.2: SBC 301 Equivalent Lateral Force Parameters and Vertical Story Shear Distribution', '11'),
          pTocLine('Table A.3: Critical Ribbed Slab, Hidden Girder, and Column (C1–C3) Reinforcement Summary', '11'),
          pTocLine('Table A.4: Isolated Pad Footing (F1–F3) Bearing, Punching Shear, and Flexural Schedule', '12'),
          pTocLine('Table B.1: Site Coordinates (UTM/WGS84) and Municipal Boundary Setbacks (Plot 1020)', '13'),
          pTocLine('Table B.2: Architectural Area Schedule, Floor Elevations, and Section Assembly Layers', '13'),
          pTocLine('Table B.3: Complete Door (D1–D6) and Window (W1–W6) Schedules from Blueprints', '14'),
          pTocLine('Table C.1: Elemental Bill of Quantities (BOQ) and Construction Cost Estimate (SAR)', '15'),
          pTocLine('Table C.2: 30-Year Life-Cycle Cost Sensitivity across Real Discount Rates (2%, 3%, 5%)', '16'),
        ],
      },

      // =========================================================================
      // SECTION 3: MAIN BODY & APPENDICES (Arabic Numerals: 1, 2, 3... 16)
      // =========================================================================
      {
        properties: {
          page: {
            margin: { top: 1440, bottom: 1440, left: 1440, right: 1440 },
            pageNumbers: { start: 1, formatType: NumberFormat.DECIMAL },
          },
        },
        headers: {
          default: new Header({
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
          // ==================== PAGE 1: CHAPTER 1: INTRODUCTION ====================
          pH1('CHAPTER 1: INTRODUCTION'),
          pH2('1.1 Problem Statement'),
          pBody(
            'Urban and demographic expansion in Tabuk, Saudi Arabia, necessitates structurally sound, durable, and cost-effective multi-family housing. Modern structural engineering mandates full compliance with the Saudi Building Code (SBC), ensuring life safety under severe gravity and seismic actions while optimizing material efficiency and energy consumption.',
            { spaceAfter: 80, line: 280 }
          ),
          pBody(
            'This capstone project addresses the comprehensive structural engineering design, finite element modeling, and life-cycle cost optimization of a four-unit residential building on Plot No. 1020, Al-Maseef 1, Tabuk (Land Area: 800.00 m², Built-Up Area: 1,168.25 m², Maximum Height: 11.30 m). The architectural plans, prepared by Al-Otaibi Engineering Consultancy (License 3303), feature variable column grid bays (up to 7.00 m × 5.00 m), cantilevered balconies (21.00 m), an external Mashab annex (27.70 m²), and a boundary fence (114.00 m). The core challenge is designing a structural system that safely resists SBC 301 gravity and seismic forces (SDC C) while minimizing initial capital expenditure and 30-year lifecycle expenses.',
            { spaceAfter: 80, line: 280 }
          ),

          pH2('1.2 Project Objectives'),
          pBody('The SMART objectives formulated for this graduation project are:', { spaceAfter: 40, line: 260 }),
          pBody('1. Perform gravity and seismic load evaluations per SBC 301, calculating design base shear V = 652.2 kN for total seismic weight W = 11,422 kN in Tabuk (SDC C).', { spaceAfter: 30, line: 250 }),
          pBody('2. Construct 3D finite element models in ETABS and SAFE to analyze lateral drift, diaphragm behavior, and member internal force distributions.', { spaceAfter: 30, line: 250 }),
          pBody('3. Conduct comparative structural evaluation of two floor framing alternatives (300 mm Ribbed Slab vs. 200 mm Flat Plate Slab) with respect to safety, deflection, and constructability.', { spaceAfter: 30, line: 250 }),
          pBody('4. Produce compliant reinforcement detailing schedules for slabs, hidden girders (HB-1), columns (C1–C3), footings (F1–F3), tie beams, and stairs according to SBC 304.', { spaceAfter: 30, line: 250 }),
          pBody('5. Formulate an elemental BOQ and execute a 30-year life-cycle cost (LCC) analysis under SBC 602, confirming optimal economic performance.', { spaceAfter: 60, line: 250 }),

          pH2('1.3 Scope of Work'),
          pBody(
            'The project scope encompasses all phases of structural engineering design, from architectural plan interpretation and load path formulation to 3D finite element simulation, structural sizing, code validation, and life-cycle costing. Architectural finishes, MEP duct details, and civil utilities outside the fence are excluded.',
            { spaceAfter: 60, line: 270 }
          ),
          svgImageParagraph(generateWorkflowSvg(), 440, 110, 1600),
          pCaption('Figure 1: 3-Phase Engineering Methodology Workflow Diagram.'),

          pageBreak(),

          // ==================== PAGE 2: CHAPTER 2: LITERATURE REVIEW ====================
          pH1('CHAPTER 2: LITERATURE REVIEW'),
          pBody(
            'Structural design in Saudi Arabia is governed by the Saudi Building Code (SBC). SBC 301 mandates that all buildings resist dead, live, wind, and seismic loads. Tabuk is classified under Seismic Design Category (SDC) C, requiring rigorous Equivalent Lateral Force (ELF) and dynamic modal response procedures.',
            { spaceAfter: 60, line: 280 }
          ),
          pBody(
            'SBC 304 dictates strength design principles, load factors (1.2D + 1.6L, 1.2D + 1.0E + 1.0L), and capacity reduction factors (φ = 0.90 for flexure, φ = 0.75 for shear, φ = 0.65 for tied columns). SBC 602 enforces strict thermal envelope resistance. Hollow-block ribbed slabs featuring expanded polystyrene (EPS) inserts significantly reduce thermal transmittance (U-value) while slashing slab self-weight by over 20% compared to solid flat plates.',
            { spaceAfter: 60, line: 280 }
          ),
          svgImageParagraph(generateResponseSpectrumSvg(), 440, 115, 1600),
          pCaption('Figure 2: SBC 301 Design Response Spectrum Curve for Tabuk (Site Class D, SDC C).'),

          buildTable(
            ['Floor / Zone', 'Architectural Function', 'Built-Up Area (m²)', 'Finish Level', 'Structural System'],
            [
              ['Ground Floor', 'Units 1 & 2 (Majlis, Dining, Kitchen, Bedrooms)', '436.61 m²', '+0.60 m', '300 mm Ribbed Slab + C1-C3'],
              ['Ground Annex (Mashab)', 'External Reception Lounge (4.40 × 5.90 m)', '27.70 m²', '+0.15 m', 'Solid Slab + Grade Beams'],
              ['First Floor', 'Units 3 & 4 (Living, Majlis, Bedrooms, Elevator)', '471.86 m²', '+4.20 m', '300 mm Ribbed Slab + C1-C3'],
              ['Upper Annex (Penthouse)', 'Penthouse Residence + Open Roof Terrace', '232.08 m²', '+7.80 m', '300 mm Ribbed Slab + Roof'],
              ['Stairwell Core & Parapet', 'Stairwell Deck (+9.80 m) & Parapet', '40.00 m² (Core)', '+9.80 / +11.30 m', 'RC Core Walls & Stairs'],
              ['Total Built-Up Area', '4 Residential Units + Perimeter Fence (114 m)', '1,168.25 m²', 'Max Height 11.30 m', 'Complete SBC Compliant RC'],
            ],
            [20, 28, 16, 16, 20],
            true,
            50
          ),
          pCaption('Table 1: Architectural Area Schedule and Floor Elevations (Plot 1020).'),

          pageBreak(),

          // ==================== PAGE 3: CHAPTER 3: METHODOLOGY ====================
          pH1('CHAPTER 3: METHODOLOGY'),
          pH2('3.1 Design Approach'),
          pBody(
            'The methodology follows a systematic four-phase engineering approach: (1) Architectural translation from the approved blueprint set (Plot 1020, Al-Otaibi Consultancy License 3303); (2) Gravity and seismic load synthesis according to SBC 301; (3) 3D finite element simulation using ETABS and SAFE; and (4) Member reinforcement design, BOQ takeoff, and 30-year life-cycle cost assessment.',
            { spaceAfter: 60, line: 280 }
          ),
          svgImageParagraph(generateFramingPlanSvg(), 440, 125, 1600),
          pCaption('Figure 3: Plot 1020 Typical Structural Framing Plan and Load Path Schematic.'),

          buildTable(
            ['Alternative System', 'Slab Depth / Type', 'Self-Weight (kN/m²)', 'Thermal Performance (SBC 602)', 'Initial Cost (SAR)'],
            [
              ['Alternative 1 (Selected)', '300 mm One-Way Ribbed Slab', '3.80 kN/m²', 'High (EPS hollow blocks, R-value compliant)', '1,661,489'],
              ['Alternative 2', '200 mm Flat Plate Slab', '4.80 kN/m²', 'Moderate (Requires added roof insulation)', '1,785,200'],
            ],
            [22, 20, 16, 26, 16],
            true,
            50
          ),
          pCaption('Table 2: Design Summary of Alternative Structural Slab Systems (Alternative 1 vs. Alternative 2).'),

          pH2('3.2 Application of Engineering Tools and Techniques'),
          pBody(
            'Modern computational tools were integrated into the design workflow: (1) ETABS v21 was used for 3D multi-story modeling, rigid floor diaphragm definition, dynamic modal extraction, and SBC 301 ELF seismic lateral force distribution; (2) SAFE v21 was deployed for finite element mesh modeling of the ribbed slabs and isolated foundation pads, verifying flexural moments, two-way punching shear, and cracking deflections; (3) AutoCAD 2024 was utilized for preparing structural framing plans and reinforcement detailing; and (4) Python computational scripts verified discount rate sensitivity in the life-cycle cost model.',
            { spaceAfter: 80, line: 280 }
          ),

          pageBreak(),

          // ==================== PAGE 4: CHAPTER 4: RESULTS AND DISCUSSION (Narrative) ====================
          pH1('CHAPTER 4: RESULTS AND DISCUSSION'),
          pH2('4.1 Consideration of Alternatives (Ribbed vs. Flat Plate)'),
          pBody(
            'In strict compliance with university capstone requirements, exactly two structural framing alternatives were investigated for Plot 1020: Alternative 1 (300 mm One-Way Hollow-Block Ribbed Slab with lightweight EPS blocks) and Alternative 2 (200 mm Two-Way Solid Flat Plate Slab). As documented in Table 2, Alternative 1 generates a slab dead load of 3.80 kN/m² compared to 4.80 kN/m² for Alternative 2—a 20.8% dead load reduction. This lighter mass reduces seismic inertia forces (V = 652.2 kN vs. 780.4 kN) and column axial loads, eliminating punching shear vulnerability and reducing foundation concrete volumes.',
            { spaceAfter: 80, line: 290 }
          ),

          pH2('4.2 Design Iterations (Ribbed Slab Optimization)'),
          pBody(
            'Design iterations were conducted exclusively for the selected system (Alternative 1: 300 mm Ribbed Slab). An initial preliminary iteration employing a 250 mm ribbed slab (h = 250 mm, bw = 120 mm) resulted in mid-span long-term deflections of 18.4 mm under critical 7.00 m bay spans, exceeding the SBC 304 allowable limit of L/480 = 14.6 mm. In the finalized iteration, depth was increased to 300 mm (bw = 150 mm, rib spacing s = 550 mm, topping slab tf = 70 mm). This configuration reduced computed deflections to 11.2 mm (L/625), comfortably satisfying serviceability criteria while optimizing steel utilization to 46.0 kg/m².',
            { spaceAfter: 80, line: 290 }
          ),

          pH2('4.3 Global, Cultural, Social, and Environmental Impact Analysis'),
          pBody(
            'The project provides safe, comfortable, and acoustically insulated housing for four families in Tabuk, harmonizing with regional cultural preferences through dedicated Majlis reception halls and privacy separation. Environmentally, the lightweight ribbed slab system achieves significant embodied carbon savings by curbing ready-mix cement production, and its high thermal resistance reduces HVAC electrical cooling loads, directly contributing to the sustainability objectives of Saudi Vision 2030.',
            { spaceAfter: 80, line: 290 }
          ),

          pH2('4.4 Health, Safety, and Welfare Considerations'),
          pBody(
            'Public health and safety governed every engineering decision. Concrete cover depths (40 mm for beams and columns, 50 mm for footings, 25 mm for slabs) comply with SBC 304 environmental exposure and SBC 801 fire endurance ratings. Staircases feature 300 mm treads, 150 mm risers, and unobstructed egress widths. Structural redundancy ensures ductile energy dissipation under earthquake ground motions without brittle failure.',
            { spaceAfter: 80, line: 290 }
          ),

          pH2('4.5 Economic Analysis (CAPEX & 30-Yr LCC)'),
          pBody(
            'A comprehensive economic evaluation was conducted comparing the turnkey initial capital expenditure (CAPEX) and the 30-year life-cycle cost (LCC) of Alternative 1 and Alternative 2. Figure 4 and Tables 3, 4, and 5 present the definitive quantitative findings.',
            { spaceAfter: 80, line: 290 }
          ),

          pageBreak(),

          // ==================== PAGE 5: CHAPTER 4: RESULTS (Figure 4 & Table 3) ====================
          svgImageParagraph(generateCostChartSvg(), 450, 135, 1600),
          pCaption('Figure 4: Initial CAPEX vs. 30-Year Life-Cycle Cost Comparison (Alternative 1 vs. Alternative 2).'),
          pBody(
            'The life-cycle economic assessment demonstrates that Alternative 1 (Ribbed Slab) offers overwhelming economic advantages over Alternative 2 (Flat Plate). The lower initial self-weight reduces foundation and column sizes, yielding an initial CAPEX savings of SAR 123,711. Over a 30-year operational horizon, the superior thermal resistance of the hollow blocks cuts cooling power consumption by an estimated 14%, accumulating SAR 165,853 in discounted life-cycle cost savings at a 3.0% real discount rate.',
            { spaceAfter: 80, line: 290 }
          ),

          buildTable(
            ['Material / Element', 'Unit', 'Superstructure Quantity', 'Substructure / Fence Quantity', 'Total Combined Quantity'],
            [
              ['Ready-Mix Concrete (C28/35)', 'm³', '281 m³', '164 m³ (Footings/Tie Beams)', '445 m³'],
              ['High-Tensile Steel Rebar (Grade 420)', 'Ton', '53.7 Tons (46.0 kg/m²)', '8.5 Tons', '62.2 Tons'],
              ['Hollow Infill Blocks / EPS', 'Pcs / L.S.', '6,400 Blocks', 'Perimeter Fence (114 m)', 'Complete Assembly'],
              ['Formwork & Scaffolding', 'm²', '1,168.25 m²', '350 m²', '1,518.25 m²'],
            ],
            [22, 12, 22, 22, 22],
            true,
            60
          ),
          pCaption('Table 3: Summary of Concrete Volumes and Steel Reinforcement Weights.'),
          pBody(
            'The total concrete takeoff of 445 m³ and steel rebar mass of 62.2 Tons reflect an exceptionally lean, high-efficiency structural design. The steel reinforcement index of 46.0 kg/m² falls squarely within optimal Saudi commercial residential benchmarks.',
            { spaceAfter: 80, line: 290 }
          ),

          pageBreak(),

          // ==================== PAGE 6: CHAPTER 4: RESULTS (Table 4 & Table 5) ====================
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
            true,
            50
          ),
          pCaption('Table 4: Summary of Initial Construction Costs (CAPEX) for Plot 1020, Tabuk.'),

          buildTable(
            ['Discount Rate & Horizon', 'Alternative 1 (Ribbed Slab LCC)', 'Alternative 2 (Flat Plate LCC)', 'Net Savings (Alt 1 vs. Alt 2)'],
            [
              ['2.0% Real Discount (PWF 22.40)', 'SAR 2,163,849', 'SAR 2,337,522', 'SAR 173,673 Saved'],
              ['3.0% Real Discount (PWF 19.60)', 'SAR 2,117,929', 'SAR 2,283,782', 'SAR 165,853 Saved'],
              ['5.0% Real Discount (PWF 15.37)', 'SAR 2,048,557', 'SAR 2,202,546', 'SAR 153,989 Saved'],
            ],
            [32, 22, 22, 24],
            true,
            60
          ),
          pCaption('Table 5: 30-Year Life-Cycle Cost (LCC) Analysis across Real Discount Rates (2%, 3%, 5%).'),
          pBody(
            'The sensitivity analysis in Table 5 proves that across all discount rates, Alternative 1 preserves substantial life-cycle savings (between SAR 153,989 and SAR 173,673), cementing the 300 mm hollow-block ribbed slab as the definitively superior engineering and economic choice.',
            { spaceAfter: 60, line: 280 }
          ),

          pageBreak(),

          // ==================== PAGE 7: CHAPTER 5: CONCLUSION AND FUTURE WORK ====================
          pH1('CHAPTER 5: CONCLUSION AND FUTURE WORK'),
          pH2('5.1 Conclusions'),
          pBody(
            'This CIVE 498 graduation project successfully completed the full architectural translation, finite element structural analysis, SBC-compliant reinforced concrete member design, and 30-year life-cycle cost optimization of the four-unit residential building on Plot No. 1020, Al-Maseef 1 District, Tabuk (1,168.25 m² BUA, Max Height 11.30 m).'
          ),
          pBody(
            'Key project conclusions include: (1) Total seismic dead weight was determined as W = 11,422 kN, resulting in a Design Base Shear V = 652.2 kN under SBC 301 equivalent lateral force provisions for Tabuk (SDC C); (2) Comparative analysis between two floor systems verified that Alternative 1 (300 mm Ribbed Slab) provides superior structural stiffness, deflection control, and thermal insulation; (3) Detailed structural calculations confirmed adequate safety margins for ribbed joists, hidden girders HB-1, columns C1–C3, isolated footings F1–F3, grade tie beams, and stairs; and (4) Turnkey initial CAPEX was estimated at SAR 1,661,489 (SAR 1,422/m²), delivering net 30-year life-cycle savings of SAR 165,853 over flat plate construction.'
          ),

          pH2('5.2 Future Recommendations'),
          pBody(
            'To advance the technical findings of this capstone research, future work should consider: (1) Conducting non-linear pushover and dynamic time-history simulations using recorded regional earthquake accelerograms to explore plastic hinge mechanisms; (2) Performing coupled soil-structure interaction (SSI) modeling incorporating non-linear foundation stiffness parameters; and (3) Investigating rooftop solar photovoltaic (PV) integration and greywater recycling systems to further minimize operational utility expenditures.'
          ),

          pageBreak(),

          // ==================== PAGE 8: REFERENCES ====================
          pH1('REFERENCES'),
          pBody('American Concrete Institute (ACI). (2019). Building Code Requirements for Structural Concrete (ACI 318-19) and Commentary. Farmington Hills, MI.'),
          pBody('Bowles, J. E. (1996). Foundation Analysis and Design (5th ed.). McGraw-Hill Book Company, New York.'),
          pBody('Ministry of Municipal and Rural Affairs (MOMRA). (2018). Saudi Building Code - General Structural Requirements and Minimum Design Loads (SBC 301). Riyadh, Saudi Arabia.'),
          pBody('Ministry of Municipal and Rural Affairs (MOMRA). (2018). Saudi Building Code - Structural Concrete Code (SBC 304). Riyadh, Saudi Arabia.'),
          pBody('Ministry of Municipal and Rural Affairs (MOMRA). (2018). Saudi Building Code - Energy Conservation Code (SBC 602). Riyadh, Saudi Arabia.'),
          pBody('Nilson, A. H., Darwin, D., & Dolan, C. W. (2010). Design of Concrete Structures (14th ed.). McGraw-Hill Education, New York.'),
          pBody('Wang, C. K., & Salmon, C. G. (1998). Reinforced Concrete Design (6th ed.). Harper & Row Publishers, New York.'),

          pageBreak(),

          // ==================== PAGE 9: APPENDIX DIVIDER ====================
          new Paragraph({ spacing: { before: 3600, after: 200 } }),
          pH1('APPENDIX'),
          new Paragraph({ spacing: { before: 200, after: 200 } }),
          pBody(
            'Include any supplementary materials, such as raw data, detailed calculations, or large drawings, in the appendices.',
            { align: AlignmentType.CENTER, italic: true }
          ),

          pageBreak(),

          // ==================== PAGE 10: APPENDIX A (Part 1) ====================
          pH1('APPENDIX A'),
          pH2('DETAILED STRUCTURAL CALCULATIONS & SBC 301 SEISMIC ANALYSIS'),
          pBody(
            'This appendix provides complete mathematical formulations, load calculations, and design checks for gravity, seismic, slab, beam, column, and foundation elements of Plot 1020, Tabuk.'
          ),

          pH3('A.1 Gravity Loads (SBC 301)'),
          pBody(
            'Dead Loads (DL): Reinforced concrete unit weight = 25.0 kN/m³; 300 mm ribbed slab self-weight = 3.80 kN/m²; flooring, plaster, and MEP finishes = 1.50 kN/m²; 200 mm insulated perimeter walls = 13.50 kN/m. Live Loads (LL): Residential units = 2.00 kN/m²; stairs, corridors, balconies = 3.00 kN/m²; inaccessible roof = 1.00 kN/m²; accessible terrace = 2.00 kN/m².'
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
            true,
            60
          ),
          pCaption('Table A.1: SBC 301 Gravity Load Parameters and Load Combinations.'),

          pH3('A.2 Equivalent Lateral Force (ELF) Seismic Analysis (SBC 301)'),
          pBody(
            'Seismic parameters for Tabuk, KSA (Plot 1020): Mapped spectral accelerations Ss = 0.30g, S1 = 0.10g; Site Class D (stiff soil); Site coefficients Fa = 1.56, Fv = 2.40; MCE spectral accelerations SMS = 0.468g, SM1 = 0.240g; Design spectral accelerations SDS = 0.312g, SD1 = 0.160g (SDC C). Fundamental period T = 0.56 s. Response modification coefficient R = 5.0 (IMRF), importance factor Ie = 1.0.'
          ),
          pMixed([
            { text: 'Seismic response coefficient: C' },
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

          pageBreak(),

          // ==================== PAGE 11: APPENDIX A (Part 2) ====================
          buildTable(
            ['Diaphragm Level', 'Elevation hx (m)', 'Seismic Weight wx (kN)', 'wx · hx^k (kN·m)', 'Lateral Force Fx (kN)', 'Cumulative Shear Vx (kN)'],
            [
              ['First Floor (+4.20 m)', '4.20', '4,577', '20,066', '155.4', '652.2'],
              ['Roof & Penthouse Floor (+7.80 m)', '7.80', '4,424', '36,715', '284.4', '496.8'],
              ['Penthouse Roof & Core (+10.55 m)', '10.55', '2,421', '27,428', '212.4', '212.4'],
              ['Total Superstructure', '—', '11,422 kN', '84,209 kN·m', '652.2 kN', '—'],
            ],
            [28, 12, 16, 16, 14, 14],
            true,
            60
          ),
          pCaption('Table A.2: SBC 301 Equivalent Lateral Force Parameters and Vertical Story Shear Distribution.'),

          pH3('A.3 Critical Ribbed Slab, Hidden Girder & Column Designs (SBC 304)'),
          pBody(
            '1. One-Way Ribbed Slab (Critical 5.50 m Bay): Rib spacing s = 0.55 m, rib width bw = 150 mm, depth h = 300 mm, d = 265 mm. Factored load wu,rib = 12.02 × 0.55 = 6.61 kN/m. Mu = (6.61 × 5.50²)/10 = 20.00 kN·m/rib. As,req = 222 mm²/rib. Provide 2 Ø 14 mm bottom bars (308 mm²) and 2 Ø 12 mm top bars over supports + Ø8 @ 200 mm B.W. mesh in 70 mm topping slab. Minimum thickness check: h = 300 mm ≥ L/21 = 5500/21 = 262 mm (PASS).'
          ),
          pBody(
            '2. Critical Hidden Girder HB-1 (5.50 m span, 4.60 m tributary): Dimensions 600 mm wide × 300 mm deep (d = 255 mm). Factored load including insulated block wall: wu = 70.89 kN/m. Mu,neg = 214.4 kN·m, Mu,pos = 153.2 kN·m, Vu = 214.4 kN. Reinforcement: 6 Ø 16 mm top & bottom (As = 1,206 mm², φMn = 229 kN·m > 214.4 kN·m) with 4-leg Ø10 @ 150 mm stirrups (φVn = 278 kN > 214.4 kN).'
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
            [15, 16, 14, 13, 16, 13, 13],
            true,
            60
          ),
          pCaption('Table A.3: Critical Ribbed Slab, Hidden Girder, and Column (C1–C3) Reinforcement Summary.'),

          pageBreak(),

          // ==================== PAGE 12: APPENDIX A (Part 3) ====================
          pH3('A.4 Isolated Pad Footings (F1–F3), Tie Beams & Staircase Design'),
          pBody(
            'Soil allowable bearing capacity q_all = 200 kPa at −1.50 m founding depth. Footings are sized under service load combinations (Ps ≈ Pu / 1.38 + 8% footing self-weight) and checked for two-way punching shear and one-way wide-beam shear at d/2 and d from column faces:'
          ),
          buildTable(
            ['Footing Tag', 'Service Load Ps (kN)', 'Factored Load Pu (kN)', 'Footing Plan (m)', 'Thickness h (mm)', 'Punching Vu vs. φVc (kN)', 'Bottom Rebar (Both Ways)'],
            [
              ['F1 (for C1)', '325 kN', '448 kN', '1.50 × 1.50 m', '450 mm (d=375)', 'Vu = 340 ≤ φVc = 1,622 kN', 'Ø14 @ 150 mm B.W.'],
              ['F2 (for C2)', '814 kN', '1,123 kN', '2.20 × 2.10 m', '550 mm (d=475)', 'Vu = 875 ≤ φVc = 2,535 kN', 'Ø14 @ 150 mm B.W.'],
              ['F3 (for C3)', '1,030 kN', '1,422 kN', '2.50 × 2.30 m', '650 mm (d=575)', 'Vu = 1,148 ≤ φVc = 3,429 kN', 'Ø16 @ 150 mm B.W.'],
            ],
            [13, 13, 13, 14, 15, 18, 14],
            true,
            60
          ),
          pCaption('Table A.4: Isolated Pad Footing (F1–F3) Bearing, Punching Shear, and Flexural Schedule.'),
          pBody(
            'Grade Tie Beams: All column footings are interconnected in both orthogonal directions by continuous 300 × 600 mm reinforced concrete tie beams (top & bottom 4 Ø16 mm, Ø10 @ 150 mm stirrups) to prevent differential settlement and safely support ground-floor exterior masonry walls.'
          ),
          pBody(
            'Staircase Sizing: The central reinforced concrete staircase features 22 steps (0.30 m run × 0.15 m rise, 180 mm waist slab) designed under factored load wu = 16.80 kN/m². Main flexural steel consists of Ø14 @ 150 mm bars with Ø10 @ 200 mm distribution rebar, anchored into floor landing beams.'
          ),

          pageBreak(),

          // ==================== PAGE 13: APPENDIX B (Part 1) ====================
          pH1('APPENDIX B'),
          pH2('ARCHITECTURAL PROGRAM, SITE COORDINATES & OPENING SCHEDULES (PLOT 1020)'),
          pBody(
            'Owner: Mohammed Odeh Jwaied Al-Balawi · Engineering Consultancy: Al-Otaibi Engineering Consultancy (License No. 3303, Eng. Khaled Turki Al-Otaibi, Director; Arch. Hamed Qasim #91970; Eng. Mahmoud Al-Bawab #256664) · Location: Plot No. 1020, Al-Maseef 1 District, Tabuk · Land Area: 32.00 m × 25.00 m = 800.00 m² · Total Built-Up Area: 1,168.25 m² · Maximum Building Height: 11.30 m.'
          ),

          buildTable(
            ['Coordinate ID', 'North (Latitude)', 'East (Longitude)', 'Boundary Direction', 'Adjacent Feature', 'Required Setback'],
            [
              ['9177381', '28.44040737° N', '36.53455940° E', 'North', 'Plot No. 1019', '2.00 m'],
              ['9177382', '28.44018822° N', '36.53449927° E', 'East', '6.00 m Pedestrian Walkway', '2.00 m'],
              ['9177384', '28.44047540° N', '36.53424204° E', 'South', 'Plot No. 1021', '2.00 m / 3.00 m'],
              ['9177385', '28.44025626° N', '36.53418191° E', 'West', '20.00 m Main Street', '7.80 m'],
            ],
            [13, 18, 18, 13, 21, 17],
            true,
            60
          ),
          pCaption('Table B.1: Site Coordinates (UTM/WGS84) and Municipal Boundary Setbacks (Plot 1020).'),

          buildTable(
            ['Floor / Architectural Element', 'Built-Up Area (m²)', 'Plot / Floor Ratio', 'Finish Level', 'Program / Occupancy'],
            [
              ['Ground Floor', '436.61 m²', '54.58% of Plot', '+0.60 m (4 steps)', 'Units 1 & 2 (Majlis, Dining, Kitchen, Bedrooms)'],
              ['Ground Annex (Mashab)', '27.70 m²', '3.46% of Plot', '+0.15 m', 'External Reception Lounge (4.40 × 5.90 m)'],
              ['First Floor', '471.86 m²', '58.98% of Plot', '+4.20 m (h = 3.60 m)', 'Units 3 & 4 (Living, Majlis, Bedrooms, Elevator)'],
              ['Upper Annex (Penthouse)', '232.08 m²', '49.17% of First Flr', '+7.80 m (h = 3.60 m)', 'Penthouse Residence + Open Roof Terrace'],
              ['Stairwell Core & Parapet', '40.00 m² (Core)', 'Included above', '+9.80 / +11.30 m', 'Stairwell Deck (+9.80 m) & Parapet (+11.30 m)'],
              ['Total Built-Up Area', '1,168.25 m²', 'FAR = 1.46', 'Max Height 11.30 m', '4 Residential Units + Mashab'],
            ],
            [23, 16, 17, 17, 27],
            true,
            60
          ),
          pCaption('Table B.2: Architectural Area Schedule, Floor Elevations, and Section Assembly Layers.'),

          pageBreak(),

          // ==================== PAGE 14: APPENDIX B (Part 2) ====================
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
            [10, 18, 16, 8, 48],
            true,
            50
          ),
          pCaption('Table B.3: Complete Door (D1–D6) and Window (W1–W6) Schedules from Blueprints (Facade RAL 9002, 8008, 1024).'),
          pBody(
            'Exterior Architecture & Site Details: The building features approved decorative paint coatings corresponding to RAL 9002 (Grey White / Off-White), RAL 8008 (Olive Brown), and RAL 1024 (Ochre Yellow). Total perimeter boundary fence length is 114.00 linear meters, and cantilevered balcony projections total 21.00 linear meters.'
          ),

          pageBreak(),

          // ==================== PAGE 15: APPENDIX C (Part 1) ====================
          pH1('APPENDIX C'),
          pH2('BILL OF QUANTITIES (BOQ) & 30-YEAR LIFE-CYCLE COST WORKSHEETS'),
          pBody(
            'Table C.1 presents the elemental Bill of Quantities and comprehensive construction cost estimate for Plot No. 1020 (1,168.25 m² BUA + 114.00 m perimeter fence), calibrated against Q4 2026 contracting rates in Tabuk, KSA.'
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
            true,
            50
          ),
          pCaption('Table C.1: Elemental Bill of Quantities (BOQ) and Construction Cost Estimate (SAR).'),

          pageBreak(),

          // ==================== PAGE 16: APPENDIX C (Part 2) ====================
          pBody(
            'The life-cycle cost (LCC) model evaluates the total economic impact over a 30-year operational life using the Present Worth Factor formulation PWF = [(1 + r)^n − 1] / [r (1 + r)^n], where r represents the real discount rate and n = 30 years. Operational expenditures include HVAC electricity consumption under SBC 602 thermal performance, periodic facade recoating, roof waterproofing membrane replacement at Year 15, and routine building maintenance.'
          ),
          buildTable(
            ['Real Discount Rate (30-Yr Horizon)', 'PWF', 'Alt 1: Ribbed Slab LCC', 'Alt 2: Flat Plate LCC', 'Net Savings (Alt 1 vs. Alt 2)'],
            [
              ['2.0% Real Discount Rate', '22.40', 'SAR 2,163,849', 'SAR 2,337,522', 'SAR 173,673 Saved'],
              ['3.0% Real Discount Rate (Base)', '19.60', 'SAR 2,117,929', 'SAR 2,283,782', 'SAR 165,853 Saved'],
              ['5.0% Real Discount Rate', '15.37', 'SAR 2,048,557', 'SAR 2,202,546', 'SAR 153,989 Saved'],
            ],
            [26, 12, 21, 21, 20],
            false,
            60
          ),
          pCaption('Table C.2: 30-Year Life-Cycle Cost Sensitivity across Real Discount Rates (2%, 3%, 5%).'),
          pBody(
            'Conclusion of Worksheets: Across all macroeconomic scenarios, Alternative 1 (300 mm Ribbed Slab) demonstrates robust financial and operational superiority, saving between SAR 153,989 and SAR 173,673 in 30-year present value. The capstone design is verified as complete, code-compliant, and fully prepared for submission.'
          ),
        ],
      },
    ],
  });

  const outDir = path.resolve(process.cwd(), 'public');
  if (!fs.existsSync(outDir)) {
    fs.mkdirSync(outDir, { recursive: true });
  }
  const docxPath = path.join(outDir, 'CIVE498_Graduation_Project_Report_Tabuk_Plot1020.docx');
  const pdfPath = path.join(outDir, 'CIVE498_Graduation_Project_Report_Tabuk_Plot1020.pdf');

  const buf = await Packer.toBuffer(doc);
  fs.writeFileSync(docxPath, buf);
  console.log(`Generated ${docxPath} (${buf.length} bytes)`);

  // Convert to high-fidelity PDF via headless LibreOffice
  console.log('Converting DOCX to PDF using LibreOffice...');
  try {
    execSync(`soffice --headless --convert-to pdf --outdir "${outDir}" "${docxPath}"`, {
      stdio: 'inherit',
    });
    if (fs.existsSync(pdfPath)) {
      const pdfStat = fs.statSync(pdfPath);
      console.log(`Successfully generated ${pdfPath} (${pdfStat.size} bytes)`);
    }
  } catch (err) {
    console.error('Error during LibreOffice PDF conversion:', err);
  }
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
