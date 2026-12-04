import React from 'react';
import { EngineeringCalculations } from '../utils/structuralCalculations';

export const WorkflowDiagramSvg: React.FC = () => (
  <svg
    viewBox="0 0 680 280"
    className="w-full max-w-[600px] mx-auto my-4"
    role="img"
    aria-label="Three-phase civil engineering design methodology flowchart"
  >
    <defs>
      <marker id="arrowHead" markerWidth="10" markerHeight="10" refX="5" refY="5" orient="auto">
        <path d="M 0 0 L 10 5 L 0 10 z" fill="#1E3A8A" />
      </marker>
    </defs>

    {/* Stage 1 */}
    <rect x="40" y="14" width="600" height="62" rx="4" fill="#EFF6FF" stroke="#1E3A8A" strokeWidth="1.5" />
    <rect x="40" y="14" width="600" height="24" rx="4" fill="#1E3A8A" />
    <text x="340" y="30" textAnchor="middle" fill="#FFFFFF" fontSize="11.5" fontWeight="bold" fontFamily="Times New Roman, serif">
      PHASE 1: ARCHITECTURAL SYNTHESIS, SITE GEOTECHNICS &amp; CODE MAPPING
    </text>
    <text x="340" y="55" textAnchor="middle" fill="#1E293B" fontSize="11" fontFamily="Times New Roman, serif">
      Plot 1020 Geometry (1,168.25 m²) · Tabuk SBC 301 Seismic Zone (Ss, S1) · Gravity Load &amp; Material Definition
    </text>

    {/* Arrow 1 */}
    <line x1="340" y1="76" x2="340" y2="102" stroke="#1E3A8A" strokeWidth="2" markerEnd="url(#arrowHead)" />

    {/* Stage 2 */}
    <rect x="40" y="106" width="600" height="62" rx="4" fill="#EFF6FF" stroke="#1E3A8A" strokeWidth="1.5" />
    <rect x="40" y="106" width="600" height="24" rx="4" fill="#1E3A8A" />
    <text x="340" y="122" textAnchor="middle" fill="#FFFFFF" fontSize="11.5" fontWeight="bold" fontFamily="Times New Roman, serif">
      PHASE 2: 3D FINITE ELEMENT MODELING, ALTERNATIVE EVALUATION &amp; ITERATION
    </text>
    <text x="340" y="147" textAnchor="middle" fill="#1E293B" fontSize="11" fontFamily="Times New Roman, serif">
      Ribbed vs. Flat Plate vs. Solid Slab · Lateral Drift (&lt; 2.0%) · Punching Shear &amp; Rebar Optimization
    </text>

    {/* Arrow 2 */}
    <line x1="340" y1="168" x2="340" y2="194" stroke="#1E3A8A" strokeWidth="2" markerEnd="url(#arrowHead)" />

    {/* Stage 3 */}
    <rect x="40" y="198" width="600" height="62" rx="4" fill="#EFF6FF" stroke="#1E3A8A" strokeWidth="1.5" />
    <rect x="40" y="198" width="600" height="24" rx="4" fill="#1E3A8A" />
    <text x="340" y="214" textAnchor="middle" fill="#FFFFFF" fontSize="11.5" fontWeight="bold" fontFamily="Times New Roman, serif">
      PHASE 3: ELEMENT DESIGN, HAND VALIDATION &amp; 30-YEAR LIFE-CYCLE ASSESSMENT
    </text>
    <text x="340" y="239" textAnchor="middle" fill="#1E293B" fontSize="11" fontFamily="Times New Roman, serif">
      SBC 304 Slabs, Beams, Columns &amp; Footings · Sustainability &amp; Safety Audit · BOQ &amp; Economic Selection
    </text>
  </svg>
);

