import React from 'react';

interface FormattedMessageProps {
  text: string;
}

/**
 * Cleanly parses and renders AI responses into structured typography without ever exposing
 * raw Markdown markers (#, ##, *, **) or raw LaTeX delimiters ($$, \text{}, \frac{}).
 */
export const FormattedMessage: React.FC<FormattedMessageProps> = ({ text }) => {
  const normalizeLine = (raw: string): string => {
    let line = raw;
    // Normalize any residual LaTeX blocks into clean readable math
    line = line.replace(/\$\$/g, '');
    line = line.replace(/\\times/g, '×');
    line = line.replace(/\\leq/g, '≤');
    line = line.replace(/\\geq/g, '≥');
    line = line.replace(/\\text\{([^}]*)\}/g, '$1');
    line = line.replace(/\\frac\{([^}]*)\}\{([^}]*)\}/g, '($1) / ($2)');
    // Remove leading markdown hashes (#, ##, ###)
    line = line.replace(/^#{1,6}\s+/, '');
    return line;
  };

  const renderInlineTokens = (segment: string): React.ReactNode[] => {
    // Strip remaining standalone asterisks or hashes while preserving intentional **bold** / `code` styling
    const parts: React.ReactNode[] = [];
    const tokenRegex = /(\*\*[^*]+\*\*|`[^`]+`)/g;
    let lastIndex = 0;
    let match: RegExpExecArray | null;
    let keyIdx = 0;

    while ((match = tokenRegex.exec(segment)) !== null) {
      if (match.index > lastIndex) {
        const plain = segment.slice(lastIndex, match.index).replace(/[*#]/g, '');
        if (plain) parts.push(<span key={`t-${keyIdx++}`}>{plain}</span>);
      }
      const token = match[0];
      if (token.startsWith('**') && token.endsWith('**')) {
        parts.push(
          <strong key={`b-${keyIdx++}`} className="font-bold text-[#EFE5CF]">
            {token.slice(2, -2).replace(/[*#]/g, '')}
          </strong>
        );
      } else if (token.startsWith('`') && token.endsWith('`')) {
        parts.push(
          <code
            key={`c-${keyIdx++}`}
            className="px-1.5 py-0.5 mx-0.5 rounded bg-[#0F1E3D] border border-[#F68C1E]/30 text-[#F68C1E] font-mono text-[11px]"
          >
            {token.slice(1, -1)}
          </code>
        );
      }
      lastIndex = match.index + token.length;
    }

    if (lastIndex < segment.length) {
      const tail = segment.slice(lastIndex).replace(/[*#]/g, '');
      if (tail) parts.push(<span key={`t-${keyIdx++}`}>{tail}</span>);
    }

    return parts;
  };

  const lines = text.split('\n');

  return (
    <div className="space-y-2 leading-relaxed">
      {lines.map((rawLine, idx) => {
        const trimmed = rawLine.trim();
        if (!trimmed) {
          return <div key={idx} className="h-1" />;
        }

        const isHeading = /^#{1,6}\s+/.test(trimmed) || (
          trimmed.endsWith(':') && trimmed.length < 65 && !trimmed.startsWith('•') && !trimmed.startsWith('-')
        );
        const isBullet = /^[-*•]\s+/.test(trimmed);
        const isFormula = trimmed.toLowerCase().startsWith('formula:') || trimmed.includes('\\frac') || trimmed.startsWith('$$');

        const cleaned = normalizeLine(trimmed);

        if (isFormula) {
          return (
            <div
              key={idx}
              className="my-2 px-3.5 py-2.5 rounded-xl bg-[#0F1E3D] border border-[#F68C1E]/35 font-mono text-xs text-[#F68C1E] shadow-inner"
            >
              {cleaned.replace(/[*#]/g, '')}
            </div>
          );
        }

        if (isBullet) {
          const bulletContent = cleaned.replace(/^[-*•]\s+/, '');
          return (
            <div key={idx} className="flex items-start gap-2.5 pl-1">
              <span className="w-1.5 h-1.5 rounded-full bg-[#F68C1E] mt-2 shrink-0" />
              <div className="text-[#E3D7BD]">{renderInlineTokens(bulletContent)}</div>
            </div>
          );
        }

        if (isHeading) {
          return (
            <div key={idx} className="font-bold text-[#EFE5CF] text-xs sm:text-sm pt-1 tracking-wide">
              {renderInlineTokens(cleaned)}
            </div>
          );
        }

        return (
          <p key={idx} className="text-[#EFE5CF]/90">
            {renderInlineTokens(cleaned)}
          </p>
        );
      })}
    </div>
  );
};
