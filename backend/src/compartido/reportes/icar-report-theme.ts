/** Identidad compartida de PDF carta, tickets térmicos y Excel.
 * La impresora térmica conserva su perfil monocromático.
 * La composición se mantiene en los dos renderizadores compartidos.
 */
export const ICAR_REPORT_THEME = {
  brand: {
    name: 'ICAR',
    company: 'Industria Cárnica Arancibia - ICAR',
    thermalCompany: 'INDUSTRIA CÁRNICA ARANCIBIA',
    tagline: 'Sabor & Calidad',
  },
  fonts: { regular: 'Helvetica', bold: 'Helvetica-Bold', excel: 'Arial' },
  colors: {
    blue: '#07599C', darkBlue: '#063B79', lightBlue: '#EAF4FB',
    red: '#E42420', text: '#203040', muted: '#657789',
    border: '#D7E1E8', white: '#FFFFFF', metricBorder: '#C7DEEC',
    alternate: '#F7FAFC', group: '#D7EBF7', footer: '#BFD4E1',
    excelContext: '#465B6D',
  },
  letter: { size: 'LETTER', margin: 32 },
  thermal: { widthMm: 80, margin: 10, ink: '#000000', separator: '#B0B0B0' },
} as const;

/** ExcelJS espera ARGB sin el prefijo CSS. */
export function reportExcelColor(color: string): string {
  return color.replace('#', '');
}

/** Perfil de impresión sin rellenos. El corporativo sigue disponible. */
export const ICAR_INK_SAVING_COLORS = {
  ...ICAR_REPORT_THEME.colors,
  blue: '#000000', darkBlue: '#000000', text: '#000000',
  muted: '#000000', border: '#AAAAAA', footer: '#777777',
};