export const SpectrumChartSvg: React.FC<{ calc: EngineeringCalculations }> = ({ calc }) => {
  const pts = calc.seismic.spectrumPoints;
  const maxSa = Math.max(...pts.map((p) => p.sa), 0.45);
  const w = 580;
  const h = 230;
  const padL = 55;
  const padR = 25;
  const padT = 22;
  const padB = 40;
  const plotW = w - padL - padR;
  const plotH = h - padT - padB;

  const toX = (t: number) => padL + (t / 2.5) * plotW;
  const toY = (sa: number) => padT + plotH - (sa / (maxSa * 1.15)) * plotH;

  const pathD = pts
    .map((p, i) => `${i === 0 ? 'M' : 'L'} ${toX(p.period).toFixed(1)} ${toY(p.sa).toFixed(1)}`)
    .join(' ');

  const tDesignX = toX(Math.min(calc.seismic.tDesign, 2.5));
  const csY = toY(calc.seismic.sds);

  return (
    <svg
      viewBox={`0 0 ${w} ${h}`}
      className="w-full max-w-[580px] mx-auto my-3 border border-stone-200 bg-white"
      role="img"
      aria-label="SBC 301 Design Response Spectrum for Tabuk"
    >
      {/* Grid lines */}
      {[0.1, 0.2, 0.3, 0.4].map((val) => {
        if (val > maxSa * 1.1) return null;
        const y = toY(val);
        return (
          <g key={val}>
            <line x1={padL} y1={y} x2={w - padR} y2={y} stroke="#E5E7EB" strokeDasharray="3 3" />
            <text x={padL - 8} y={y + 3} textAnchor="end" fontSize="9.5" fill="#4B5563" fontFamily="Times New Roman, serif">
              {val.toFixed(2)}
            </text>
          </g>
        );
      })}
      {[0, 0.5, 1.0, 1.5, 2.0, 2.5].map((t) => {
        const x = toX(t);
        return (
          <g key={t}>
            <line x1={x} y1={padT} x2={x} y2={h - padB} stroke="#E5E7EB" strokeDasharray="3 3" />
            <text x={x} y={h - padB + 14} textAnchor="middle" fontSize="9.5" fill="#4B5563" fontFamily="Times New Roman, serif">
              {t.toFixed(1)}
            </text>
          </g>
        );
      })}

      {/* Axes */}
      <line x1={padL} y1={padT} x2={padL} y2={h - padB} stroke="#111827" strokeWidth="1.2" />
      <line x1={padL} y1={h - padB} x2={w - padR} y2={h - padB} stroke="#111827" strokeWidth="1.2" />

      {/* Spectrum curve */}
      <path d={pathD} fill="none" stroke="#1E3A8A" strokeWidth="2.2" />

      {/* Fundamental Period Indicator */}
      <line x1={tDesignX} y1={padT} x2={tDesignX} y2={h - padB} stroke="#9A3412" strokeWidth="1.2" strokeDasharray="4 3" />
      <circle cx={tDesignX} cy={csY} r="3.5" fill="#9A3412" />
      <text
        x={tDesignX + 6}
        y={padT + 14}
        fontSize="9.5"
        fontWeight="bold"
        fill="#9A3412"
        fontFamily="Times New Roman, serif"
      >
        T = {calc.seismic.tDesign} s (SDS = {calc.seismic.sds}g)
      </text>

      {/* Axis Labels */}
      <text x={w / 2} y={h - 8} textAnchor="middle" fontSize="10.5" fontWeight="bold" fill="#111827" fontFamily="Times New Roman, serif">
        Fundamental Period T (seconds)
      </text>
      <text
        x={15}
        y={h / 2}
        textAnchor="middle"
        fontSize="10.5"
        fontWeight="bold"
        fill="#111827"
        fontFamily="Times New Roman, serif"
        transform={`rotate(-90 15 ${h / 2})`}
      >
        Spectral Acceleration Sa (g)
      </text>
    </svg>
  );
};

