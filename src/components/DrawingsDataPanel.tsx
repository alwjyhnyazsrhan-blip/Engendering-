import React, { useState } from 'react';
import { ARCHITECTURAL_DATA } from '../data/projectData';

interface DrawingsDataPanelProps {
  isArabic: boolean;
}

export const DrawingsDataPanel: React.FC<DrawingsDataPanelProps> = ({ isArabic }) => {
  const [selectedPdf, setSelectedPdf] = useState<'drawings' | 'template'>('drawings');

  const pdfSrc =
    selectedPdf === 'drawings'
      ? '/assets/aistudio/_______89386e52.pdf'
      : '/assets/aistudio/DOC-20261204-WA0003_1b6d46d5.pdf';

  return (
    <div className="max-w-[1280px] mx-auto px-6 py-8 space-y-8" dir={isArabic ? 'rtl' : 'ltr'}>
      <div className="flex flex-wrap items-end justify-between gap-4 border-b border-stone-200 pb-5">
        <div>
          <p className="text-xs text-stone-500">
            {ARCHITECTURAL_DATA.office} · {ARCHITECTURAL_DATA.location}
          </p>
          <h2 className="font-display text-3xl font-semibold text-stone-900 mt-1">
            {isArabic
              ? 'المخططات المعمارية المعتمدة وجداول المساحات والفتحات'
              : 'Source Architectural Drawings & Extracted Engineering Schedules'}
          </h2>
        </div>

        <div className="inline-flex items-center gap-1 p-1 bg-stone-200/70 rounded-lg">
          <button
            type="button"
            onClick={() => setSelectedPdf('drawings')}
            className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
              selectedPdf === 'drawings' ? 'bg-white text-stone-900 shadow-sm' : 'text-stone-600 hover:text-stone-900'
            }`}
          >
            {isArabic ? 'مخططات المشروع (10 صفحات)' : 'Architectural Plans (10 Pages)'}
          </button>
          <button
            type="button"
            onClick={() => setSelectedPdf('template')}
            className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
              selectedPdf === 'template' ? 'bg-white text-stone-900 shadow-sm' : 'text-stone-600 hover:text-stone-900'
            }`}
          >
            {isArabic ? 'نموذج تقرير الجامعة (CIVE 498)' : 'FBSU CIVE 498 Template'}
          </button>
        </div>
      </div>

      {/* Embedded PDF Viewer */}
      <div className="bg-white border border-stone-200 rounded-lg overflow-hidden">
        <iframe
          src={pdfSrc}
          title={selectedPdf === 'drawings' ? 'Architectural Plans PDF' : 'FBSU CIVE 498 Template PDF'}
          className="w-full h-[640px] border-0"
        />
      </div>

      {/* Extracted Engineering Data Tables */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-white border border-stone-200 rounded-lg p-6">
          <h3 className="text-sm font-semibold text-stone-900 mb-3">
            {isArabic ? 'جدول المساحات والمناسيب (قطعة رقم ١٠٢٠)' : 'Area Schedule & Floor Elevations (Plot 1020)'}
          </h3>
          <table className="w-full text-xs border-collapse font-mono-tabular">
            <thead>
              <tr className="border-b border-stone-200 text-stone-500">
                <th className="py-2 text-left font-medium">Floor</th>
                <th className="py-2 text-right font-medium">Area (m²)</th>
                <th className="py-2 text-right font-medium">Level</th>
                <th className="py-2 text-left font-medium pl-3">Ratio / Use</th>
              </tr>
            </thead>
            <tbody>
              {ARCHITECTURAL_DATA.areaSchedule.map((row, idx) => (
                <tr key={idx} className="border-b border-stone-100">
                  <td className="py-2 font-sans font-medium text-stone-900">{row.floor}</td>
                  <td className="py-2 text-right">{row.area.toFixed(2)}</td>
                  <td className="py-2 text-right">{row.level}</td>
                  <td className="py-2 pl-3 font-sans text-stone-600">{row.ratio}</td>
                </tr>
              ))}
              <tr className="bg-stone-50 font-semibold">
                <td className="py-2 font-sans">Total Built-Up Area</td>
                <td className="py-2 text-right">1,168.25</td>
                <td className="py-2 text-right">+11.00 m</td>
                <td className="py-2 pl-3 font-sans">4 Units · Plot 800.00 m²</td>
              </tr>
            </tbody>
          </table>
        </div>

        <div className="bg-white border border-stone-200 rounded-lg p-6">
          <h3 className="text-sm font-semibold text-stone-900 mb-3">
            {isArabic ? 'إحداثيات الموقع والارتدادات النظامية' : 'Site Coordinates & Setback Regulations'}
          </h3>
          <div className="space-y-4">
            <table className="w-full text-xs border-collapse font-mono-tabular">
              <thead>
                <tr className="border-b border-stone-200 text-stone-500">
                  <th className="py-1.5 text-left font-medium">Direction</th>
                  <th className="py-1.5 text-left font-medium">Adjacent Boundary</th>
                  <th className="py-1.5 text-right font-medium">Setback</th>
                </tr>
              </thead>
              <tbody>
                {ARCHITECTURAL_DATA.setbacks.map((s, idx) => (
                  <tr key={idx} className="border-b border-stone-100">
                    <td className="py-1.5 font-sans font-medium text-stone-900">{s.direction}</td>
                    <td className="py-1.5 font-sans text-stone-600">{s.boundary}</td>
                    <td className="py-1.5 text-right">{s.setback}</td>
                  </tr>
                ))}
              </tbody>
            </table>

            <div className="text-xs text-stone-600 grid grid-cols-2 gap-2 pt-2 border-t border-stone-100 font-mono-tabular">
              {ARCHITECTURAL_DATA.coordinates.map((pt) => (
                <div key={pt.id}>
                  <span className="text-stone-400">#{pt.id}:</span> {pt.north}, {pt.east}
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
