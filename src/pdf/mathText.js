import { measureHelvetica } from "./helveticaMetrics.js";

// Helvetica's WinAnsi encoding does not contain ≥ and ≤. Use the standard
// PDF Symbol font for these two glyphs, retaining Helvetica for all other text.
// Adobe Symbol encoding: greaterequal = 0xB3; lessequal = 0xA3.
const SYMBOL_CODES = { '≥': 0xB3, '≤': 0xA3 };
const SYMBOL_ADVANCE = 0.549; // standard Symbol glyph widths, in em

export function writePdfMathText(doc, text, x, y) {
  const lines = Array.isArray(text) ? text : [text];
  if (!lines.some(line => /[≥≤]/u.test(line))) {
    doc.text(text, x, y);
    return;
  }
  const font = doc.getFont();
  const scale = doc.internal.scaleFactor;
  const lineHeight = doc.getLineHeight() / scale;
  const advance = doc.getFontSize() * SYMBOL_ADVANCE / scale;
  try {
    lines.forEach((line, index) => {
      let left = x;
      const baseline = y + index * lineHeight;
      for (const part of line.split(/([≥≤])/u)) {
        if (!part) continue;
        if (Object.hasOwn(SYMBOL_CODES, part)) {
          doc.setFont('symbol', 'normal');
          // Send the one-byte Symbol character code, not a Unicode code point
          // that the built-in font cannot encode.
          doc.text(String.fromCharCode(SYMBOL_CODES[part]), left, baseline,
            { flags: { autoencode: false, noBOM: true } });
          left += advance;
          doc.setFont(font.fontName, font.fontStyle);
        } else {
          doc.text(part, left, baseline);
          left += measureHelvetica(doc,part);
        }
      }
    });
  } finally {
    doc.setFont(font.fontName, font.fontStyle);
  }
}
