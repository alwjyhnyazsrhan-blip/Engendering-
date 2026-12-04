import { FileDown } from 'lucide-react';

const DOCX_URL = '/CIVE498_Graduation_Project_Report_Tabuk_Plot1020.docx';

export default function App() {
  return (
    <main className="min-h-screen bg-[#F8F7F4] text-[#1C1917] flex items-center justify-center p-6" dir="rtl">
      <section className="w-full max-w-xl bg-white border border-stone-200 rounded-lg p-8 sm:p-10 text-center space-y-6">
        <div className="space-y-2">
          <p className="text-xs text-stone-500">
            جامعة فهد بن سلطان · كلية الهندسة · قسم الهندسة المدنية (CIVE 498)
          </p>
          <h1 className="font-display text-2xl sm:text-3xl font-semibold text-stone-900">
            التقرير الكامل لمشروع التخرج — قطعة ١٠٢٠ حي المصيف ١، تبوك
          </h1>
          <p className="text-sm text-stone-600 leading-relaxed">
            ملف Word (.docx) كامل ومنسق بخط Times New Roman 12pt، يتضمن الغلاف، الملخص، الشكر، الإقرار، الفهارس،
            الفصول الخمسة كاملة، المراجع، والملاحق (A, B, C) وفق الكود السعودي SBC 301 / SBC 304 / SBC 602.
          </p>
        </div>

        <div className="pt-2">
          <a
            href={DOCX_URL}
            download="CIVE498_Graduation_Project_Report_Tabuk_Plot1020.docx"
            className="inline-flex items-center justify-center gap-2.5 px-6 py-3 text-sm font-semibold text-white bg-[#1E3A8A] rounded-md hover:bg-[#172E6E] transition-colors"
          >
            <FileDown className="w-4 h-4" />
            تحميل ملف التقرير الكامل (.docx)
          </a>
        </div>

        <p className="text-xs text-stone-500 font-mono-tabular">
          CIVE498_Graduation_Project_Report_Tabuk_Plot1020.docx
        </p>
      </section>
    </main>
  );
}