export const FramingSchematicSvg: React.FC = () => (
  <svg
    viewBox="0 0 640 310"
    className="w-full max-w-[600px] mx-auto my-3 border border-stone-300 bg-white"
    role="img"
    aria-label="Plot 1020 structural grid and framing schematic"
  >
    {/* Plot boundary */}
    <rect x="30" y="20" width="580" height="270" fill="#FAFAF9" stroke="#9CA3AF" strokeDasharray="6 4" strokeWidth="1" />
    <text x="42" y="36" fontSize="9.5" fill="#4B5563" fontFamily="Times New Roman, serif">
      Site Boundary: 32.00 m (E-W) × 25.00 m (N-S) = 800.00 m² · North Setback 2.00 m · West Street 20 m (7.80 m setback)
    </text>

    {/* Main Building Structural Footprint */}
    <rect x="135" y="54" width="420" height="205" fill="#EFF6FF" stroke="#1E3A8A" strokeWidth="1.5" />

    {/* Ground Annex (Mashab) in NW corner */}
    <rect x="44" y="54" width="66" height="86" fill="#F3F4F6" stroke="#374151" strokeWidth="1.2" />
    <text x="77" y="95" textAnchor="middle" fontSize="9" fill="#111827" fontFamily="Times New Roman, serif">
      Mashab
    </text>
    <text x="77" y="108" textAnchor="middle" fontSize="8.5" fill="#4B5563" fontFamily="Times New Roman, serif">
      27.70 m²
    </text>

    {/* Structural Grid Lines Vertical */}
    {[135, 225, 310, 395, 480, 555].map((x, idx) => (
      <g key={x}>
        <line x1={x} y1="48" x2={x} y2="265" stroke="#93C5FD" strokeWidth="0.9" strokeDasharray="4 2" />
        <circle cx={x} cy="45" r="7" fill="#FFFFFF" stroke="#1E3A8A" strokeWidth="1" />
        <text x={x} y="48.5" textAnchor="middle" fontSize="8.5" fontWeight="bold" fill="#1E3A8A" fontFamily="Times New Roman, serif">
          {['1', '4', '8', '11', '14', '17'][idx]}
        </text>
      </g>
    ))}

    {/* Structural Grid Lines Horizontal */}
    {[54, 108, 162, 212, 259].map((y, idx) => (
      <g key={y}>
        <line x1="128" y1={y} x2="562" y2={y} stroke="#93C5FD" strokeWidth="0.9" strokeDasharray="4 2" />
        <circle cx="122" cy={y} r="7" fill="#FFFFFF" stroke="#1E3A8A" strokeWidth="1" />
        <text x="122" y={y + 3} textAnchor="middle" fontSize="8.5" fontWeight="bold" fill="#1E3A8A" fontFamily="Times New Roman, serif">
          {['1', '4', '6', '9', '12'][idx]}
        </text>
      </g>
    ))}

    {/* Stairwell & Elevator Core */}
    <rect x="275" y="114" width="68" height="44" fill="#DBEAFE" stroke="#1E3A8A" strokeWidth="1.5" />
    <text x="309" y="134" textAnchor="middle" fontSize="8.5" fontWeight="bold" fill="#1E3A8A" fontFamily="Times New Roman, serif">
      Stair &amp; Lift
    </text>
    <text x="309" y="146" textAnchor="middle" fontSize="8" fill="#1E3A8A" fontFamily="Times New Roman, serif">
      Core (40 m²)
    </text>

    {/* Columns at Grid Intersections */}
    {[135, 225, 310, 395, 480, 555].map((x) =>
      [54, 108, 162, 212, 259].map((y) => (
        <rect key={`${x}-${y}`} x={x - 3.5} y={y - 2.5} width="7" height="5" fill="#1E3A8A" />
      ))
    )}

    {/* Rib direction arrows */}
    <line x1="165" y1="78" x2="205" y2="78" stroke="#9A3412" strokeWidth="1.3" />
    <line x1="165" y1="84" x2="205" y2="84" stroke="#9A3412" strokeWidth="1.3" />
    <text x="180" y="96" textAnchor="middle" fontSize="8" fill="#9A3412" fontFamily="Times New Roman, serif">
      Rib Span 5.0m
    </text>

    <text x="345" y="280" textAnchor="middle" fontSize="9.5" fontWeight="bold" fill="#111827" fontFamily="Times New Roman, serif">
      Typical Structural Framing Plan (22.20 m × 21.00 m Footprint · Hidden Girders &amp; Columns at Grid Nodes)
    </text>
  </svg>
);

