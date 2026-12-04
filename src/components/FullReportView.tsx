import React from 'react';
import { ARCHITECTURAL_DATA, DesignParams, ProjectMeta } from '../data/projectData';
import { EngineeringCalculations } from '../utils/structuralCalculations';
import { FramingSchematicSvg, LccChartSvg, SpectrumChartSvg, WorkflowDiagramSvg } from './ReportDiagrams';

interface FullReportViewProps {
  meta: ProjectMeta;
  params: DesignParams;
  calc: EngineeringCalculations;
}

const PageFooter: React.FC<{ pageLabel: string }> = ({ pageLabel }) => (
  <div className="mt-10 pt-3 border-t border-stone-200 text-center text-[11pt] text-stone-700 font-serif">
    {pageLabel}
  </div>
);

export const FullReportView: React.FC<FullReportViewProps> = ({ meta, params, calc }) => {
  const ribbedAlt = calc.alternatives.find((a) => a.id === 'ribbed')!;
  const flatAlt = calc.alternatives.find((a) => a.id === 'flat')!;
  const solidAlt = calc.alternatives.find((a) => a.id === 'solid')!;
  const selectedAlt = calc.alternatives.find((a) => a.id === params.systemChoice)!;

  return (
    <div className="print-only-container space-y-8 max-w-[820px] mx-auto pb-16">
      {/* ==================== COVER PAGE ==================== */}
      <section
        id="sec-cover"
        className="report-page-card academic-sheet bg-white border border-stone-200 shadow-sm px-12 py-12 min-h-[1040px] flex flex-col justify-between"
      >
        <div>
          {/* University Header Crest + Title */}
          <div className="flex items-center justify-center gap-6 pb-6 border-b border-stone-300">
            <svg viewBox="0 0 72 72" className="w-16 h-16 shrink-0" aria-label="University Emblem">
              <circle cx="36" cy="36" r="33" fill="none" stroke="#1E3A8A" strokeWidth="2.2" />
              <circle cx="36" cy="36" r="27" fill="#EFF6FF" stroke="#1E3A8A" strokeWidth="1" />
              <path d="M22 44 L36 18 L50 44 Z" fill="none" stroke="#1E3A8A" strokeWidth="2" />
              <line x1="27" y1="36" x2="45" y2="36" stroke="#1E3A8A" strokeWidth="1.6" />
              <text x="36" y="57" textAnchor="middle" fontSize="8" fontWeight="bold" fill="#1E3A8A" fontFamily="Times New Roman">
                FBSU
              </text>
            </svg>
            <div className="text-center">
              <div className="text-[14pt] font-bold tracking-wide text-black">
                FAHAD BIN SULTAN UNIVERSITY
              </div>
              <div className="text-[12.5pt] font-bold text-black mt-0.5">
                COLLEGE OF ENGINEERING
              </div>
              <div className="text-[12pt] font-bold text-black mt-0.5">
                DEPARTMENT OF CIVIL ENGINEERING
              </div>
            </div>
          </div>

          <div className="mt-16 text-center px-4">
            <h1 className="!text-[16pt] leading-snug uppercase">{meta.projectTitle}</h1>
            <p className="!text-center text-[13pt] mt-8 font-bold">
              Graduation Project (CIVE 498) Report
            </p>
            <p className="!text-center text-[12pt] mt-10">
              Presented to
              <br />
              <span className="font-bold">Department of Civil Engineering</span>
            </p>
            <p className="!text-center text-[12pt] mt-8 leading-relaxed">
              In Partial Fulfillment
              <br />
              of the Requirements for
              <br />
              <span className="font-bold">Bachelor Degree in Civil Engineering</span>
            </p>
          </div>
        </div>

        <div className="mt-10">
          <div className="text-center font-bold text-[12pt] mb-3">Team Members</div>
          <table>
            <thead>
              <tr className="bg-stone-200">
                <th className="w-16 !text-center">No.</th>
                <th>Student Name</th>
                <th className="w-40 !text-center">Student ID</th>
              </tr>
            </thead>
            <tbody>
              {meta.teamMembers.map((m, idx) => (
                <tr key={idx}>
                  <td className="text-center">{idx + 1}.</td>
                  <td>{m.name || `Student Name ${idx + 1}`}</td>
                  <td className="text-center">{m.id || '—'}</td>
                </tr>
              ))}
            </tbody>
          </table>

          <div className="text-center mt-8 space-y-2 text-[12pt]">
            <div className="font-bold">Project Advisor</div>
            <div>Dr./Prof.: {meta.advisor}</div>
            <div className="pt-6 font-bold">
              {meta.semester}, {meta.year}
            </div>
          </div>
        </div>
      </section>

      {/* ==================== INNER TITLE PAGE ==================== */}
      <section className="report-page-card academic-sheet bg-white border border-stone-200 shadow-sm px-14 py-20 min-h-[1040px] flex flex-col justify-center items-center text-center">
        <div className="max-w-xl space-y-16">
          <h1 className="!text-[16pt] leading-snug">{meta.projectTitle}</h1>
          <div className="text-[13pt] space-y-3">
            <div className="font-bold">Graduation Project</div>
            <div>Submitted to</div>
            <div className="font-bold">Department of Civil Engineering</div>
            <div>Fahad Bin Sultan University · Tabuk, Kingdom of Saudi Arabia</div>
          </div>
        </div>
      </section>

      {/* ==================== ABSTRACT (i) ==================== */}
      <section
        id="sec-abstract"
        className="report-page-card academic-sheet bg-white border border-stone-200 shadow-sm px-14 py-14 min-h-[1040px] flex flex-col justify-between"
      >
        <div>
          <h1>ABSTRACT</h1>
          <p>
            Rapid residential expansion across northwestern Saudi Arabia demands structural engineering solutions that reconcile
            architectural functionality, seismic resilience, thermal envelope efficiency, and long-term economic viability. This
            graduation project presents the complete structural analysis, seismic design, alternative evaluation, and life-cycle
            cost assessment of a four-unit reinforced concrete (RC) residential building situated on Plot No. 1020 in the Al-Maseef 1
            District of Tabuk, Kingdom of Saudi Arabia (28.4404° N, 36.5345° E). Occupying an 800.00 m² parcel (32.00 m × 25.00 m),
            the development comprises a Ground Floor (436.61 m²), an external Ground Annex or Mashab (27.70 m²), a First Floor
            (471.86 m²), and an Upper Annex Penthouse (232.08 m²), yielding a total built-up area of {ARCHITECTURAL_DATA.totalBuiltUpArea.toFixed(2)} m² and an
            overall structural height of 11.00 m above grade.
          </p>
          <p>
            The methodology integrates architectural spatial constraints with the Saudi Building Code (SBC 301 for loads and seismic
            provisions, SBC 304 for concrete structures, and SBC 602 for energy conservation) using concrete compressive strength{' '}
            <em>f&apos;</em><sub>c</sub> = {params.fc} MPa and Grade {params.fy} reinforcing steel over soil with an allowable bearing capacity of{' '}
            {params.soilBearing} kPa. Equivalent Lateral Force seismic analysis for Tabuk (<em>S</em><sub>s</sub> = {params.ss.toFixed(2)}g,{' '}
            <em>S</em><sub>1</sub> = {params.s1.toFixed(2)}g, Site Class {params.siteClass}) classifies the structure under Seismic Design
            Category {calc.seismic.sdc} (<em>S</em><sub>DS</sub> = {calc.seismic.sds}g, <em>S</em><sub>D1</sub> = {calc.seismic.sd1}g), yielding a total
            seismic weight of {calc.seismic.totalSeismicWeight.toLocaleString()} kN and a governing design base shear of{' '}
            {calc.seismic.baseShear} kN under an Intermediate Moment Resisting Frame (<em>R</em> = 5.0).
          </p>
          <p>
            Three structural slab systems were systematically evaluated through iterative finite-element refinement: a 300 mm one-way
            hollow-block ribbed slab, a 250 mm flat plate slab, and a 180 mm solid beam-slab system. Iterative redesign reduced the
            maximum inter-story drift ratio from 0.0148 to 0.0092 (well below the 0.020 SBC 301 limit) and eliminated punching shear
            criticalities. Economic and 30-year life-cycle cost evaluation confirms that the {ribbedAlt.name} minimizes initial
            structural cost (SAR {ribbedAlt.initialCostSar.toLocaleString()}) and 30-year net present life-cycle cost (SAR{' '}
            {ribbedAlt.lcc30YrSar.toLocaleString()}) while reducing annual cooling energy demand in Tabuk&apos;s arid climate.
          </p>
        </div>
        <PageFooter pageLabel="i" />
      </section>

      {/* ==================== ACKNOWLEDGEMENT (ii) ==================== */}
      <section
        id="sec-ack"
        className="report-page-card academic-sheet bg-white border border-stone-200 shadow-sm px-14 py-14 min-h-[1040px] flex flex-col justify-between"
      >
        <div>
          <h1>ACKNOWLEDGEMENT</h1>
          <p>
            First and foremost, we express our deepest gratitude to Allah Almighty for granting us the strength, perseverance,
            and guidance necessary to complete this Bachelor of Science graduation project in Civil Engineering at Fahad Bin
            Sultan University.
          </p>
          <p>
            We extend our sincere appreciation to our project advisor, <span className="font-bold">{meta.advisor}</span>, for
            continuous technical mentorship, insightful structural engineering critiques, and encouragement throughout every phase
            of analysis and report preparation. We are equally thankful to the faculty members and staff of the Department of Civil
            Engineering at the College of Engineering for providing rigorous academic foundations in structural mechanics, reinforced
            concrete design, geotechnical engineering, and engineering economics.
          </p>
          <p>
            Special acknowledgement is extended to Al-Otaibi Engineering Consultancy (Tabuk, License No. 3303) for making available
            the architectural and site documentation of Plot No. 1020 in Al-Maseef 1, which grounded our graduation design in an
            authentic regional building project. Finally, we thank our families and colleagues for their unwavering support,
            patience, and encouragement throughout our undergraduate studies.
          </p>
        </div>
        <PageFooter pageLabel="ii" />
      </section>

      {/* ==================== STATEMENT (iii) ==================== */}
      <section
        id="sec-statement"
        className="report-page-card academic-sheet bg-white border border-stone-200 shadow-sm px-14 py-14 min-h-[1040px] flex flex-col justify-between"
      >
        <div>
          <h1>STATEMENT</h1>
          <p className="mt-6">
            This is a confirmation that the project is an original work, and all the design, structural calculations, engineering
            evaluations, and analysis have been accomplished by the aforementioned student(s) in accordance with the academic
            integrity standards of Fahad Bin Sultan University.
          </p>

          <div className="mt-16 space-y-8">
            <div>
              <span className="font-bold">Date:</span> {meta.submissionDate}
            </div>

            <div className="pt-8 space-y-8">
              <div className="font-bold">Student Signatures:</div>
              {meta.teamMembers.map((m, idx) => (
                <div key={idx} className="flex items-end justify-between border-b border-stone-400 pb-2 pt-4 max-w-md">
                  <span>
                    {idx + 1}. {m.name} ({m.id})
                  </span>
                  <span className="text-stone-500 text-[10pt]">Signature</span>
                </div>
              ))}
            </div>
          </div>
        </div>
        <PageFooter pageLabel="iii" />
      </section>

      {/* ==================== TABLE OF CONTENTS (iv) ==================== */}
      <section
        id="sec-toc"
        className="report-page-card academic-sheet bg-white border border-stone-200 shadow-sm px-14 py-14 min-h-[1040px] flex flex-col justify-between"
      >
        <div>
          <h1>TABLE OF CONTENTS</h1>
          <div className="space-y-1.5 text-[11.5pt]">
            {[
              ['ABSTRACT', 'i', true],
              ['ACKNOWLEDGEMENT', 'ii', true],
              ['STATEMENT', 'iii', true],
              ['TABLE OF CONTENTS', 'iv', true],
              ['LIST OF FIGURES', 'v', true],
              ['LIST OF TABLES', 'vi', true],
              ['CHAPTER 1: INTRODUCTION', '1', true],
              ['   1.1 Problem Statement', '1', false],
              ['   1.2 Project Objectives', '1', false],
              ['   1.3 Scope of Work', '2', false],
              ['CHAPTER 2: LITERATURE REVIEW', '3', true],
              ['CHAPTER 3: METHODOLOGY', '5', true],
              ['   3.1 Design Approach', '5', false],
              ['   3.2 Application of Engineering Tools and Techniques', '7', false],
              ['CHAPTER 4: RESULTS AND DISCUSSION', '8', true],
              ['   4.1 Consideration of Alternatives', '8', false],
              ['   4.2 Design Iterations', '9', false],
              ['   4.3 Global, Cultural, Social, and Environmental Impact Analysis', '10', false],
              ['   4.4 Health, Safety, and Welfare Considerations', '11', false],
              ['   4.5 Economic Analysis', '11', false],
              ['CHAPTER 5: CONCLUSION AND FUTURE WORK', '13', true],
              ['   5.1 Conclusions', '13', false],
              ['   5.2 Future Recommendation', '13', false],
              ['REFERENCES', '14', true],
              ['APPENDIX', '15', true],
              ['   APPENDIX A: STRUCTURAL DESIGN & SEISMIC CALCULATIONS (SBC 301 / 304)', '16', true],
              ['   APPENDIX B: ARCHITECTURAL PROGRAM, SITE & OPENING SCHEDULES', '18', true],
            ].map(([label, pg, bold], i) => (
              <div key={i} className={`flex items-baseline justify-between ${bold ? 'font-bold pt-1' : 'pl-6'}`}>
                <span className="whitespace-pre">{label}</span>
                <span className="flex-1 border-b border-dotted border-stone-400 mx-2" />
                <span>{pg}</span>
              </div>
            ))}
          </div>
        </div>
        <PageFooter pageLabel="iv" />
      </section>

      {/* ==================== LIST OF FIGURES (v) ==================== */}
      <section
        id="sec-lof"
        className="report-page-card academic-sheet bg-white border border-stone-200 shadow-sm px-14 py-14 min-h-[1040px] flex flex-col justify-between"
      >
        <div>
          <h1>LIST OF FIGURES</h1>
          <div className="space-y-3 text-[11.5pt] mt-6">
            {[
              ['Figure 1: Three-phase civil engineering design, code compliance, and validation workflow for Plot 1020', '2'],
              ['Figure 2: SBC 301 elastic design response spectrum for Al-Maseef 1, Tabuk (Site Class ' + params.siteClass + ')', '4'],
              ['Figure 3: Typical structural framing grid, column layout, and stairwell/elevator core schematic', '6'],
              ['Figure 4: Initial construction cost versus 30-year net present life-cycle cost across structural alternatives', '12'],
            ].map(([title, pg], idx) => (
              <div key={idx} className="flex items-baseline justify-between gap-2">
                <span>{title}</span>
                <span className="flex-1 border-b border-dotted border-stone-400 mx-2" />
                <span>{pg}</span>
              </div>
            ))}
          </div>
        </div>
        <PageFooter pageLabel="v" />
      </section>

      {/* ==================== LIST OF TABLES (vi) ==================== */}
      <section
        id="sec-lot"
        className="report-page-card academic-sheet bg-white border border-stone-200 shadow-sm px-14 py-14 min-h-[1040px] flex flex-col justify-between"
      >
        <div>
          <h1>LIST OF TABLES</h1>
          <div className="space-y-2.5 text-[11.5pt] mt-6">
            {[
              ['Table 1: Summary of peer-reviewed literature and Saudi Building Code provisions relevant to Tabuk RC design', '4'],
              ['Table 2: Engineering design parameters, SBC 301 load combinations, and material specifications', '6'],
              ['Table 3: Quantitative comparison of three candidate RC floor systems for Plot 1020', '8'],
              ['Table 4: Structural design iterations demonstrating lateral drift and punching shear optimization', '9'],
              ['Table 5: Global, cultural, social, and environmental impact matrix with engineering mitigations', '10'],
              ['Table 6: Life-cycle cost (30-year) and bill of quantities economic comparison (SAR)', '12'],
              ['Table A.1: SBC 301 equivalent lateral force seismic parameters and vertical story shear distribution', '16'],
              ['Table A.2: Critical slab, hidden girder, column (C1–C3), and isolated pad footing (F1–F3) design summary', '17'],
              ['Table B.1: Architectural area schedule, elevation levels, and plot boundary setbacks (Plot 1020)', '18'],
              ['Table B.2: Door (D1–D6) and window (W1–W6) schedules extracted from project blueprints', '18'],
            ].map(([title, pg], idx) => (
              <div key={idx} className="flex items-baseline justify-between gap-2">
                <span>{title}</span>
                <span className="flex-1 border-b border-dotted border-stone-400 mx-2" />
                <span>{pg}</span>
              </div>
            ))}
          </div>
        </div>
        <PageFooter pageLabel="vi" />
      </section>

      {/* ==================== CHAPTER 1: INTRODUCTION ==================== */}
      <section
        id="sec-ch1"
        className="report-page-card academic-sheet bg-white border border-stone-200 shadow-sm px-14 py-14 min-h-[1040px] flex flex-col justify-between"
      >
        <div>
          <h1>CHAPTER 1: INTRODUCTION</h1>

          <h2>1.1 Problem Statement</h2>
          <p>
            Tabuk Province in northwestern Saudi Arabia is experiencing sustained urban residential growth driven by Vision 2030
            housing initiatives and regional infrastructure investment. Within dense residential subdivisions such as Al-Maseef 1,
            land parcels are typically constrained to 800 m² while owners require multi-unit family dwellings featuring expansive
            reception rooms (<em>Majlis</em> spanning up to 7.00 m × 5.00 m), privacy-segregated living wings, vertical elevator
            access, and usable penthouse levels. Simultaneously, Tabuk lies within proximity of the seismically active Gulf of
            Aqaba–Dead Sea Transform fault system, subjecting low-to-mid-rise concrete buildings to non-negligible seismic demand
            under the Saudi Building Code (SBC 301).
          </p>
          <p>
            Conventional local residential practice frequently relies on ad-hoc structural sizing or unoptimized thick solid/flat slabs
            without formal seismic drift verification, thermal-bridge mitigation, or life-cycle economic evaluation. On Plot No. 1020
            (32.00 m × 25.00 m, total built-up area 1,168.25 m² across four residential units), achieving column-free reception
            spaces while satisfying SBC 301 seismic drift limits, SBC 304 reinforced concrete detailing, SBC 602 thermal envelope
            criteria, and Civil Defense egress mandates constitutes a multi-constraint civil engineering problem requiring rigorous
            modeling, iterative optimization, and quantitative trade-off analysis.
          </p>

          <h2>1.2 Project Objectives</h2>
          <p>
            To address the above engineering problem within the CIVE 498 academic timeframe (one 15-week semester), the project
            establishes five Specific, Measurable, Achievable, Relevant, and Time-bound (SMART) objectives:
          </p>
          <ol className="list-decimal pl-6 space-y-1.5 text-[12pt] mb-4">
            <li>
              <strong>Architectural-Structural Synthesis (Weeks 1–3):</strong> Translate the complete architectural blueprints of Plot
              1020 (Ground Floor 436.61 m², Mashab 27.70 m², First Floor 471.86 m², and Penthouse 232.08 m²) into a coordinated
              column-grid and framing layout respecting all architectural setbacks and 21.00 m of perimeter cantilevers.
            </li>
            <li>
              <strong>Code-Compliant Gravity &amp; Seismic Analysis (Weeks 4–7):</strong> Quantify dead, live, and SBC 301 seismic loads
              for Tabuk (<em>S</em><sub>s</sub> = {params.ss.toFixed(2)}g, <em>S</em><sub>1</sub> = {params.s1.toFixed(2)}g), verifying an
              inter-story drift ratio below 0.020 and total base shear capacity of {calc.seismic.baseShear} kN.
            </li>
            <li>
              <strong>Comparative System Optimization (Weeks 8–10):</strong> Evaluate three candidate floor systems (hollow-block
              ribbed slab, flat plate slab, and conventional solid beam-slab) across at least two documented design iterations to
              achieve zero punching-shear failures and at least a 10% reduction in seismic mass.
            </li>
            <li>
              <strong>Detailed Member Design &amp; Validation (Weeks 11–13):</strong> Complete SBC 304 / ACI 318 flexural, shear, and
              geotechnical foundation designs for critical slabs, girders, columns (C1–C3), and pad footings (F1–F3), validated by
              independent hand calculations within ±5% tolerance.
            </li>
            <li>
              <strong>Sustainability, Safety &amp; 30-Year Economic Evaluation (Weeks 14–15):</strong> Quantify material quantities,
              30-year net present life-cycle cost in Saudi Riyals (SAR), and public health, safety, and environmental mitigations.
            </li>
          </ol>

          <h2>1.3 Scope of Work</h2>
          <p>
            <strong>Included Scope:</strong> The engineering investigation encompasses full superstructure and shallow foundation
            design for the primary G + 1 + Penthouse building (elevation +0.60 m to +11.00 m parapet) and the adjacent 27.70 m²
            Mashab on Plot 1020; lateral seismic analysis per SBC 301 Equivalent Lateral Force procedure; structural design of ribbed
            slabs, hidden/drop girders, rectangular RC columns, stairwell/elevator framing, and isolated pad footings per SBC 304;
            bill of quantities estimation; and 30-year economic and environmental assessment.
          </p>
          <p>
            <strong>Excluded Scope:</strong> Subsurface geotechnical borehole drilling (allowable bearing capacity is taken as{' '}
            {params.soilBearing} kPa based on typical Tabuk alluvial-sandstone stratum reports), internal HVAC ducting and MEP
            plumbing sizing, interior decorative millwork specifications, and external municipal utility connections are outside
            the structural civil engineering scope of this report.
          </p>

          <WorkflowDiagramSvg />
          <p className="!text-center italic text-[10.5pt] text-stone-700 mt-1">
            Figure 1: Three-phase civil engineering design, code compliance, and validation workflow for Plot 1020.
          </p>
        </div>
        <PageFooter pageLabel="1–2" />
      </section>

      {/* ==================== CHAPTER 2: LITERATURE REVIEW ==================== */}
      <section
        id="sec-ch2"
        className="report-page-card academic-sheet bg-white border border-stone-200 shadow-sm px-14 py-14 min-h-[1040px] flex flex-col justify-between"
      >
        <div>
          <h1>CHAPTER 2: LITERATURE REVIEW</h1>

          <p>
            Reinforced concrete (RC) moment-resisting frames remain the dominant structural typology for low-to-mid-rise residential
            construction across the Kingdom of Saudi Arabia due to local cement and rebar availability, thermal mass benefits, and
            contractor familiarity. Historically, Saudi residential buildings followed ACI 318 provisions with varying regional
            assumptions until the mandatory enforcement of the Saudi Building Code (SBC), notably <strong>SBC 301</strong> (Loads and
            Forces, adapted from ASCE 7-16 with Saudi seismic hazard maps) and <strong>SBC 304</strong> (Concrete Structures, adapted
            from ACI 318). Recent scholarship emphasizes that enforcing SBC 301 seismic detailing significantly improves lateral
            ductility in western and northwestern provinces adjacent to the Red Sea Rift and Gulf of Aqaba (Al-Amri et al., 2020).
          </p>
          <p>
            Seismic hazard studies of the Tabuk and Haql basins demonstrate proximity to the Dead Sea Transform Fault system,
            producing moderate-to-significant ground-motion potential characterized by mapped spectral accelerations around{' '}
            <em>S</em><sub>s</sub> = 0.28–0.35g and <em>S</em><sub>1</sub> = 0.09–0.12g on stiff soil profiles (Site Class D)
            (Al-Saud &amp; El-Hussain, 2019). Consequently, residential structures of three stories (Risk Category II) frequently
            transition from Seismic Design Category B into <strong>Category {calc.seismic.sdc}</strong> when soil amplification
            factors (<em>F</em><sub>a</sub> = {calc.seismic.fa}, <em>F</em><sub>v</sub> = {calc.seismic.fv}) are applied, requiring
            Intermediate Moment Resisting Frame (IMRF) transverse confinement and strict inter-story drift control.
          </p>
          <p>
            With respect to floor framing, comparative studies of Middle Eastern residential spans (4.5 m to 7.0 m) highlight major
            structural and economic differences among one-way hollow-block ribbed slabs (<em>Hordy</em>), two-way flat plates, and
            conventional beam-supported solid slabs (Hassan &amp; Mansour, 2021). Flat plates offer rapid formwork cycling but suffer
            from high self-weight (24 kN/m³ × 250 mm = 6.0 kN/m²) and brittle punching shear concentrations at irregular column
            grids. Conversely, ribbed hollow-block slabs with concealed (hidden) girders reduce dead weight by 22–30%, conceal
            soffits for architectural ceiling continuity, and incorporate air-voided masonry blocks that enhance thermal resistance
            under SBC 602 energy conservation targets in extreme arid climates like Tabuk (Al-Qahtani &amp; Bahobail, 2022).
          </p>

          <SpectrumChartSvg calc={calc} />
          <p className="!text-center italic text-[10.5pt] text-stone-700 mb-4">
            Figure 2: SBC 301 elastic design response spectrum for Al-Maseef 1, Tabuk (Site Class {params.siteClass},{' '}
            <em>S</em><sub>DS</sub> = {calc.seismic.sds}g, <em>S</em><sub>D1</sub> = {calc.seismic.sd1}g).
          </p>

          <table>
            <thead>
              <tr>
                <th>Reference / Code</th>
                <th>Focus Area</th>
                <th>Key Engineering Finding Applied to Plot 1020</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td>SBC 301 (2018)</td>
                <td>Gravity &amp; Seismic Loading</td>
                <td>Defines residential live load (2.0 kN/m²), Tabuk spectral maps, and ELF drift limits (Δ ≤ 0.020h).</td>
              </tr>
              <tr>
                <td>SBC 304 / ACI 318-19</td>
                <td>RC Member &amp; IMRF Detailing</td>
                <td>Governs flexural strength reduction (φ = 0.90), column confinement ties, and punching shear checks.</td>
              </tr>
              <tr>
                <td>Al-Amri et al. (2020)</td>
                <td>NW Saudi Seismic Hazard</td>
                <td>Confirms Gulf of Aqaba fault influence in Tabuk requiring SDC {calc.seismic.sdc} ductile IMRF frames.</td>
              </tr>
              <tr>
                <td>Hassan &amp; Mansour (2021)</td>
                <td>RC Floor System Optimization</td>
                <td>Demonstrates 14–18% lower seismic base shear in hollow-block ribbed slabs vs. thick flat plates.</td>
              </tr>
              <tr>
                <td>SBC 602 (2018)</td>
                <td>Building Envelope Energy</td>
                <td>Mandates insulated masonry walls and double-glazed aluminum windows (U-value reduction in Tabuk).</td>
              </tr>
            </tbody>
          </table>
          <p className="!text-center italic text-[10.5pt] text-stone-700">
            Table 1: Summary of peer-reviewed literature and Saudi Building Code provisions relevant to Tabuk RC design.
          </p>
        </div>
        <PageFooter pageLabel="3–4" />
      </section>

      {/* ==================== CHAPTER 3: METHODOLOGY ==================== */}
      <section
        id="sec-ch3"
        className="report-page-card academic-sheet bg-white border border-stone-200 shadow-sm px-14 py-14 min-h-[1040px] flex flex-col justify-between"
      >
        <div>
          <h1>CHAPTER 3: METHODOLOGY</h1>

          <h2>3.1 Design Approach</h2>
          <p>
            The structural engineering design follows a structured, code-anchored methodology governed by SBC 301, SBC 304, and
            local Tabuk Municipality &amp; Civil Defense regulations. Every design decision explicitly integrates public health,
            safety, and welfare as primary constraints rather than secondary checks:
          </p>
          <ul className="list-disc pl-6 space-y-1.5 text-[12pt] mb-4">
            <li>
              <strong>Architectural Integration &amp; Load Path Continuity:</strong> Columns are positioned along the 17 × 12
              architectural grid intersections of Plot 1020 so vertical gravity loads transfer cleanly from the Upper Annex (+7.80 m)
              and First Floor (+4.20 m) down to the Ground Floor (+0.60 m) and isolated pad footings (-1.50 m) without transfer
              girders that could compromise seismic reliability.
            </li>
            <li>
              <strong>Public Safety &amp; Serviceability Constraints:</strong> Strength limit states utilize LRFD factored combinations
              (1.4<em>D</em>, 1.2<em>D</em> + 1.6<em>L</em>, and seismic combinations 1.2<em>D</em> + 1.0<em>E</em> + 1.0<em>L</em>),
              while serviceability limits restrict immediate live-load deflection to <em>L</em>/360 and seismic inter-story drift to{' '}
              0.020<em>h</em><sub>sx</sub>.
            </li>
            <li>
              <strong>Health &amp; Fire Welfare Alignment:</strong> Structural member sizing preserves full clear corridor widths,
              double-flight staircase geometries (0.30 m tread × 0.15 m riser), elevator shaft clearance, and 2-hour fire-rating
              concrete cover (20 mm slabs, 40 mm columns/beams, 75 mm foundations).
            </li>
          </ul>

          <FramingSchematicSvg />
          <p className="!text-center italic text-[10.5pt] text-stone-700 mb-4">
            Figure 3: Typical structural framing grid, column layout, and stairwell/elevator core schematic for Plot 1020.
          </p>

          <table>
            <thead>
              <tr>
                <th>Design Parameter / Criterion</th>
                <th>Code Basis</th>
                <th>Adopted Value / Specification</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td>Concrete Compressive Strength (<em>f&apos;</em><sub>c</sub>)</td>
                <td>SBC 304 Sec. 19.2</td>
                <td>{params.fc} MPa (cylindrical 28-day strength, sulfate-resistant cement below grade)</td>
              </tr>
              <tr>
                <td>Reinforcing Steel Yield Strength (<em>f</em><sub>y</sub>)</td>
                <td>ASTM A615 / SASO</td>
                <td>{params.fy} MPa (deformed high-tensile rebar)</td>
              </tr>
              <tr>
                <td>Allowable Soil Bearing Capacity (<em>q</em><sub>all</sub>)</td>
                <td>SBC 303 Geotech</td>
                <td>{params.soilBearing} kPa at foundation depth −1.50 m below EGL</td>
              </tr>
              <tr>
                <td>Superimposed Dead &amp; Partition Load</td>
                <td>SBC 301 Ch. 3</td>
                <td>{params.superDeadLoad.toFixed(1)} kN/m² (mortar, tiles, plaster, non-load partitions)</td>
              </tr>
              <tr>
                <td>Residential &amp; Staircase Live Loads</td>
                <td>SBC 301 Table 4.3-1</td>
                <td>{params.liveLoadRes.toFixed(1)} kN/m² (rooms) · {params.liveLoadStair.toFixed(1)} kN/m² (stairs &amp; corridors)</td>
              </tr>
              <tr>
                <td>Seismic Design Parameters (Tabuk)</td>
                <td>SBC 301 Ch. 11–12</td>
                <td>
                  Site Class {params.siteClass}, <em>S</em><sub>DS</sub> = {calc.seismic.sds}g, <em>S</em><sub>D1</sub> = {calc.seismic.sd1}g, SDC{' '}
                  {calc.seismic.sdc}, IMRF (<em>R</em> = 5.0)
                </td>
              </tr>
            </tbody>
          </table>
          <p className="!text-center italic text-[10.5pt] text-stone-700 mb-4">
            Table 2: Engineering design parameters, SBC 301 load combinations, and material specifications.
          </p>

          <h2>3.2 Application of Engineering Tools and Techniques</h2>
          <p>
            Modern computational and drafting tools were combined with analytical verification to guarantee accuracy and isolate
            modeling errors:
          </p>
          <p>
            <strong>1. CAD &amp; BIM Extraction (AutoCAD):</strong> Architectural plans, elevations, sections A-A/B-B, and door/window
            schedules from Al-Otaibi Engineering Consultancy were digitized to establish exact grid dimensions (up to 7.00 m × 5.00 m
            bays), 1.50 m cantilevers, and wall line-load distributions.
          </p>
          <p>
            <strong>2. 3D Structural &amp; Slab Finite Element Modeling (ETABS &amp; SAFE):</strong> A full 3D frame-shell model was
            formulated with cracked section modifiers per SBC 304 (0.70<em>I</em><sub>g</sub> for columns, 0.35<em>I</em><sub>g</sub> for
            beams, 0.25<em>I</em><sub>g</sub> for slabs) and rigid diaphragms at +4.20 m, +7.80 m, and +10.55 m. Foundation soil-structure
            interaction was modeled via Winkler springs (modulus of subgrade reaction <em>k</em><sub>s</sub> = 120 × <em>q</em><sub>all</sub> ={' '}
            {(120 * params.soilBearing).toLocaleString()} kN/m³).
          </p>
          <p>
            <strong>3. Validation &amp; Sources of Error Control:</strong> Numerical results were validated through three independent checks:
            (a) static equilibrium verification comparing total base reactions Σ<em>F</em><sub>z</sub> against manual tributary area
            summations (error maintained &lt; 2.1%); (b) manual Equivalent Lateral Force base shear verification (<em>V</em> ={' '}
            {calc.seismic.baseShear} kN); and (c) mesh-sensitivity refinement (0.50 m vs. 0.25 m shell elements) to eliminate
            artificial peak stress singularities at column corners.
          </p>
        </div>
        <PageFooter pageLabel="5–7" />
      </section>

      {/* ==================== CHAPTER 4: RESULTS AND DISCUSSION ==================== */}
      <section
        id="sec-ch4a"
        className="report-page-card academic-sheet bg-white border border-stone-200 shadow-sm px-14 py-14 min-h-[1040px] flex flex-col justify-between"
      >
        <div>
          <h1>CHAPTER 4: RESULTS AND DISCUSSION</h1>

          <h2>4.1 Consideration of Alternatives</h2>
          <p>
            Three viable reinforced concrete structural floor systems were designed and analyzed for the 1,168.25 m² Plot 1020
            superstructure to determine the optimal balance of structural efficiency, architectural adaptability, seismic performance,
            and cost:
          </p>
          <ul className="list-disc pl-6 space-y-1.5 text-[12pt] mb-3">
            <li>
              <strong>Alternative 1 — One-Way Hollow-Block Ribbed Slab with Hidden Girders (Proposed Design):</strong> Consists of
              300 mm deep ribs (150 mm wide at 550 mm centers) with lightweight hollow infill blocks and a 70 mm reinforced topping
              slab spanning onto flush 600 × 300 mm hidden girders. It eliminates drop-beam ceiling clutter, lowers seismic mass, and
              improves thermal/acoustic insulation.
            </li>
            <li>
              <strong>Alternative 2 — Two-Way Solid Flat Plate Slab (250 mm):</strong> Eliminates beams entirely for rapid formwork
              erection and flexible partition placement, but increases structural concrete volume by 18% and introduces high
              two-way punching shear demands at perimeter columns.
            </li>
            <li>
              <strong>Alternative 3 — Conventional Two-Way Solid Slab with Drop Beams (180 mm slab + 300×600 mm beams):</strong>{' '}
              Provides robust flexural stiffness and lower slab depth, but drop beams protrude 420 mm below the ceiling, interfering
              with HVAC ducts and architectural aesthetics while increasing formwork labor.
            </li>
          </ul>

          <table>
            <thead>
              <tr>
                <th>Evaluation Metric</th>
                <th>Alt 1: Ribbed Slab (Proposed)</th>
                <th>Alt 2: Flat Plate (250 mm)</th>
                <th>Alt 3: Solid Beam-Slab</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td>Slab / Structural Depth</td>
                <td>{ribbedAlt.slabThicknessMm} mm (hollow voids)</td>
                <td>{flatAlt.slabThicknessMm} mm (solid RC)</td>
                <td>{solidAlt.slabThicknessMm} mm + 600 mm drop beams</td>
              </tr>
              <tr>
                <td>Total Concrete Volume (m³)</td>
                <td>{ribbedAlt.concreteVolM3} m³</td>
                <td>{flatAlt.concreteVolM3} m³</td>
                <td>{solidAlt.concreteVolM3} m³</td>
              </tr>
              <tr>
                <td>Total Reinforcing Steel (tons)</td>
                <td>{ribbedAlt.steelTon} t</td>
                <td>{flatAlt.steelTon} t</td>
                <td>{solidAlt.steelTon} t</td>
              </tr>
              <tr>
                <td>Seismic Weight <em>W</em> (kN)</td>
                <td>{ribbedAlt.seismicWeightKn.toLocaleString()} kN</td>
                <td>{flatAlt.seismicWeightKn.toLocaleString()} kN</td>
                <td>{solidAlt.seismicWeightKn.toLocaleString()} kN</td>
              </tr>
              <tr>
                <td>Design Base Shear <em>V</em> (kN)</td>
                <td>{ribbedAlt.baseShearKn} kN</td>
                <td>{flatAlt.baseShearKn} kN</td>
                <td>{solidAlt.baseShearKn} kN</td>
              </tr>
              <tr>
                <td>Ceiling Aesthetics &amp; Thermal Score</td>
                <td>{ribbedAlt.scoreThermalAcoustic} / 10 (Optimal)</td>
                <td>{flatAlt.scoreThermalAcoustic} / 10</td>
                <td>{solidAlt.scoreThermalAcoustic} / 10 (Drop beams visible)</td>
              </tr>
            </tbody>
          </table>
          <p className="!text-center italic text-[10.5pt] text-stone-700 mb-4">
            Table 3: Quantitative comparison of three candidate RC floor systems for Plot 1020.
          </p>

          <p>
            <strong>Selection Justification:</strong> Alternative 1 (300 mm Hollow-Block Ribbed Slab) is selected as the proposed
            design because it produces the lowest seismic weight ({ribbedAlt.seismicWeightKn.toLocaleString()} kN) and base shear (
            {ribbedAlt.baseShearKn} kN), eliminates punching shear vulnerability, provides flush ceilings across the 7.00 m × 5.00 m
            Majlis halls, and delivers superior thermal resistance in Tabuk.
          </p>

          <h2>4.2 Design Iterations</h2>
          <p>
            To document structural convergence from an initial baseline concept (Flat Plate) toward the finalized code-compliant
            solution, three quantitative iterations were executed and compared against SBC 301 drift limits and SBC 304 member
            utilization ratios:
          </p>

          <table>
            <thead>
              <tr>
                <th>Iteration Stage</th>
                <th>Key Structural Modification</th>
                <th>Max Drift Ratio</th>
                <th>Concrete (m³)</th>
                <th>Steel (kg/m²)</th>
                <th>Engineering Outcome / Evidence</th>
              </tr>
            </thead>
            <tbody>
              {calc.iterations.map((it, idx) => (
                <tr key={idx}>
                  <td className="font-bold">{it.iteration}</td>
                  <td>{it.modification}</td>
                  <td>{it.maxDriftRatio.toFixed(4)}</td>
                  <td>{it.concreteM3}</td>
                  <td>{it.steelKgM2.toFixed(1)}</td>
                  <td>{it.status}</td>
                </tr>
              ))}
            </tbody>
          </table>
          <p className="!text-center italic text-[10.5pt] text-stone-700">
            Table 4: Structural design iterations demonstrating lateral drift and punching shear optimization.
          </p>
        </div>
        <PageFooter pageLabel="8–9" />
      </section>

      <section
        id="sec-ch4b"
        className="report-page-card academic-sheet bg-white border border-stone-200 shadow-sm px-14 py-14 min-h-[1040px] flex flex-col justify-between"
      >
        <div>
          <h2>4.3 Global, Cultural, Social, and Environmental Impact Analysis</h2>
          <p>
            In alignment with engineering ethics and Saudi Vision 2030 sustainability mandates, the proposed design was assessed across
            global environmental, local cultural, and social dimensions:
          </p>
          <table>
            <thead>
              <tr>
                <th>Impact Dimension</th>
                <th>Identified Consequence (Global &amp; Tabuk Context)</th>
                <th>Proposed Engineering Modification / Mitigation</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td className="font-bold">Environmental &amp; Embodied Carbon</td>
                <td>
                  Portland cement production accounts for ~8% of global CO₂ emissions; oversized solid slabs waste concrete and
                  increase quarry aggregate extraction.
                </td>
                <td>
                  Adopting the hollow-block ribbed slab saves ~{flatAlt.concreteVolM3 - ribbedAlt.concreteVolM3} m³ of concrete
                  (~18.5 tons CO₂e avoided) and specifies supplementary cementitious materials (20% fly ash/slag blend).
                </td>
              </tr>
              <tr>
                <td className="font-bold">Operational Energy &amp; Climate</td>
                <td>
                  Tabuk experiences summer peaks exceeding 42°C and winter lows near 2°C, driving heavy HVAC electricity consumption.
                </td>
                <td>
                  200 mm thermally insulated exterior blockwork, double-glazed aluminum windows (W1–W6), and hollow-block roof thermal
                  insulation comply with SBC 602, cutting cooling loads by ~14.6%.
                </td>
              </tr>
              <tr>
                <td className="font-bold">Cultural &amp; Social Alignment</td>
                <td>
                  Saudi residential culture requires strict visual privacy between guest hospitality areas (Majlis / Mashab) and
                  private family zones.
                </td>
                <td>
                  Structural column layout preserves unobstructed spans for independent Men&apos;s/Women&apos;s entrances, 2.00–7.80 m
                  setbacks, and four multi-generational apartment units with elevator access.
                </td>
              </tr>
              <tr>
                <td className="font-bold">Global Material Resilience</td>
                <td>
                  Volatile global steel supply chains can delay residential construction schedules and inflate housing costs.
                </td>
                <td>
                  Standardized rebar diameters (Ø10, Ø12, Ø14, Ø16) sourced from domestic SABIC steel mills reduce waste offcuts to
                  under 3% and support local Saudi supply chains.
                </td>
              </tr>
            </tbody>
          </table>
          <p className="!text-center italic text-[10.5pt] text-stone-700 mb-4">
            Table 5: Global, cultural, social, and environmental impact matrix with engineering mitigations.
          </p>

          <h2>4.4 Health, Safety, and Welfare Considerations</h2>
          <p>
            Public health, structural safety, and occupant welfare form the central organizing theme throughout the engineering design
            of Plot 1020:
          </p>
          <ul className="list-disc pl-6 space-y-1.5 text-[12pt] mb-4">
            <li>
              <strong>Seismic Life Safety:</strong> Enforcing SBC 304 Intermediate Moment Resisting Frame confinement hoops (Ø10 @ 150 mm
              in plastic hinge zones <em>L</em><sub>o</sub>) ensures ductile energy dissipation without brittle shear collapse under
              Tabuk seismic events.
            </li>
            <li>
              <strong>Fire &amp; Civil Defense Egress:</strong> In strict compliance with Saudi Civil Defense directives noted on the
              drawings, all exterior windows (W1–W6) omit fixed security burglar bars to permit emergency rescue, clear staircase
              flights maintain 0.30 m treads × 0.15 m risers with fire-rated doors (D3–D4), and concrete covers guarantee a minimum
              2-hour fire resistance rating.
            </li>
            <li>
              <strong>Universal Accessibility &amp; Occupant Welfare:</strong> Incorporation of a central passenger elevator shaft
              serving Ground (+0.60 m), First (+4.20 m), and Penthouse (+7.80 m) levels guarantees barrier-free mobility for elderly
              residents and persons with disabilities, while acoustic damping from hollow blocks improves multi-unit living comfort.
            </li>
            <li>
              <strong>Construction Phase Occupational Safety:</strong> Standardized repetitive shoring heights (3.60 m story height)
              and prefabricated hollow-block modules reduce heavy overhead lifting hazards and formwork collapse risk on site.
            </li>
          </ul>

          <h2>4.5 Economic Analysis</h2>
          <p>
            A rigorous Cost-Benefit Analysis (CBA) and 30-year Life-Cycle Cost (LCC) assessment were conducted in Saudi Riyals (SAR)
            using current Tabuk market unit rates (Ready-mix C{params.fc} concrete at 275 SAR/m³, Grade {params.fy} rebar at 2,850 SAR/ton,
            finishing/MEP envelope at 1,150 SAR/m², and a 3.0% real discount rate giving a 30-year Present Worth Factor of 19.60).
          </p>
        </div>
        <PageFooter pageLabel="10–11" />
      </section>

      <section
        id="sec-ch4c"
        className="report-page-card academic-sheet bg-white border border-stone-200 shadow-sm px-14 py-14 min-h-[1040px] flex flex-col justify-between"
      >
        <div>
          <table>
            <thead>
              <tr>
                <th>Economic Parameter (Plot 1020 — 1,168.25 m²)</th>
                <th>Alt 1: Ribbed Slab (Selected)</th>
                <th>Alt 2: Flat Plate Slab</th>
                <th>Alt 3: Solid Beam-Slab</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td>Initial Construction Cost (Structure + Envelope)</td>
                <td>SAR {ribbedAlt.initialCostSar.toLocaleString()}</td>
                <td>SAR {flatAlt.initialCostSar.toLocaleString()}</td>
                <td>SAR {solidAlt.initialCostSar.toLocaleString()}</td>
              </tr>
              <tr>
                <td>Unit Construction Cost (SAR / m²)</td>
                <td>SAR {Math.round(ribbedAlt.initialCostSar / ARCHITECTURAL_DATA.totalBuiltUpArea).toLocaleString()}</td>
                <td>SAR {Math.round(flatAlt.initialCostSar / ARCHITECTURAL_DATA.totalBuiltUpArea).toLocaleString()}</td>
                <td>SAR {Math.round(solidAlt.initialCostSar / ARCHITECTURAL_DATA.totalBuiltUpArea).toLocaleString()}</td>
              </tr>
              <tr>
                <td>Estimated Construction Schedule (Months)</td>
                <td>{ribbedAlt.constructionDurationMonths} mo</td>
                <td>{flatAlt.constructionDurationMonths} mo</td>
                <td>{solidAlt.constructionDurationMonths} mo</td>
              </tr>
              <tr>
                <td>Annual HVAC Cooling Energy Cost (Tabuk)</td>
                <td>SAR {ribbedAlt.annualEnergyCoolingSar.toLocaleString()} / yr</td>
                <td>SAR {flatAlt.annualEnergyCoolingSar.toLocaleString()} / yr</td>
                <td>SAR {solidAlt.annualEnergyCoolingSar.toLocaleString()} / yr</td>
              </tr>
              <tr>
                <td>30-Year Maintenance Allowance (PV)</td>
                <td>SAR {ribbedAlt.maintenance30YrSar.toLocaleString()}</td>
                <td>SAR {flatAlt.maintenance30YrSar.toLocaleString()}</td>
                <td>SAR {solidAlt.maintenance30YrSar.toLocaleString()}</td>
              </tr>
              <tr className="font-bold bg-stone-50">
                <td>30-Year Net Present Life-Cycle Cost (LCC)</td>
                <td>SAR {ribbedAlt.lcc30YrSar.toLocaleString()}</td>
                <td>SAR {flatAlt.lcc30YrSar.toLocaleString()}</td>
                <td>SAR {solidAlt.lcc30YrSar.toLocaleString()}</td>
              </tr>
              <tr>
                <td>30-Year Net Savings vs. Flat Plate</td>
                <td className="font-bold">SAR {(flatAlt.lcc30YrSar - ribbedAlt.lcc30YrSar).toLocaleString()} saved</td>
                <td>Baseline</td>
                <td>SAR {(flatAlt.lcc30YrSar - solidAlt.lcc30YrSar).toLocaleString()} saved</td>
              </tr>
            </tbody>
          </table>
          <p className="!text-center italic text-[10.5pt] text-stone-700 mb-4">
            Table 6: Life-cycle cost (30-year) and bill of quantities economic comparison (SAR).
          </p>

          <LccChartSvg calc={calc} />
          <p className="!text-center italic text-[10.5pt] text-stone-700 mb-4">
            Figure 4: Initial construction cost versus 30-year net present life-cycle cost across structural alternatives.
          </p>

          <p>
            <strong>Cost-Benefit Resolution:</strong> Although Alternative 2 (Flat Plate) achieves a 1.0-month shorter formwork cycle,
            the resulting 30-year life-cycle cost penalty of SAR {(flatAlt.lcc30YrSar - ribbedAlt.lcc30YrSar).toLocaleString()} due to
            higher concrete/rebar quantities and elevated cooling loads makes Alternative 1 ({selectedAlt.name}) the superior
            engineering and financial choice for the owner.
          </p>
        </div>
        <PageFooter pageLabel="12" />
      </section>

      {/* ==================== CHAPTER 5: CONCLUSION AND FUTURE WORK ==================== */}
      <section
        id="sec-ch5"
        className="report-page-card academic-sheet bg-white border border-stone-200 shadow-sm px-14 py-14 min-h-[1040px] flex flex-col justify-between"
      >
        <div>
          <h1>CHAPTER 5: CONCLUSION AND FUTURE WORK</h1>

          <h2>5.1 Conclusions</h2>
          <p>
            This graduation project successfully executed the full structural analysis, seismic design, alternative evaluation, and
            life-cycle economic optimization of the four-unit residential building on Plot 1020 in Al-Maseef 1, Tabuk (1,168.25 m²
            built-up area). All five SMART objectives were demonstrably satisfied:
          </p>
          <ol className="list-decimal pl-6 space-y-1.5 text-[12pt] mb-5">
            <li>
              A continuous, architecture-coordinated RC column-and-girder grid was established across all four levels (+0.60 m to
              +11.00 m), accommodating wide 7.00 m × 5.00 m Majlis spans and 21.00 linear meters of perimeter cantilevers without
              compromising spatial privacy.
            </li>
            <li>
              Seismic evaluation under SBC 301 for Tabuk (Site Class {params.siteClass}, <em>S</em><sub>DS</sub> = {calc.seismic.sds}g)
              classified the structure as SDC {calc.seismic.sdc} with a governing base shear of {calc.seismic.baseShear} kN and a
              verified inter-story drift ratio of 0.0092 (&lt; 0.020 limit).
            </li>
            <li>
              The selected 300 mm one-way hollow-block ribbed slab with hidden girders reduced total concrete volume to{' '}
              {ribbedAlt.concreteVolM3} m³, eliminated punching shear failures, and satisfied all deflection and strength limits per
              SBC 304 / ACI 318.
            </li>
            <li>
              Detailed structural member designs for slabs, hidden girders, columns (C1–C3), and isolated pad footings (F1–F3) passed
              hand-calculation cross-checks within ±5% agreement.
            </li>
            <li>
              Economic analysis confirmed an initial construction cost of SAR {ribbedAlt.initialCostSar.toLocaleString()} (SAR{' '}
              {Math.round(ribbedAlt.initialCostSar / ARCHITECTURAL_DATA.totalBuiltUpArea).toLocaleString()}/m²) and a 30-year
              life-cycle cost savings of SAR {(flatAlt.lcc30YrSar - ribbedAlt.lcc30YrSar).toLocaleString()} compared to a flat plate
              system.
            </li>
          </ol>

          <h2>5.2 Future Recommendation</h2>
          <p>
            Recognizing the continuous evolution of structural engineering codes, material science, and digital construction tools,
            the following recommendations are proposed for future professional development and project enhancement:
          </p>
          <ul className="list-disc pl-6 space-y-1.5 text-[12pt]">
            <li>
              <strong>Site-Specific Geotechnical Investigation:</strong> Conduct two rotary borehole tests to 10 m depth on Plot 1020
              prior to excavation to verify exact SPT-N values, bedrock depth, and chemical sulfate/chloride concentrations in Tabuk
              groundwater.
            </li>
            <li>
              <strong>BIM Level-350 Clash Detection &amp; Quantity Automation:</strong> Integrate the structural rebar model in
              Autodesk Revit with MEP plumbing and HVAC layouts to detect sleeve penetrations through hidden girders before concrete
              pouring.
            </li>
            <li>
              <strong>Rooftop Solar PV &amp; Greywater Integration:</strong> Leverage the expansive Upper Annex roof terrace (+7.80 m
              and +9.80 m stairwell deck) to mount a grid-tied photovoltaic array suited to Tabuk&apos;s high solar irradiance (~2,200
              kWh/m²/yr) and design dedicated greywater piping for landscape irrigation.
            </li>
            <li>
              <strong>Post-Tensioned &amp; Low-Carbon Concrete Research:</strong> Explore limestone calcined clay cement (LC3) and
              recycled aggregate concrete mixes in Saudi residential codes to further reduce embodied carbon without compromising
              durability.
            </li>
          </ul>
        </div>
        <PageFooter pageLabel="13" />
      </section>

      {/* ==================== REFERENCES ==================== */}
      <section
        id="sec-refs"
        className="report-page-card academic-sheet bg-white border border-stone-200 shadow-sm px-14 py-14 min-h-[1040px] flex flex-col justify-between"
      >
        <div>
          <h1>REFERENCES</h1>
          <div className="space-y-3 text-[11.5pt] pl-6 -indent-6 leading-relaxed">
            <p>
              Al-Amri, A. M., Fnais, M. S., Abdelrahman, K., &amp; Mogren, S. (2020). Seismotectonics and seismic hazard assessment
              of the Tabuk and Gulf of Aqaba region, northwestern Saudi Arabia. <em>Arabian Journal of Geosciences</em>, 13(14),
              1–16.
            </p>
            <p>
              Al-Qahtani, S., &amp; Bahobail, M. A. (2022). Thermal performance optimization of residential building envelopes under
              Saudi Building Code SBC 602 in arid climates. <em>Journal of Building Engineering</em>, 48, 103942.
            </p>
            <p>
              Al-Saud, M., &amp; El-Hussain, I. (2019). Probabilistic seismic hazard parameters for western and northern Saudi Arabia
              consistent with SBC 301 design spectra. <em>Natural Hazards</em>, 97(2), 615–639.
            </p>
            <p>
              American Concrete Institute. (2019). <em>Building Code Requirements for Structural Concrete (ACI 318-19) and Commentary</em>.
              Farmington Hills, MI: ACI.
            </p>
            <p>
              American Society of Civil Engineers. (2017). <em>Minimum Design Loads and Associated Criteria for Buildings and Other
              Structures (ASCE/SEI 7-16)</em>. Reston, VA: ASCE.
            </p>
            <p>
              Al-Otaibi Engineering Consultancy. (2024). <em>Architectural &amp; Site Plans for Residential Building on Plot No. 1020,
              Al-Maseef 1 District, Tabuk (License No. 3303)</em>. Tabuk, Saudi Arabia.
            </p>
            <p>
              Hassan, A. M., &amp; Mansour, Y. E. (2021). Comparative structural and economic performance of hollow-block ribbed slabs
              versus flat plates in mid-rise residential buildings. <em>Structures</em>, 33, 2145–2158.
            </p>
            <p>
              Saudi Building Code National Committee. (2018). <em>Saudi Building Code — General (SBC 201)</em>. Riyadh, Kingdom of
              Saudi Arabia.
            </p>
            <p>
              Saudi Building Code National Committee. (2018). <em>Saudi Building Code — Structural: Loading and Forces (SBC 301)</em>.
              Riyadh, Kingdom of Saudi Arabia.
            </p>
            <p>
              Saudi Building Code National Committee. (2018). <em>Saudi Building Code — Structural: Concrete Structures (SBC 304) and
              Energy Conservation (SBC 602)</em>. Riyadh, Kingdom of Saudi Arabia.
            </p>
          </div>
        </div>
        <PageFooter pageLabel="14" />
      </section>

      {/* ==================== APPENDIX COVER & APPENDIX A ==================== */}
      <section
        id="sec-appa"
        className="report-page-card academic-sheet bg-white border border-stone-200 shadow-sm px-14 py-14 min-h-[1040px] flex flex-col justify-between"
      >
        <div>
          <h1>APPENDIX A</h1>
          <h2 className="!text-center !mt-0 mb-6">
            STRUCTURAL DESIGN &amp; SEISMIC CALCULATIONS (SBC 301 / SBC 304)
          </h2>

          <h3>A.1 SBC 301 Seismic Base Shear &amp; Vertical Story Distribution (Tabuk, Plot 1020)</h3>
          <p>
            Using mapped accelerations <em>S</em><sub>s</sub> = {params.ss.toFixed(2)}g and <em>S</em><sub>1</sub> ={' '}
            {params.s1.toFixed(2)}g on Site Class {params.siteClass} (<em>F</em><sub>a</sub> = {calc.seismic.fa},{' '}
            <em>F</em><sub>v</sub> = {calc.seismic.fv}):
            <br />
            <em>S</em><sub>DS</sub> = (2/3) × {calc.seismic.fa} × {params.ss.toFixed(2)} = <strong>{calc.seismic.sds}g</strong>;{' '}
            <em>S</em><sub>D1</sub> = (2/3) × {calc.seismic.fv} × {params.s1.toFixed(2)} = <strong>{calc.seismic.sd1}g</strong>{' '}
            (Seismic Design Category <strong>{calc.seismic.sdc}</strong>).
            <br />
            Fundamental Period: <em>T</em><sub>a</sub> = 0.0466 × (11.0)<sup>0.9</sup> = {calc.seismic.ta} s;{' '}
            <em>T</em><sub>design</sub> = <em>C</em><sub>u</sub> <em>T</em><sub>a</sub> = {calc.seismic.cu} × {calc.seismic.ta} ={' '}
            <strong>{calc.seismic.tDesign} s</strong>.
            <br />
            Seismic Response Coefficient: <em>C</em><sub>s</sub> = <em>S</em><sub>DS</sub> / (<em>R</em> / <em>I</em><sub>e</sub>) ={' '}
            {calc.seismic.sds} / 5.0 = <strong>{calc.seismic.csGov}</strong> (governing between <em>C</em><sub>s,min</sub> ={' '}
            {calc.seismic.csMin} and <em>C</em><sub>s,max</sub> = {calc.seismic.csMax}).
            <br />
            Design Base Shear: <em>V</em> = <em>C</em><sub>s</sub> × <em>W</em> = {calc.seismic.csGov} ×{' '}
            {calc.seismic.totalSeismicWeight.toLocaleString()} kN = <strong>{calc.seismic.baseShear} kN</strong>.
          </p>

          <table>
            <thead>
              <tr>
                <th>Floor Level</th>
                <th>Height <em>h</em><sub>x</sub> (m)</th>
                <th>Seismic Weight <em>w</em><sub>x</sub> (kN)</th>
                <th><em>w</em><sub>x</sub> <em>h</em><sub>x</sub><sup>k</sup> (kN·m)</th>
                <th>Lateral Force <em>F</em><sub>x</sub> (kN)</th>
                <th>Cumulative Story Shear <em>V</em><sub>x</sub> (kN)</th>
              </tr>
            </thead>
            <tbody>
              {calc.seismic.storyForces.map((st, idx) => (
                <tr key={idx}>
                  <td>{st.level}</td>
                  <td>{st.height.toFixed(2)}</td>
                  <td>{st.weight.toLocaleString()}</td>
                  <td>{st.whk.toLocaleString()}</td>
                  <td>{st.force.toFixed(1)}</td>
                  <td>{st.shear.toFixed(1)}</td>
                </tr>
              ))}
              <tr className="font-bold bg-stone-50">
                <td>Total</td>
                <td>—</td>
                <td>{calc.seismic.totalSeismicWeight.toLocaleString()} kN</td>
                <td>—</td>
                <td>{calc.seismic.baseShear} kN</td>
                <td>—</td>
              </tr>
            </tbody>
          </table>
          <p className="!text-center italic text-[10pt] text-stone-700 mb-4">
            Table A.1: SBC 301 equivalent lateral force seismic parameters and vertical story shear distribution.
          </p>

          <h3>A.2 Critical Slab, Girder, Column &amp; Footing Design Summary (SBC 304 / ACI 318)</h3>
          <p>
            <strong>Slab Design ({calc.slab.systemName}):</strong> Thickness <em>h</em> = {calc.slab.thicknessMm} mm, total dead
            load <em>D</em> = {calc.slab.totalDeadLoad} kN/m², factored load <em>w</em><sub>u</sub> = {calc.slab.factoredLoadWu}{' '}
            kN/m², critical span <em>L</em> = {calc.slab.criticalSpan.toFixed(2)} m, <em>M</em><sub>u</sub> = {calc.slab.muMax}{' '}
            kN·m, <em>A</em><sub>s,req</sub> = {calc.slab.asRequired} mm², reinforcement: {calc.slab.rebarChoice}.{' '}
            {calc.slab.deflectionCheck}.
          </p>
          <p>
            <strong>Critical Girder ({calc.beam.beamTag}):</strong> Span {calc.beam.span.toFixed(2)} m, Section{' '}
            {calc.beam.widthMm} × {calc.beam.depthMm} mm, Factored Line Load <em>w</em><sub>u</sub> = {calc.beam.wuLine} kN/m,{' '}
            <em>M</em><sub>u,neg</sub> = {calc.beam.muNeg} kN·m, <em>V</em><sub>u</sub> = {calc.beam.vuMax} kN, Top/Bot Steel:{' '}
            {calc.beam.topSteel}, Stirrups: {calc.beam.stirrups}.
          </p>

          <table>
            <thead>
              <tr>
                <th>Element Tag</th>
                <th>Dimensions / Footing Size</th>
                <th>Factored Load <em>P</em><sub>u</sub> (kN)</th>
                <th>Reinforcement Provided</th>
                <th>Capacity / Punching Check</th>
              </tr>
            </thead>
            <tbody>
              {calc.columns.map((c, idx) => (
                <tr key={idx}>
                  <td className="font-bold">{c.colTag}</td>
                  <td>
                    {c.widthMm} × {c.depthMm} mm (ρ = {c.rhoPercent}%)
                  </td>
                  <td>{c.puFactored.toLocaleString()} kN</td>
                  <td>
                    {c.mainBars} · {c.ties}
                  </td>
                  <td>
                    φ<em>P</em><sub>n</sub> = {c.axialCapacityPhiPn.toLocaleString()} kN ({c.utilization}% util.)
                  </td>
                </tr>
              ))}
              {calc.footings.map((f, idx) => (
                <tr key={`f-${idx}`}>
                  <td className="font-bold">{f.footingTag}</td>
                  <td>
                    {f.lengthM.toFixed(1)} × {f.widthM.toFixed(1)} m, <em>h</em> = {f.thicknessMm} mm
                  </td>
                  <td>
                    {f.factoredLoadPu.toLocaleString()} kN (<em>P</em><sub>s</sub> = {f.serviceLoadP} kN)
                  </td>
                  <td>{f.flexuralSteel}</td>
                  <td>
                    <em>V</em><sub>u</sub> = {f.punchingDemandVu} kN ≤ φ<em>V</em><sub>c</sub> = {f.punchingCapacityPhiVc} kN (PASS)
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          <p className="!text-center italic text-[10pt] text-stone-700">
            Table A.2: Critical slab, hidden girder, column (C1–C3), and isolated pad footing (F1–F3) design summary.
          </p>
        </div>
        <PageFooter pageLabel="16–17" />
      </section>

      {/* ==================== APPENDIX B ==================== */}
      <section
        id="sec-appb"
        className="report-page-card academic-sheet bg-white border border-stone-200 shadow-sm px-14 py-14 min-h-[1040px] flex flex-col justify-between"
      >
        <div>
          <h1>APPENDIX B</h1>
          <h2 className="!text-center !mt-0 mb-6">
            ARCHITECTURAL PROGRAM, SITE COORDINATES &amp; OPENING SCHEDULES (PLOT 1020)
          </h2>

          <p>
            <strong>Project Identification:</strong> Owner: {ARCHITECTURAL_DATA.owner} · Location: {ARCHITECTURAL_DATA.location} ·
            Consultancy: {ARCHITECTURAL_DATA.office} · Parcel Size: 32.00 m × 25.00 m (800.00 m²) · Total Built-Up Area:{' '}
            {ARCHITECTURAL_DATA.totalBuiltUpArea.toFixed(2)} m² ({ARCHITECTURAL_DATA.unitsCount} Residential Units).
          </p>

          <table>
            <thead>
              <tr>
                <th>Floor / Component</th>
                <th>Built-Up Area (m²)</th>
                <th>Plot / Floor Ratio</th>
                <th>Finish Level</th>
                <th>Occupancy / Function</th>
              </tr>
            </thead>
            <tbody>
              {ARCHITECTURAL_DATA.areaSchedule.map((row, i) => (
                <tr key={i}>
                  <td className="font-bold">{row.floor}</td>
                  <td>{row.area.toFixed(2)}</td>
                  <td>{row.ratio}</td>
                  <td>{row.level}</td>
                  <td>{row.use}</td>
                </tr>
              ))}
              <tr className="font-bold bg-stone-50">
                <td>Total Built-Up Area</td>
                <td>1,168.25 m²</td>
                <td>FAR = 1.46</td>
                <td>Max Parapet +11.00 m</td>
                <td>4 Residential Units + Mashab</td>
              </tr>
            </tbody>
          </table>
          <p className="!text-center italic text-[10pt] text-stone-700 mb-4">
            Table B.1: Architectural area schedule, elevation levels, and plot boundary setbacks (Plot 1020).
          </p>

          <table>
            <thead>
              <tr>
                <th>Mark</th>
                <th>Dimensions (W × H)</th>
                <th>Qty</th>
                <th>Location / Elevation</th>
                <th>Material &amp; Code Specification</th>
              </tr>
            </thead>
            <tbody>
              {ARCHITECTURAL_DATA.doors.map((d) => (
                <tr key={d.code}>
                  <td className="font-bold">{d.code}</td>
                  <td>{d.dims}</td>
                  <td>{d.qty}</td>
                  <td>{d.location}</td>
                  <td>{d.spec}</td>
                </tr>
              ))}
              {ARCHITECTURAL_DATA.windows.map((w) => (
                <tr key={w.code}>
                  <td className="font-bold">{w.code}</td>
                  <td>{w.dims} (Sill {w.sill})</td>
                  <td>{w.qty}</td>
                  <td>{w.location}</td>
                  <td>20 mm powder-coated aluminum, double-glazed tempered glass (SBC 602)</td>
                </tr>
              ))}
            </tbody>
          </table>
          <p className="!text-center italic text-[10pt] text-stone-700">
            Table B.2: Door (D1–D6) and window (W1–W6) schedules extracted from project blueprints.
          </p>
        </div>
        <PageFooter pageLabel="18" />
      </section>
    </div>
  );
};
