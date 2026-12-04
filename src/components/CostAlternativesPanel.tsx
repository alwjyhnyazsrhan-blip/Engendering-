import React from 'react';
import { EngineeringCalculations } from '../utils/structuralCalculations';
import { LccChartSvg } from './ReportDiagrams';

interface CostAlternativesPanelProps {
  calc: EngineeringCalculations;
  isArabic: boolean;
}

export const CostAlternativesPanel: React.FC<CostAlternativesPanelProps> = ({ calc, isArabic }) => {
  const ribbed = calc.alternatives.find((a) => a.id === 'ribbed')!;
  const flat = calc.alternatives.find((a) => a.id === 'flat')!;

  return (
    <div className="max-w-[1200px] mx-auto px-6 py-8 space-y-8" dir={isArabic ? 'rtl' : 'ltr'}>
      <div className="border-b border-stone-200 pb-5">
        <p className="text-xs text-stone-500">
          {isArabic
            ? 'الفصل الرابع (4.1 – 4.5) · مقارنة البدائل الإنشائية وتحليل التكلفة العمرية لمدة 30 عاماً'
            : 'Chapter 4 (4.1 – 4.5) · Alternative Structural Systems, Iterations & 30-Year Life-Cycle Cost'}
        </p>
        <h2 className="font-display text-3xl font-semibold text-stone-900 mt-1">
          {isArabic
            ? 'تحليل البدائل الإنشائية والتقييم الاقتصادي (ريال سعودي)'
            : 'Structural Alternatives & 30-Year Economic Assessment (SAR)'}
        </h2>
      </div>

      {/* Summary Banner Metrics */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="bg-white border border-stone-200 rounded-lg p-5">
          <div className="text-xs text-stone-500">
            {isArabic ? 'الوفر الاقتصادي لـ 30 عاماً (مقابل المسطح)' : '30-Year LCC Savings vs. Flat Plate'}
          </div>
          <div className="font-mono-tabular text-2xl font-semibold text-[#14532D] mt-1">
            SAR {(flat.lcc30YrSar - ribbed.lcc30YrSar).toLocaleString()}
          </div>
          <div className="text-xs text-stone-600 mt-1">
            {isArabic ? 'نتيجة تقليل الخرسانة وأحمال التكييف' : 'Driven by concrete volume & cooling load savings'}
          </div>
        </div>

        <div className="bg-white border border-stone-200 rounded-lg p-5">
          <div className="text-xs text-stone-500">
            {isArabic ? 'الكمية الإجمالية للخرسانة (البلاطة المختارة)' : 'Concrete Volume (Selected Ribbed Slab)'}
          </div>
          <div className="font-mono-tabular text-2xl font-semibold text-stone-900 mt-1">
            {ribbed.concreteVolM3} m³
          </div>
          <div className="text-xs text-stone-600 mt-1 font-mono-tabular">
            {flat.concreteVolM3 - ribbed.concreteVolM3} m³ {isArabic ? 'وفر بالخرسانة (~18.5 طن CO₂)' : 'less concrete (~18.5 t CO₂e avoided)'}
          </div>
        </div>

        <div className="bg-white border border-stone-200 rounded-lg p-5">
          <div className="text-xs text-stone-500">
            {isArabic ? 'التكلفة التقديرية للمتر المربع (إنشائي + تشطيب)' : 'Unit Turnkey Rate (1,168.25 m²)'}
          </div>
          <div className="font-mono-tabular text-2xl font-semibold text-[#1E3A8A] mt-1">
            SAR {Math.round(ribbed.initialCostSar / 1168.25).toLocaleString()} / m²
          </div>
          <div className="text-xs text-stone-600 mt-1 font-mono-tabular">
            {isArabic ? 'إجمالي الإنشاء الأولي:' : 'Initial CAPEX:'} SAR {ribbed.initialCostSar.toLocaleString()}
          </div>
        </div>
      </div>

      {/* Alternatives Table & Chart */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <div className="lg:col-span-7 bg-white border border-stone-200 rounded-lg p-6">
          <h3 className="text-sm font-semibold text-stone-900 mb-4">
            {isArabic ? 'جدول المقارنة الهندسية والمالية للبدائل الثلاثة' : 'Quantitative Comparison of Candidate Floor Systems'}
          </h3>
          <div className="overflow-x-auto">
            <table className="w-full text-xs border-collapse font-mono-tabular">
              <thead>
                <tr className="border-b border-stone-200 text-stone-500">
                  <th className="py-2 text-left font-medium">System</th>
                  <th className="py-2 text-right font-medium">Conc. (m³)</th>
                  <th className="py-2 text-right font-medium">Steel (t)</th>
                  <th className="py-2 text-right font-medium">Base Shear</th>
                  <th className="py-2 text-right font-medium">Initial CAPEX</th>
                  <th className="py-2 text-right font-medium">30-Yr LCC</th>
                </tr>
              </thead>
              <tbody>
                {calc.alternatives.map((alt) => (
                  <tr
                    key={alt.id}
                    className={`border-b border-stone-100 ${alt.id === 'ribbed' ? 'bg-blue-50/40 font-semibold' : ''}`}
                  >
                    <td className="py-2.5 font-sans text-stone-900">{alt.name}</td>
                    <td className="py-2.5 text-right">{alt.concreteVolM3}</td>
                    <td className="py-2.5 text-right">{alt.steelTon}</td>
                    <td className="py-2.5 text-right">{alt.baseShearKn} kN</td>
                    <td className="py-2.5 text-right">{alt.initialCostSar.toLocaleString()}</td>
                    <td className="py-2.5 text-right text-[#1E3A8A]">{alt.lcc30YrSar.toLocaleString()}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        <div className="lg:col-span-5 bg-white border border-stone-200 rounded-lg p-6">
          <h3 className="text-sm font-semibold text-stone-900 mb-2">
            {isArabic ? 'التكلفة الأولية مقابل التكلفة العمرية (30 عاماً)' : 'Initial Cost vs. 30-Year Net Present LCC'}
          </h3>
          <LccChartSvg calc={calc} />
        </div>
      </div>

      {/* Design Iterations Evidence */}
      <div className="bg-white border border-stone-200 rounded-lg p-6">
        <h3 className="text-sm font-semibold text-stone-900 mb-4">
          {isArabic ? 'مراحل التحسين والتكرار التصميمي (Section 4.2)' : 'Documented Design Iterations Evidence (Section 4.2)'}
        </h3>
        <div className="overflow-x-auto">
          <table className="w-full text-xs border-collapse font-mono-tabular">
            <thead>
              <tr className="border-b border-stone-200 text-stone-500">
                <th className="py-2 text-left font-medium">Iteration</th>
                <th className="py-2 text-left font-medium">Structural Modification</th>
                <th className="py-2 text-right font-medium">Max Drift</th>
                <th className="py-2 text-right font-medium">Concrete (m³)</th>
                <th className="py-2 text-right font-medium">Steel (kg/m²)</th>
                <th className="py-2 text-left font-medium pl-4">Verification Outcome</th>
              </tr>
            </thead>
            <tbody>
              {calc.iterations.map((it, idx) => (
                <tr key={idx} className="border-b border-stone-100">
                  <td className="py-2.5 font-sans font-semibold text-stone-900">{it.iteration}</td>
                  <td className="py-2.5 font-sans text-stone-700">{it.modification}</td>
                  <td className="py-2.5 text-right">{it.maxDriftRatio.toFixed(4)}</td>
                  <td className="py-2.5 text-right">{it.concreteM3}</td>
                  <td className="py-2.5 text-right">{it.steelKgM2.toFixed(1)}</td>
                  <td className="py-2.5 pl-4 font-sans text-stone-700">{it.status}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