export const LccChartSvg: React.FC<{ calc: EngineeringCalculations }> = ({ calc }) => {
  const alts = calc.alternatives;
  const maxVal = Math.max(...alts.map((a) => a.lcc30YrSar));
  const w = 580;
  const h = 210;
  const padL = 70;
  const padB = 38;
  const padT = 24;
  const chartH = h - padT - padB;

  return (
    <svg
      viewBox={`0 0 ${w} ${h}`}
      className="w-full max-w-[580px] mx-auto my-3 border border-stone-200 bg-white"
      role="img"
      aria-label="Initial Construction Cost vs 30-Year Life-Cycle Cost Comparison"
    >
      {/* Horizontal grid */}
      {[0.5, 1.0, 1.5, 2.0, 2.5].map((m) => {
        const val = m * 1_000_000;
        if (val > maxVal * 1.15) return null;
        const y = padT + chartH - (val / (maxVal * 1.15)) * chartH;
        return (
          <g key={m}>
            <line x1={padL} y1={y} x2={w - 25} y2={y} stroke="#E5E7EB" strokeDasharray="3 3" />
            <text x={padL - 8} y={y + 3} textAnchor="end" fontSize="9" fill="#4B5563" fontFamily="Times New Roman, serif">
              {m.toFixed(1)}M
            </text>
          </g>
        );
      })}

      <line x1={padL} y1={padT} x2={padL} y2={h - padB} stroke="#111827" strokeWidth="1.2" />
      <line x1={padL} y1={h - padB} x2={w - 25} y2={h - padB} stroke="#111827" strokeWidth="1.2" />

      {alts.map((alt, i) => {
        const groupX = padL + 45 + i * 165;
        const initH = (alt.initialCostSar / (maxVal * 1.15)) * chartH;
        const lccH = (alt.lcc30YrSar / (maxVal * 1.15)) * chartH;
        const labelShort =
          alt.id === 'ribbed' ? 'Ribbed Slab' : alt.id === 'flat' ? 'Flat Plate' : 'Solid Beam-Slab';

        return (
          <g key={alt.id}>
            <rect
              x={groupX}
              y={h - padB - initH}
              width="36"
              height={initH}
              fill="#64748B"
            />
            <text
              x={groupX + 18}
              y={h - padB - initH - 4}
              textAnchor="middle"
              fontSize="8.5"
              fill="#334155"
              fontFamily="Times New Roman, serif"
            >
              {(alt.initialCostSar / 1e6).toFixed(2)}M
            </text>

            <rect
              x={groupX + 44}
              y={h - padB - lccH}
              width="36"
              height={lccH}
              fill={alt.id === 'ribbed' ? '#1E3A8A' : '#94A3B8'}
            />
            <text
              x={groupX + 62}
              y={h - padB - lccH - 4}
              textAnchor="middle"
              fontSize="8.5"
              fontWeight="bold"
              fill={alt.id === 'ribbed' ? '#1E3A8A' : '#334155'}
              fontFamily="Times New Roman, serif"
            >
              {(alt.lcc30YrSar / 1e6).toFixed(2)}M
            </text>

            <text
              x={groupX + 40}
              y={h - padB + 15}
              textAnchor="middle"
              fontSize="10"
              fontWeight="bold"
              fill="#111827"
              fontFamily="Times New Roman, serif"
            >
              {labelShort}
            </text>
          </g>
        );
      })}

      {/* Legend */}
      <rect x={padL + 10} y={7} width="10" height="10" fill="#64748B" />
      <text x={padL + 24} y={15} fontSize="9" fill="#111827" fontFamily="Times New Roman, serif">
        Initial Construction Cost (SAR)
      </text>
      <rect x={padL + 185} y={7} width="10" height="10" fill="#1E3A8A" />
      <text x={padL + 199} y={15} fontSize="9" fill="#111827" fontFamily="Times New Roman, serif">
        30-Year Net Present Life-Cycle Cost (SAR)
      </text>
    </svg>
  );
};
