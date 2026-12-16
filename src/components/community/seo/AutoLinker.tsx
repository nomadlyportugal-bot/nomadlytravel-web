import React from 'react';
import { Link } from 'react-router-dom';

const SEO_LINKS: Record<string, string> = {
  'algarve': '/campervans/algarve',
  'faro': '/campervans/faro',
  'lagos': '/campervans/lagos',
  'lisbonne': '/campervans/lisbonne',
  'porto': '/campervans/porto',
  'camping-car': '/campervans',
  'camping-cars': '/campervans',
  'van am[eé]nag[eé]': '/campervans',
  'vans am[eé]nag[eé]s': '/campervans',
  'van': '/campervans',
  'vans': '/campervans'
};

interface AutoLinkerProps {
  text: string;
  className?: string;
}

export const AutoLinker: React.FC<AutoLinkerProps> = ({ text, className = "" }) => {
  if (!text) return null;

  // Build a complex regex that matches any of the exact phrases with word boundaries
  const pattern = new RegExp(`\\b(${Object.keys(SEO_LINKS).join('|')})\\b`, 'gi');
  
  const parts = text.split(pattern);

  return (
    <div className={className}>
      {parts.map((part, i) => {
        // Special case normalization for accents
        const normalizedPart = part.toLowerCase()
          .replace(/[éèêë]/g, 'e')
          .replace(/[àâä]/g, 'a')
          .replace(/[îï]/g, 'i')
          .replace(/[ôö]/g, 'o')
          .replace(/[ûü]/g, 'u');
          
        // Reverse match against dict
        let matchedKey = null;
        for (const key of Object.keys(SEO_LINKS)) {
           const re = new RegExp(`^${key}$`, 'gi');
           if (re.test(part)) {
               matchedKey = key;
               break;
           }
        }

        if (matchedKey && SEO_LINKS[matchedKey]) {
          return (
            <Link 
              key={i} 
              to={SEO_LINKS[matchedKey]}
              className="text-emerald-500 hover:text-emerald-400 font-bold hover:underline decoration-emerald-500/50 underline-offset-4 transition-colors"
            >
              {part}
            </Link>
          );
        }
        
        // Render normal text with line breaks formatted properly
        return (
          <span key={i}>
            {part.split('\n').map((line, j, arr) => (
              <React.Fragment key={j}>
                {line}
                {j !== arr.length - 1 && <br />}
              </React.Fragment>
            ))}
          </span>
        );
      })}
    </div>
  );
};
