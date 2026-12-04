import React from 'react';
import { RotateCcw } from 'lucide-react';
import { DEFAULT_DESIGN_PARAMS, DesignParams } from '../data/projectData';
import { EngineeringCalculations } from '../utils/structuralCalculations';
import { SpectrumChartSvg } from './ReportDiagrams';

interface StructuralDesignPanelProps {
  params: DesignParams;
  onChange: (next: DesignParams) => void;
  calc: EngineeringCalculations;
  isArabic: boolean;
}

export const StructuralDesignPanel: React.FC<StructuralDesignPanelProps> = ({
  params,
  onChange,
  calc,
  isArabic,
}) => {
  const update = <K extends keyof DesignParams>(key: K, val: DesignParams[K]) => {
    onChange({ ...params, [key]: val });
  };

  return (
    <div className="max-w-[1200px] mx-auto px-6 py-8 space-y-8" dir={isArabic ? 'rtl' : 'ltr'}>
      {/* Header Summary */}
      <div className="flex flex-wrap items-end justify-between gap-4 border-b border-stone-200 pb-5">
        <div>
          <p className="text-xs text-stone-500 tracking-wide">
            {isArabic
              ? 'حسابات الكود السعودي للأحمال SBC 301 والكود الإنشائي للخرسانة SBC 304 · قطعة ١٠٢٠ تبوك'
              : 'SBC 301 Seismic & Gravity · SBC 304 / ACI 318 Member Design · Plot 1020 Tabuk'}
          </p>
          <h2 className="font-display text-3xl font-semibold text-stone-900 mt-1">
            {isArabic
              ? 'مختبر التصميم الإنشائي والحسابات التفاعلية'
              : 'Structural Design & SBC 301/304 Calculation Workbench'}
          </h2>
        </div>

        <button
          type="button"
          onClick={() => onChange(DEFAULT_DESIGN_PARAMS)}
          className="inline-flex items-center gap-2 px-3.5 py-2 text-xs font-medium text-stone-700 bg-white border border-stone-300 rounded-md hover:bg-stone-50 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
        >
          <RotateCcw className="w-3.5 h-3.5" />
          {isArabic ? 'استعادة القيم الافتراضية' : 'Reset Code Defaults'}
        </button>
      </div>

      {/* 4 Key Structural KPIs */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white border border-stone-200 rounded-lg p-5">
          <div className="text-xs text-stone-500">
            {isArabic ? 'فئة التصميم الزلزالي (SBC 301)' : 'Seismic Design Category'}
          </div>
          <div className="font-mono-tabular text-2xl font-semibold text-[#1E3A8A] mt-1">
            SDC {calc.seismic.sdc}
          </div>
          <div className="text-xs text-stone-600 mt-1 font-mono-tabular">
            SDS = {calc.seismic.sds}g · SD1 = {calc.seismic.sd1}g
          </div>
        </div>

        <div className="bg-white border border-stone-200 rounded-lg p-5">
          <div className="text-xs text-stone-500">
            {isArabic ? 'قوة القص القاعدي التصميمية (V)' : 'Design Seismic Base Shear (V)'}
          </div>
          <div className="font-mono-tabular text-2xl font-semibold text-stone-900 mt-1">
            {calc.seismic.baseShear} kN
          </div>
          <div className="text-xs text-stone-600 mt-1 font-mono-tabular">
            W = {calc.seismic.totalSeismicWeight.toLocaleString()} kN · Cs = {calc.seismic.csGov}
          </div>
        </div>

        <div className="bg-white border border-stone-200 rounded-lg p-5">
          <div className="text-xs text-stone-500">
            {isArabic ? 'الحمل المصعد للبلاطة (1.2D + 1.6L)' : 'Factored Floor Load (wu)'}
          </div>
          <div className="font-mono-tabular text-2xl font-semibold text-stone-900 mt-1">
            {calc.slab.factoredLoadWu} kN/m²
          </div>
          <div className="text-xs text-stone-600 mt-1 font-mono-tabular">
            h = {calc.slab.thicknessMm} mm · D = {calc.slab.totalDeadLoad} kN/m²
          </div>
        </div>

        <div className="bg-white border border-stone-200 rounded-lg p-5">
          <div className="text-xs text-stone-500">
            {isArabic ? 'العمود الداخلي الحرج (C3)' : 'Critical Interior Column (C3)'}
          </div>
          <div className="font-mono-tabular text-2xl font-semibold text-stone-900 mt-1">
            {calc.columns[2].puFactored.toLocaleString()} kN
          </div>
          <div className="text-xs text-stone-600 mt-1 font-mono-tabular">
            {calc.columns[2].widthMm}×{calc.columns[2].depthMm} mm · {calc.columns[2].utilization}% cap.
          </div>
        </div>
      </div>

      {/* Main Split: Parameters Control + Calculation Verification */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left Controls (4 cols) */}
        <div className="lg:col-span-4 bg-white border border-stone-200 rounded-lg p-6 space-y-5">
          <div>
            <h3 className="text-sm font-semibold text-stone-900">
              {isArabic ? 'معاملات المواد والتربة والزلازل' : 'Material, Geotechnical & Seismic Inputs'}
            </h3>
            <p className="text-xs text-stone-500 mt-1">
              {isArabic
                ? 'أي تعديل هنا يحدث كافة جداول التقرير النهائي والملحق (أ) تلقائياً'
                : 'Adjustments recalculate all report chapters, tables, and Appendix A live.'}
            </p>
          </div>

          <div className="space-y-4 text-sm">
            <div>
              <label className="block text-xs font-medium text-stone-700 mb-1.5">
                {isArabic ? 'النظام الإنشائي للبلاطات' : 'Structural Slab System'}
              </label>
              <div className="grid grid-cols-1 gap-1.5">
                {[
                  { id: 'ribbed' as const, label: isArabic ? 'بلاطة هوردي مفرغة 300 مم (الموصى بها)' : '300 mm Ribbed Hollow-Block (Proposed)' },
                  { id: 'flat' as const, label: isArabic ? 'بلاطة مسطحة لاكمرية 250 مم' : '250 mm Flat Plate Slab' },
                  { id: 'solid' as const, label: isArabic ? 'بلاطة مصمتة 180 مم + جسور ساقطة' : '180 mm Solid Slab + Drop Beams' },
                ].map((opt) => (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => update('systemChoice', opt.id)}
                    className={`text-left px-3 py-2 text-xs font-medium rounded-md border transition-colors cursor-pointer ${
                      params.systemChoice === opt.id
                        ? 'bg-[#1E3A8A] text-white border-[#1E3A8A]'
                        : 'bg-stone-50 text-stone-700 border-stone-200 hover:bg-stone-100'
                    }`}
                  >
                    {opt.label}
                  </button>
                ))}
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-medium text-stone-700 mb-1">
                  f&apos;c (MPa)
                </label>
                <select
                  value={params.fc}
                  onChange={(e) => update('fc', Number(e.target.value))}
                  className="w-full px-2.5 py-2 text-xs bg-white border border-stone-300 rounded-md font-mono-tabular"
                >
                  <option value={25}>25 MPa</option>
                  <option value={28}>28 MPa (C28/35)</option>
                  <option value={32}>32 MPa</option>
                  <option value={35}>35 MPa</option>
                </select>
              </div>
              <div>
                <label className="block text-xs font-medium text-stone-700 mb-1">
                  fy (MPa)
                </label>
                <select
                  value={params.fy}
                  onChange={(e) => update('fy', Number(e.target.value))}
                  className="w-full px-2.5 py-2 text-xs bg-white border border-stone-300 rounded-md font-mono-tabular"
                >
                  <option value={420}>420 MPa (Grade 60)</option>
                  <option value={500}>500 MPa</option>
                </select>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-medium text-stone-700 mb-1">
                  {isArabic ? 'قدرة تحمل التربة (kPa)' : 'Soil Bearing q_all (kPa)'}
                </label>
                <input
                  type="number"
                  min={120}
                  max={350}
                  step={10}
                  value={params.soilBearing}
                  onChange={(e) => update('soilBearing', Math.max(100, Number(e.target.value) || 200))}
                  className="w-full px-2.5 py-2 text-xs bg-white border border-stone-300 rounded-md font-mono-tabular"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-stone-700 mb-1">
                  {isArabic ? 'تصنيف التربة (SBC 301)' : 'Site Class (SBC 301)'}
                </label>
                <select
                  value={params.siteClass}
                  onChange={(e) => update('siteClass', e.target.value as 'C' | 'D')}
                  className="w-full px-2.5 py-2 text-xs bg-white border border-stone-300 rounded-md font-mono-tabular"
                >
                  <option value="C">Site Class C (Very Dense)</option>
                  <option value="D">Site Class D (Stiff Soil)</option>
                </select>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-medium text-stone-700 mb-1">
                  Tabuk Ss (g)
                </label>
                <input
                  type="number"
                  min={0.15}
                  max={0.65}
                  step={0.01}
                  value={params.ss}
                  onChange={(e) => update('ss', Math.max(0.1, Number(e.target.value) || 0.3))}
                  className="w-full px-2.5 py-2 text-xs bg-white border border-stone-300 rounded-md font-mono-tabular"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-stone-700 mb-1">
                  Tabuk S1 (g)
                </label>
                <input
                  type="number"
                  min={0.05}
                  max={0.30}
                  step={0.01}
                  value={params.s1}
                  onChange={(e) => update('s1', Math.max(0.05, Number(e.target.value) || 0.1))}
                  className="w-full px-2.5 py-2 text-xs bg-white border border-stone-300 rounded-md font-mono-tabular"
                />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-medium text-stone-700 mb-1">
                  {isArabic ? 'الحمل الحي السكني (kN/m²)' : 'Live Load (kN/m²)'}
                </label>
                <input
                  type="number"
                  min={1.5}
                  max={5.0}
                  step={0.1}
                  value={params.liveLoadRes}
                  onChange={(e) => update('liveLoadRes', Math.max(1.5, Number(e.target.value) || 2.0))}
                  className="w-full px-2.5 py-2 text-xs bg-white border border-stone-300 rounded-md font-mono-tabular"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-stone-700 mb-1">
                  {isArabic ? 'الأحمال الميتة الإضافية' : 'Superimposed DL (kN/m²)'}
                </label>
                <input
                  type="number"
                  min={2.0}
                  max={5.0}
                  step={0.1}
                  value={params.superDeadLoad}
                  onChange={(e) => update('superDeadLoad', Math.max(1.5, Number(e.target.value) || 3.2))}
                  className="w-full px-2.5 py-2 text-xs bg-white border border-stone-300 rounded-md font-mono-tabular"
                />
              </div>
            </div>
          </div>
        </div>

        {/* Right Detailed Results (8 cols) */}
        <div className="lg:col-span-8 space-y-6">
          {/* Seismic Response Spectrum & Story Shear */}
          <div className="bg-white border border-stone-200 rounded-lg p-6">
            <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
              <h3 className="text-sm font-semibold text-stone-900">
                {isArabic
                  ? 'طيف الاستجابة الزلزالية وتوزيع القص الطابقي (SBC 301)'
                  : 'SBC 301 Design Response Spectrum & Vertical Story Forces'}
              </h3>
              <span className="text-xs text-stone-500 font-mono-tabular">
                Ta = {calc.seismic.ta}s · T = {calc.seismic.tDesign}s · R = {calc.seismic.rFactor}
              </span>
            </div>

            <SpectrumChartSvg calc={calc} />

            <div className="overflow-x-auto mt-4">
              <table className="w-full text-xs border-collapse font-mono-tabular">
                <thead>
                  <tr className="border-b border-stone-200 text-stone-500">
                    <th className="py-2 text-left font-medium">Story Level</th>
                    <th className="py-2 text-right font-medium">hx (m)</th>
                    <th className="py-2 text-right font-medium">wx (kN)</th>
                    <th className="py-2 text-right font-medium">Fx (kN)</th>
                    <th className="py-2 text-right font-medium">Shear Vx (kN)</th>
                  </tr>
                </thead>
                <tbody>
                  {calc.seismic.storyForces.map((s, idx) => (
                    <tr key={idx} className="border-b border-stone-100">
                      <td className="py-2 font-sans text-stone-800">{s.level}</td>
                      <td className="py-2 text-right">{s.height.toFixed(2)}</td>
                      <td className="py-2 text-right">{s.weight.toLocaleString()}</td>
                      <td className="py-2 text-right font-semibold text-[#1E3A8A]">{s.force.toFixed(1)}</td>
                      <td className="py-2 text-right">{s.shear.toFixed(1)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          {/* Member Design Table: Slab, Girder, Columns, Footings */}
          <div className="bg-white border border-stone-200 rounded-lg p-6 space-y-5">
            <h3 className="text-sm font-semibold text-stone-900">
              {isArabic
                ? 'نتائج تصميم العناصر الإنشائية (البلاطات، الكمرات، الأعمدة، القواعد)'
                : 'SBC 304 Member Design Summary (Slab, Girder, Columns & Pad Footings)'}
            </h3>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
              <div className="p-4 bg-stone-50 rounded-md border border-stone-200 space-y-1.5">
                <div className="font-semibold text-stone-900">Slab: {calc.slab.systemName}</div>
                <div className="text-stone-600 font-mono-tabular">
                  Span L = {calc.slab.criticalSpan.toFixed(2)} m · h = {calc.slab.thicknessMm} mm · Mu = {calc.slab.muMax} kN·m
                </div>
                <div className="text-stone-800">{calc.slab.rebarChoice}</div>
                <div className="text-[#14532D] font-medium">{calc.slab.deflectionCheck}</div>
              </div>

              <div className="p-4 bg-stone-50 rounded-md border border-stone-200 space-y-1.5">
                <div className="font-semibold text-stone-900">Critical Girder: {calc.beam.beamTag}</div>
                <div className="text-stone-600 font-mono-tabular">
                  {calc.beam.widthMm} × {calc.beam.depthMm} mm · Span {calc.beam.span.toFixed(2)} m · wu = {calc.beam.wuLine} kN/m
                </div>
                <div className="text-stone-800">
                  Mu(-) = {calc.beam.muNeg} kN·m · Vu = {calc.beam.vuMax} kN
                </div>
                <div className="text-stone-800">
                  Steel: {calc.beam.topSteel} · {calc.beam.stirrups}
                </div>
              </div>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-xs border-collapse font-mono-tabular">
                <thead>
                  <tr className="border-b border-stone-200 text-stone-500">
                    <th className="py-2 text-left font-medium">Element</th>
                    <th className="py-2 text-left font-medium">Dimensions</th>
                    <th className="py-2 text-right font-medium">Pu (kN)</th>
                    <th className="py-2 text-left font-medium pl-4">Reinforcement</th>
                    <th className="py-2 text-right font-medium">Check / Capacity</th>
                  </tr>
                </thead>
                <tbody>
                  {calc.columns.map((c, idx) => (
                    <tr key={idx} className="border-b border-stone-100">
                      <td className="py-2 font-sans font-medium text-stone-900">{c.colTag}</td>
                      <td className="py-2">
                        {c.widthMm}×{c.depthMm} mm (ρ={c.rhoPercent}%)
                      </td>
                      <td className="py-2 text-right">{c.puFactored.toLocaleString()}</td>
                      <td className="py-2 pl-4 font-sans">{c.mainBars}</td>
                      <td className="py-2 text-right text-[#14532D]">
                        φPn = {c.axialCapacityPhiPn.toLocaleString()} kN ({c.utilization}%)
                      </td>
                    </tr>
                  ))}
                  {calc.footings.map((f, idx) => (
                    <tr key={`ft-${idx}`} className="border-b border-stone-100">
                      <td className="py-2 font-sans font-medium text-stone-900">{f.footingTag}</td>
                      <td className="py-2">
                        {f.lengthM.toFixed(1)}×{f.widthM.toFixed(1)}×{f.thicknessMm / 1000} m
                      </td>
                      <td className="py-2 text-right">{f.factoredLoadPu.toLocaleString()}</td>
                      <td className="py-2 pl-4 font-sans">{f.flexuralSteel}</td>
                      <td className="py-2 text-right text-[#14532D]">
                        Vu={f.punchingDemandVu} ≤ φVc={f.punchingCapacityPhiVc} kN
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
