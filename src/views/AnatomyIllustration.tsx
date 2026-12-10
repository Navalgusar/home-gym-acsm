import React from 'react';
import { SPRITE_MAP } from '@/models/exercises';
import { Exercise, SheetKey } from '@/models/types';

interface AnatomyIllustrationProps {
  exercise: Exercise;
  sheetUrls: Record<SheetKey, string | null>;
}

const SVG_POSES: Record<string, React.ReactNode> = {
  'jumping-jacks': (<><circle cx="90" cy="24" r="9" className="figure-torso"/><path d="M80 36 L100 36 L97 68 L83 68 Z" className="muscle-highlight"/><path d="M80 38 L52 16 M100 38 L128 16" strokeWidth="5" className="figure-limb"/><path d="M85 68 L68 106 M95 68 L112 106" strokeWidth="5.5" className="figure-limb"/></>),
  'cat-cow': (<><line x1="25" y1="98" x2="155" y2="98" stroke="var(--border-color)" strokeWidth="2"/><circle cx="132" cy="54" r="8" className="figure-torso"/><path d="M62 64 Q95 36 124 56" stroke="var(--accent)" strokeWidth="7" fill="none" strokeLinecap="round"/><path d="M122 58 L124 96 M64 64 L62 96 L42 96" strokeWidth="5" className="figure-limb"/></>),
  'wall-slides': (<><circle cx="90" cy="26" r="8.5" className="figure-torso"/><path d="M78 38 L102 38 L98 72 L82 72 Z" className="figure-torso"/><circle cx="77" cy="40" r="5" className="muscle-highlight"/><circle cx="103" cy="40" r="5" className="muscle-highlight"/><path d="M77 40 L60 36 L60 16 M103 40 L120 36 L120 16" strokeWidth="4.5" className="figure-limb"/><path d="M85 72 L83 108 M95 72 L97 108" strokeWidth="5" className="figure-limb"/></>),
  'worlds-greatest': (<><line x1="20" y1="102" x2="160" y2="102" stroke="var(--border-color)" strokeWidth="2"/><circle cx="116" cy="46" r="8" className="figure-torso"/><path d="M84 68 L112 52" stroke="var(--accent)" strokeWidth="7" strokeLinecap="round"/><path d="M112 52 L114 20" stroke="var(--accent)" strokeWidth="4.5" strokeLinecap="round"/><path d="M112 56 L108 100" strokeWidth="4.5" className="figure-limb"/><path d="M84 68 L118 68 L122 100 M84 68 L42 94 L34 100" strokeWidth="5.5" className="figure-limb"/></>),
  'squat-calf': (<><line x1="35" y1="106" x2="145" y2="106" stroke="var(--border-color)" strokeWidth="2"/><circle cx="96" cy="34" r="8" className="figure-torso"/><path d="M92 44 L76 72" strokeWidth="6.5" className="figure-limb"/><path d="M76 72 L104 74" stroke="var(--accent)" strokeWidth="6.5" strokeLinecap="round"/><path d="M104 74 L94 104" stroke="var(--accent)" strokeWidth="5.5" strokeLinecap="round"/><path d="M92 46 L122 46" strokeWidth="4.5" className="figure-limb"/></>),
  'decline-pushup': (<><line x1="15" y1="104" x2="165" y2="104" stroke="var(--border-color)" strokeWidth="2"/><path d="M22 66 L48 66 L48 104 M24 66 L24 104" stroke="var(--text-secondary)" strokeWidth="3" fill="none"/><circle cx="144" cy="74" r="8" className="figure-torso"/><path d="M96 62 L134 72" strokeWidth="7" className="figure-limb"/><ellipse cx="122" cy="72" rx="10" ry="5" transform="rotate(15 122 72)" className="muscle-highlight"/><path d="M46 62 L96 62 M130 74 L126 102" strokeWidth="5" className="figure-limb"/></>),
  'pullup': (<><line x1="40" y1="16" x2="140" y2="16" stroke="var(--text-primary)" strokeWidth="4" strokeLinecap="round"/><circle cx="90" cy="30" r="8.5" className="figure-torso"/><path d="M75 42 L105 42 L97 74 L83 74 Z" className="muscle-highlight"/><path d="M75 42 L62 28 L66 16 M105 42 L118 28 L114 16" strokeWidth="4.5" className="figure-limb"/><path d="M85 74 L84 108 M95 74 L96 108" strokeWidth="5" className="figure-limb"/></>),
  'bulgarian-split': (<><line x1="20" y1="106" x2="160" y2="106" stroke="var(--border-color)" strokeWidth="2"/><path d="M24 72 L48 72 L48 106 M26 72 L26 106" stroke="var(--text-secondary)" strokeWidth="3" fill="none"/><circle cx="96" cy="28" r="8" className="figure-torso"/><path d="M94 38 L90 66" strokeWidth="6.5" className="figure-limb"/><path d="M90 66 L124 68 L124 104" stroke="var(--accent)" strokeWidth="6" fill="none" strokeLinecap="round" strokeLinejoin="round"/><path d="M90 66 L72 90 L44 70 M92 42 L92 74" strokeWidth="4.5" className="figure-limb"/><rect x="84" y="72" width="16" height="6" rx="2" className="equipment-prop"/></>),
  'single-leg-rdl': (<><line x1="25" y1="106" x2="155" y2="106" stroke="var(--border-color)" strokeWidth="2"/><circle cx="136" cy="54" r="8" className="figure-torso"/><path d="M36 54 L84 56 L126 55" strokeWidth="6" className="figure-limb"/><path d="M84 56 L86 104" stroke="var(--accent)" strokeWidth="6.5" strokeLinecap="round"/><path d="M118 56 L116 88" strokeWidth="4.5" className="figure-limb"/><rect x="108" y="87" width="16" height="6" rx="2" className="equipment-prop"/></>),
  'lateral-raise': (<><circle cx="90" cy="24" r="8.5" className="figure-torso"/><path d="M78 36 L102 36 L98 72 L82 72 Z" className="figure-torso"/><circle cx="75" cy="39" r="6" className="muscle-highlight"/><circle cx="105" cy="39" r="6" className="muscle-highlight"/><path d="M75 39 L34 42 M105 39 L146 42" strokeWidth="4.5" className="figure-limb"/><rect x="24" y="38" width="12" height="7" rx="2" className="equipment-prop"/><rect x="144" y="38" width="12" height="7" rx="2" className="equipment-prop"/><path d="M85 72 L83 108 M95 72 L97 108" strokeWidth="5" className="figure-limb"/></>),
  'hammer-curl': (<><circle cx="84" cy="24" r="8.5" className="figure-torso"/><path d="M78 36 L92 36 L90 72 L78 72 Z" className="figure-torso"/><ellipse cx="86" cy="52" rx="4.5" ry="9" className="muscle-highlight"/><path d="M85 40 L85 60 L108 50" strokeWidth="5" className="figure-limb"/><rect x="104" y="42" width="7" height="14" rx="2" className="equipment-prop"/><path d="M84 72 L84 108" strokeWidth="5.5" className="figure-limb"/></>),
  'wrist-reverse-curl': (<><circle cx="80" cy="24" r="8.5" className="figure-torso"/><path d="M74 36 L88 36 L86 72 L74 72 Z" className="figure-torso"/><path d="M82 40 L82 62" strokeWidth="5" className="figure-limb"/><path d="M82 62 L110 56" stroke="var(--accent)" strokeWidth="5.5" strokeLinecap="round"/><rect x="108" y="50" width="12" height="7" rx="2" className="equipment-prop"/><path d="M80 72 L80 108" strokeWidth="5.5" className="figure-limb"/></>),
  'standing-calf': (<><rect x="68" y="102" width="44" height="10" rx="2" fill="var(--border-color)"/><circle cx="90" cy="20" r="8" className="figure-torso"/><path d="M84 32 L96 32 L94 64 L84 64 Z" className="figure-torso"/><path d="M89 64 L89 102" strokeWidth="5" className="figure-limb"/><ellipse cx="87" cy="87" rx="4.5" ry="9" className="muscle-highlight"/><path d="M90 36 L90 64" strokeWidth="4" className="figure-limb"/><rect x="82" y="62" width="16" height="6" rx="2" className="equipment-prop"/></>),
  'hanging-knee-raise': (<><line x1="45" y1="14" x2="135" y2="14" stroke="var(--text-primary)" strokeWidth="4" strokeLinecap="round"/><circle cx="84" cy="30" r="8" className="figure-torso"/><path d="M84 14 L84 40" strokeWidth="4.5" className="figure-limb"/><path d="M80 40 L90 40 L92 68 L80 68 Z" className="muscle-highlight"/><path d="M88 66 L116 62 L114 88" strokeWidth="5.5" className="figure-limb"/></>),
  'pike-pushup': (<><line x1="20" y1="104" x2="160" y2="104" stroke="var(--border-color)" strokeWidth="2"/><path d="M42 102 L82 32 L120 74" strokeWidth="6" className="figure-limb"/><circle cx="118" cy="74" r="6.5" className="muscle-highlight"/><circle cx="128" cy="84" r="7.5" className="figure-torso"/><path d="M118 74 L118 102" strokeWidth="4.5" className="figure-limb"/></>),
  'diamond-pushup': (<><line x1="20" y1="102" x2="160" y2="102" stroke="var(--border-color)" strokeWidth="2"/><circle cx="142" cy="64" r="8" className="figure-torso"/><path d="M36 96 L132 68" strokeWidth="6.5" className="figure-limb"/><path d="M126 70 L122 100" stroke="var(--accent)" strokeWidth="5.5" strokeLinecap="round"/><ellipse cx="120" cy="74" rx="8" ry="4" className="muscle-highlight"/></>),
  'chinup': (<><line x1="40" y1="16" x2="140" y2="16" stroke="var(--text-primary)" strokeWidth="4" strokeLinecap="round"/><circle cx="90" cy="28" r="8.5" className="figure-torso"/><path d="M77 40 L103 40 L97 74 L83 74 Z" className="muscle-highlight"/><path d="M77 40 L72 26 L75 16 M103 40 L108 26 L105 16" stroke="var(--accent)" strokeWidth="4.5" fill="none" strokeLinecap="round"/><path d="M85 74 L84 108 M95 74 L96 108" strokeWidth="5" className="figure-limb"/></>),
  'single-arm-row': (<><line x1="20" y1="104" x2="160" y2="104" stroke="var(--border-color)" strokeWidth="2"/><path d="M118 68 L152 68 L152 104 M120 68 L120 104" stroke="var(--text-secondary)" strokeWidth="3" fill="none"/><circle cx="132" cy="40" r="8" className="figure-torso"/><path d="M72 58 L122 46" stroke="var(--accent)" strokeWidth="7.5" strokeLinecap="round"/><path d="M122 48 L132 68 M108 50 L92 38 L92 64" strokeWidth="4.5" className="figure-limb"/><rect x="84" y="63" width="16" height="6" rx="2" className="equipment-prop"/><path d="M72 58 L62 102 M78 58 L84 102" strokeWidth="5" className="figure-limb"/></>),
  'goblet-lunge': (<><line x1="20" y1="104" x2="160" y2="104" stroke="var(--border-color)" strokeWidth="2"/><circle cx="88" cy="28" r="8" className="figure-torso"/><path d="M86 38 L86 68" strokeWidth="6.5" className="figure-limb"/><rect x="94" y="42" width="8" height="14" rx="2" className="equipment-prop"/><path d="M86 44 L96 48" strokeWidth="4" className="figure-limb"/><path d="M86 68 L120 68 L122 102 M86 68 L58 92 L42 92" stroke="var(--accent)" strokeWidth="6" fill="none" strokeLinecap="round" strokeLinejoin="round"/></>),
  'sliding-curl-bridge': (<><line x1="15" y1="100" x2="165" y2="100" stroke="var(--border-color)" strokeWidth="2"/><rect x="122" y="96" width="26" height="4" rx="1" fill="var(--accent)"/><circle cx="32" cy="90" r="7.5" className="figure-torso"/><path d="M42 92 L84 68 L112 68 L134 96" stroke="var(--accent)" strokeWidth="6" fill="none" strokeLinecap="round" strokeLinejoin="round"/></>),
  'rear-delt-tricep': (<><circle cx="90" cy="36" r="8" className="figure-torso"/><path d="M78 48 L102 48 L98 80 L82 80 Z" className="figure-torso"/><path d="M78 48 L74 22 L88 18 M102 48 L106 22 L92 18" stroke="var(--accent)" strokeWidth="5" fill="none" strokeLinecap="round"/><rect x="82" y="13" width="16" height="6" rx="2" className="equipment-prop"/><path d="M85 80 L83 110 M95 80 L97 110" strokeWidth="5" className="figure-limb"/></>),
  'regular-bicep-curl': (<><circle cx="84" cy="24" r="8.5" className="figure-torso"/><path d="M78 36 L92 36 L90 72 L78 72 Z" className="figure-torso"/><ellipse cx="87" cy="51" rx="5.5" ry="9" className="muscle-highlight"/><path d="M85 40 L85 60 L108 46" strokeWidth="5" className="figure-limb"/><rect x="103" y="42" width="14" height="6" rx="2" className="equipment-prop"/><path d="M84 72 L84 108" strokeWidth="5.5" className="figure-limb"/></>),
  'seated-calf': (<><path d="M44 68 L84 68 L84 106 M46 34 L46 106" stroke="var(--text-secondary)" strokeWidth="3" fill="none"/><rect x="102" y="100" width="28" height="8" rx="2" fill="var(--border-color)"/><circle cx="64" cy="28" r="8" className="figure-torso"/><path d="M62 38 L62 66 L112 66" strokeWidth="6" className="figure-limb"/><path d="M112 66 L112 100" stroke="var(--accent)" strokeWidth="6" strokeLinecap="round"/><rect x="102" y="54" width="18" height="8" rx="2" className="equipment-prop"/></>),
  'plank-crunch-twist': (<><line x1="15" y1="98" x2="165" y2="98" stroke="var(--border-color)" strokeWidth="2"/><circle cx="142" cy="70" r="8" className="figure-torso"/><path d="M78 74 L132 72" stroke="var(--accent)" strokeWidth="7.5" strokeLinecap="round"/><path d="M32 94 L78 74 M132 74 L132 96 L146 96" strokeWidth="5" className="figure-limb"/></>),
};

export const AnatomyIllustration: React.FC<AnatomyIllustrationProps> = ({
  exercise,
  sheetUrls,
}) => {
  const sp = SPRITE_MAP[exercise.id];
  const sheetSrc = sp ? sheetUrls[sp.sheet] : null;
  const hasSprite = Boolean(sp && sheetSrc);

  const posX = sp?.col === 0 ? '0%' : sp?.col === 1 ? '50%' : '100%';
  const posY = sp?.row === 0 ? '0%' : '100%';

  return (
    <div className={`svg-stage ${hasSprite ? 'has-sprite' : ''}`}>
      {hasSprite ? (
        <div
          className="sprite-panel"
          style={{
            backgroundImage: `url('${sheetSrc}')`,
            backgroundPosition: `${posX} ${posY}`,
          }}
          role="img"
          aria-label={`${exercise.title} illustration`}
        />
      ) : (
        <svg viewBox="0 0 180 120" className="anatomy-svg">
          {SVG_POSES[exercise.pose] || SVG_POSES['jumping-jacks']}
        </svg>
      )}
      <span className="svg-tag-tl">Swipe Left / Right</span>
      <span className="svg-tag-br">{hasSprite ? 'Illustration' : 'Active Muscle'}</span>
    </div>
  );
};