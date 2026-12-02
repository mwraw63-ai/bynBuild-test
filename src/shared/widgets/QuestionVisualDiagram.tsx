import React from 'react';
import { VisualDiagramId } from '../models/types';

interface QuestionVisualDiagramProps {
  diagramId: VisualDiagramId;
}

export const QuestionVisualDiagram: React.FC<QuestionVisualDiagramProps> = ({ diagramId }) => {
  return (
    <div className="glass-surface-subtle rounded-2xl p-4 flex items-center justify-center overflow-hidden">
      {diagramId === 'geometric_triangles' && (
        <svg viewBox="0 0 280 210" className="w-full max-w-[260px] h-auto" aria-label="مثلث مقسم إلى 9 مثلثات صغيرة">
          {/* Outer big triangle: (140,16), (26,190), (254,190) */}
          <polygon points="140,16 26,190 254,190" fill="rgba(22,166,181,0.08)" stroke="#35C7D0" strokeWidth="2.2" />
          {/* Horizontal dividers at 1/3 and 2/3 height */}
          <line x1="102" y1="74" x2="178" y2="74" stroke="#35C7D0" strokeWidth="1.8" />
          <line x1="64" y1="132" x2="216" y2="132" stroke="#35C7D0" strokeWidth="1.8" />
          {/* Diagonal parallel lines */}
          <line x1="102" y1="74" x2="178" y2="190" stroke="#16A6B5" strokeWidth="1.6" />
          <line x1="64" y1="132" x2="102" y2="190" stroke="#16A6B5" strokeWidth="1.6" />
          <line x1="178" y1="74" x2="102" y2="190" stroke="#16A6B5" strokeWidth="1.6" />
          <line x1="216" y1="132" x2="178" y2="190" stroke="#16A6B5" strokeWidth="1.6" />
        </svg>
      )}

      {diagramId === 'number_pyramid' && (
        <svg viewBox="0 0 280 185" className="w-full max-w-[260px] h-auto" aria-label="هرم الأرقام">
          {/* Top */}
          <rect x="112" y="14" width="56" height="40" rx="10" fill="rgba(53,199,208,0.18)" stroke="#35C7D0" strokeWidth="1.8" />
          <text x="140" y="40" textAnchor="middle" fill="#F3F7F7" fontSize="18" fontWeight="700">؟</text>
          {/* Middle */}
          <rect x="74" y="72" width="56" height="40" rx="10" fill="rgba(10,41,48,0.85)" stroke="#16A6B5" strokeWidth="1.5" />
          <text x="102" y="97" textAnchor="middle" fill="#A8BEC1" fontSize="14" fontWeight="600">5+7</text>
          <rect x="150" y="72" width="56" height="40" rx="10" fill="rgba(10,41,48,0.85)" stroke="#16A6B5" strokeWidth="1.5" />
          <text x="178" y="97" textAnchor="middle" fill="#A8BEC1" fontSize="14" fontWeight="600">7+9</text>
          {/* Bottom */}
          <rect x="36" y="130" width="56" height="40" rx="10" fill="rgba(6,49,58,0.9)" stroke="rgba(255,255,255,0.22)" strokeWidth="1.5" />
          <text x="64" y="156" textAnchor="middle" fill="#F3F7F7" fontSize="17" fontWeight="700">5</text>
          <rect x="112" y="130" width="56" height="40" rx="10" fill="rgba(6,49,58,0.9)" stroke="rgba(255,255,255,0.22)" strokeWidth="1.5" />
          <text x="140" y="156" textAnchor="middle" fill="#F3F7F7" fontSize="17" fontWeight="700">7</text>
          <rect x="188" y="130" width="56" height="40" rx="10" fill="rgba(6,49,58,0.9)" stroke="rgba(255,255,255,0.22)" strokeWidth="1.5" />
          <text x="216" y="156" textAnchor="middle" fill="#F3F7F7" fontSize="17" fontWeight="700">9</text>
        </svg>
      )}

      {diagramId === 'compass_directions' && (
        <svg viewBox="0 0 260 190" className="w-full max-w-[240px] h-auto" aria-label="مخطط البوصلة والاتجاهات">
          <circle cx="130" cy="95" r="66" stroke="rgba(255,255,255,0.16)" strokeWidth="1.5" fill="rgba(6,49,58,0.35)" />
          <line x1="130" y1="22" x2="130" y2="168" stroke="rgba(53,199,208,0.35)" strokeDasharray="4 4" />
          <line x1="56" y1="95" x2="204" y2="95" stroke="rgba(53,199,208,0.35)" strokeDasharray="4 4" />
          {/* Path: start (130,115) -> North (130,55) -> East (175,55) -> South (175,115) */}
          <path d="M130 115 L130 55 L175 55 L175 115" fill="none" stroke="#35C7D0" strokeWidth="2.8" strokeLinecap="round" strokeLinejoin="round" />
          <circle cx="130" cy="115" r="5" fill="#F2B85B" />
          <circle cx="175" cy="115" r="5" fill="#39C99A" />
          <text x="130" y="15" textAnchor="middle" fill="#F3F7F7" fontSize="12" fontWeight="700">شمال</text>
          <text x="130" y="183" textAnchor="middle" fill="#A8BEC1" fontSize="12">جنوب</text>
          <text x="225" y="99" textAnchor="middle" fill="#35C7D0" fontSize="12" fontWeight="700">شرق</text>
          <text x="35" y="99" textAnchor="middle" fill="#A8BEC1" fontSize="12">غرب</text>
        </svg>
      )}

      {diagramId === 'solar_orbit' && (
        <svg viewBox="0 0 280 175" className="w-full max-w-[260px] h-auto" aria-label="مدارات المجموعة الشمسية">
          <circle cx="38" cy="88" r="22" fill="#F2B85B" fillOpacity="0.88" />
          <circle cx="38" cy="88" r="28" stroke="#F2B85B" strokeOpacity="0.3" strokeWidth="1.5" fill="none" />
          {[56, 94, 134, 178].map((r, idx) => (
            <path
              key={r}
              d={`M 38 ${88 - r} A ${r} ${r} 0 0 1 38 ${88 + r}`}
              fill="none"
              stroke="rgba(53,199,208,0.35)"
              strokeWidth="1.2"
              strokeDasharray={idx === 0 ? undefined : '4 4'}
            />
          ))}
          <circle cx="94" cy="88" r="5.5" fill="#35C7D0" />
          <text x="94" y="110" textAnchor="middle" fill="#35C7D0" fontSize="11" fontWeight="700">1</text>
          <circle cx="132" cy="88" r="7.5" fill="#A8BEC1" />
          <text x="132" y="112" textAnchor="middle" fill="#A8BEC1" fontSize="11">2</text>
          <circle cx="172" cy="88" r="8" fill="#16A6B5" />
          <text x="172" y="112" textAnchor="middle" fill="#A8BEC1" fontSize="11">3</text>
          <circle cx="216" cy="88" r="6.5" fill="#F16F75" />
          <text x="216" y="112" textAnchor="middle" fill="#A8BEC1" fontSize="11">4</text>
        </svg>
      )}

      {diagramId === 'circuit_logic' && (
        <svg viewBox="0 0 290 140" className="w-full max-w-[270px] h-auto" aria-label="دائرة بوابات منطقية OR ثم NOT">
          <text x="18" y="45" fill="#35C7D0" fontSize="13" fontWeight="700">A = 1</text>
          <text x="18" y="98" fill="#A8BEC1" fontSize="13" fontWeight="700">B = 0</text>
          <line x1="58" y1="41" x2="102" y2="41" stroke="#35C7D0" strokeWidth="2" />
          <line x1="58" y1="94" x2="102" y2="94" stroke="#71888C" strokeWidth="2" />
          <rect x="102" y="28" width="60" height="80" rx="12" fill="rgba(22,166,181,0.16)" stroke="#35C7D0" strokeWidth="1.8" />
          <text x="132" y="73" textAnchor="middle" fill="#F3F7F7" fontSize="14" fontWeight="700">OR</text>
          <line x1="162" y1="68" x2="194" y2="68" stroke="#35C7D0" strokeWidth="2" />
          <polygon points="194,46 232,68 194,90" fill="rgba(10,41,48,0.9)" stroke="#16A6B5" strokeWidth="1.8" />
          <circle cx="238" cy="68" r="5" fill="#031A20" stroke="#35C7D0" strokeWidth="1.8" />
          <line x1="243" y1="68" x2="266" y2="68" stroke="#F2B85B" strokeWidth="2" />
          <text x="275" y="73" textAnchor="middle" fill="#F2B85B" fontSize="15" fontWeight="700">؟</text>
          <text x="210" y="114" textAnchor="middle" fill="#A8BEC1" fontSize="11">NOT</text>
        </svg>
      )}

      {diagramId === 'gear_rotation' && (
        <svg viewBox="0 0 280 150" className="w-full max-w-[260px] h-auto" aria-label="ثلاثة تروس متعاشقة">
          {/* Gear C (Left) */}
          <circle cx="62" cy="75" r="34" fill="rgba(10,41,48,0.8)" stroke="#39C99A" strokeWidth="2.5" strokeDasharray="8 5" />
          <text x="62" y="80" textAnchor="middle" fill="#F3F7F7" fontSize="15" fontWeight="700">C</text>
          {/* Gear B (Center) */}
          <circle cx="140" cy="75" r="34" fill="rgba(10,41,48,0.8)" stroke="#A8BEC1" strokeWidth="2.5" strokeDasharray="8 5" />
          <text x="140" y="80" textAnchor="middle" fill="#F3F7F7" fontSize="15" fontWeight="700">B</text>
          {/* Gear A (Right) */}
          <circle cx="218" cy="75" r="34" fill="rgba(22,166,181,0.18)" stroke="#35C7D0" strokeWidth="2.5" strokeDasharray="8 5" />
          <text x="218" y="80" textAnchor="middle" fill="#35C7D0" fontSize="15" fontWeight="700">A</text>
          {/* Clockwise arc on A */}
          <path d="M 204 34 A 22 22 0 0 1 236 36" fill="none" stroke="#35C7D0" strokeWidth="2" />
          <polygon points="236,36 228,33 233,42" fill="#35C7D0" />
        </svg>
      )}

      {diagramId === 'arabesque_symmetry' && (
        <svg viewBox="0 0 220 200" className="w-full max-w-[200px] h-auto" aria-label="نجمة ثمانية منتظمة">
          <g transform="translate(110,100)">
            <rect x="-54" y="-54" width="108" height="108" fill="rgba(22,166,181,0.12)" stroke="#35C7D0" strokeWidth="2" />
            <rect x="-54" y="-54" width="108" height="108" transform="rotate(45)" fill="rgba(22,166,181,0.12)" stroke="#35C7D0" strokeWidth="2" />
            <circle cx="0" cy="0" r="14" fill="rgba(3,26,32,0.9)" stroke="#F3F7F7" strokeWidth="1.5" />
          </g>
        </svg>
      )}

      {diagramId === 'balance_scale' && (
        <svg viewBox="0 0 280 155" className="w-full max-w-[260px] h-auto" aria-label="ميزانان متعادلان">
          {/* Scale 1 */}
          <line x1="25" y1="68" x2="125" y2="68" stroke="#A8BEC1" strokeWidth="2" />
          <polygon points="75,68 65,94 85,94" fill="rgba(255,255,255,0.2)" />
          <circle cx="44" cy="52" r="11" fill="#35C7D0" />
          <rect x="62" y="42" width="20" height="20" rx="3" fill="#F2B85B" />
          <text x="108" y="57" textAnchor="middle" fill="#F3F7F7" fontSize="15" fontWeight="700">14</text>
          <text x="75" y="122" textAnchor="middle" fill="#A8BEC1" fontSize="12">دائرة + مربع = 14</text>

          {/* Scale 2 */}
          <line x1="155" y1="68" x2="255" y2="68" stroke="#A8BEC1" strokeWidth="2" />
          <polygon points="205,68 195,94 215,94" fill="rgba(255,255,255,0.2)" />
          <circle cx="176" cy="52" r="11" fill="#35C7D0" />
          <rect x="210" y="42" width="19" height="19" rx="3" fill="#F2B85B" />
          <text x="242" y="57" textAnchor="middle" fill="#F3F7F7" fontSize="13" fontWeight="700">+4</text>
          <text x="205" y="122" textAnchor="middle" fill="#A8BEC1" fontSize="12">دائرة = مربع + 4</text>
        </svg>
      )}
    </div>
  );
};
