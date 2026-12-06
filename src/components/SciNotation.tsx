import React from 'react';

interface SciNotationProps {
  value: number;
  digits?: number;
  className?: string;
}

/**
 * Renders numeric values in textbook scientific notation (e.g. 1.80 × 10^-5) using real <sup> tags.
 * Values in [0.01, 10) are rendered in standard decimal form.
 */
export const SciNotation: React.FC<SciNotationProps> = ({
  value,
  digits = 2,
  className = '',
}) => {
  if (!Number.isFinite(value) || value <= 0) {
    return <span className={className}>0</span>;
  }

  if (value >= 0.01 && value < 10) {
    return <span className={className}>{value.toFixed(digits + 1)}</span>;
  }

  let exp = Math.floor(Math.log10(value));
  let mantissa = value / Math.pow(10, exp);
  if (Number(mantissa.toFixed(digits)) >= 10) {
    mantissa = 1;
    exp += 1;
  }

  return (
    <span className={`inline-flex items-baseline whitespace-nowrap ${className}`}>
      {mantissa.toFixed(digits)} × 10
      <sup className="text-[0.75em] leading-none ml-0.5">{exp}</sup>
    </span>
  );
};

const UNICODE_SUP_MAP: Record<string, string> = {
  '⁻': '-',
  '⁰': '0',
  '¹': '1',
  '²': '2',
  '³': '3',
  '⁴': '4',
  '⁵': '5',
  '⁶': '6',
  '⁷': '7',
  '⁸': '8',
  '⁹': '9',
  'ᵖ': 'p',
  'ᴴ': 'H',
  'ᴼ': 'O',
};

function decodeUnicodeSup(sup: string): string {
  return sup
    .split('')
    .map((ch) => UNICODE_SUP_MAP[ch] ?? ch)
    .join('');
}

interface SciTextProps {
  text: string;
  className?: string;
}

/**
 * Converts E-notation (1.8e-5) or Unicode power-of-10 strings (10⁻¹⁴, 10⁻ᵖᴴ)
 * inside textbook/formula prose into real <sup> tags.
 */
export const SciText: React.FC<SciTextProps> = ({ text, className }) => {
  const tokenRegex = /(\d+(?:\.\d+)?[eE][+-]?\d+|10[⁻⁰¹²³⁴⁵⁶⁷⁸⁹ᵖᴴᴼ]+)/g;
  const parts: React.ReactNode[] = [];
  let lastIndex = 0;
  let match: RegExpExecArray | null;
  let key = 0;

  while ((match = tokenRegex.exec(text)) !== null) {
    if (match.index > lastIndex) {
      parts.push(text.slice(lastIndex, match.index));
    }

    const token = match[0];
    if (token.startsWith('10')) {
      const expText = decodeUnicodeSup(token.slice(2));
      parts.push(
        <span key={`sci-${key++}`} className="inline-flex items-baseline whitespace-nowrap">
          10<sup className="text-[0.75em] leading-none ml-0.5">{expText}</sup>
        </span>
      );
    } else {
      const [mantissa, rawExp] = token.split(/[eE]/);
      const expNum = parseInt(rawExp, 10);
      parts.push(
        <span key={`sci-${key++}`} className="inline-flex items-baseline whitespace-nowrap">
          {mantissa} × 10<sup className="text-[0.75em] leading-none ml-0.5">{expNum}</sup>
        </span>
      );
    }

    lastIndex = match.index + token.length;
  }

  if (lastIndex < text.length) {
    parts.push(text.slice(lastIndex));
  }

  return <span className={className}>{parts}</span>;
};
