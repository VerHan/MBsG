// ============================================================
// MBsG — Shared App Tile Icon Component
// Used by both the Play Store–style MBsG catalog grid and the
// full-screen AppProfilePage so artwork stays consistent.
// ============================================================

import { useState } from 'react';
import { BookOpen } from 'lucide-react';
import type { GameArtworkKey, PlatformGameEntry } from '../data/platformCatalog';

import riftboundIcon from '../assets/images/game_icon_riftbound_1795870108559.jpg';
import mathQuestIcon from '../assets/images/game_icon_math_quest_1795870108544.jpg';
import bioLabIcon from '../assets/images/game_icon_bio_lab_1795870110296.jpg';
import chronoLexiconIcon from '../assets/images/game_icon_chrono_lexicon_1795870110753.jpg';
import nusantaraIcon from '../assets/images/game_icon_nusantara_1795870110592.jpg';

const ARTWORK_MAP: Partial<Record<GameArtworkKey, string>> = {
  riftbound: riftboundIcon,
  math_quest: mathQuestIcon,
  bio_lab: bioLabIcon,
  chrono_lexicon: chronoLexiconIcon,
  nusantara_voyage: nusantaraIcon,
};

export function AppTileIcon({
  game,
  sizeClass = 'aspect-square w-full',
}: {
  game: PlatformGameEntry;
  sizeClass?: string;
}) {
  const [imgFailed, setImgFailed] = useState(false);
  const src = ARTWORK_MAP[game.artworkKey];

  if (src && !imgFailed) {
    return (
      <div
        className={`${sizeClass} overflow-hidden rounded-2xl border border-slate-200/90 bg-slate-100 shadow-sm`}
      >
        <img
          src={src}
          alt={`Ikon aplikasi ${game.title}`}
          referrerPolicy="no-referrer"
          onError={() => setImgFailed(true)}
          className="h-full w-full object-cover transition-transform duration-200 group-hover:scale-[1.03]"
        />
      </div>
    );
  }

  // Bespoke clean scientific SVG icon for Atom Lab
  if (game.artworkKey === 'atom_lab') {
    return (
      <div
        className={`${sizeClass} flex items-center justify-center overflow-hidden rounded-2xl border border-violet-200 bg-gradient-to-br from-violet-50 via-sky-50 to-white shadow-sm`}
        aria-label={`Ikon aplikasi ${game.title}`}
      >
        <svg viewBox="0 0 96 96" className="h-full w-full p-3" fill="none">
          <circle cx="48" cy="48" r="36" stroke="#CBD5E1" strokeWidth="1.2" strokeDasharray="3 3" />
          <ellipse
            cx="48"
            cy="48"
            rx="32"
            ry="13"
            transform="rotate(30 48 48)"
            stroke="#7C3AED"
            strokeWidth="2.2"
          />
          <ellipse
            cx="48"
            cy="48"
            rx="32"
            ry="13"
            transform="rotate(-30 48 48)"
            stroke="#0284C7"
            strokeWidth="2.2"
          />
          <ellipse
            cx="48"
            cy="48"
            rx="32"
            ry="13"
            transform="rotate(90 48 48)"
            stroke="#D97706"
            strokeWidth="1.8"
            strokeOpacity="0.85"
          />
          <circle cx="48" cy="48" r="9" fill="#7C3AED" />
          <circle cx="46" cy="46" r="3.5" fill="#F5F3FF" />
          <circle cx="75" cy="63" r="3.5" fill="#0284C7" />
          <circle cx="22" cy="33" r="3.5" fill="#D97706" />
          <circle cx="48" cy="16" r="3.5" fill="#8B5CF6" />
        </svg>
      </div>
    );
  }

  // Clean monogram app tile for teacher-uploaded educational apps
  const initials = game.title
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((w) => w[0]?.toUpperCase() ?? '')
    .join('');

  return (
    <div
      className={`${sizeClass} flex flex-col items-center justify-center overflow-hidden rounded-2xl border border-slate-200 bg-gradient-to-br from-sky-50 via-white to-slate-50 shadow-sm`}
      aria-label={`Ikon aplikasi ${game.title}`}
    >
      <BookOpen className="h-7 w-7 opacity-80" style={{ color: game.accentColor }} />
      <span
        className="mt-1.5 font-mono text-base font-extrabold tracking-tight"
        style={{ color: game.accentColor }}
      >
        {initials || 'ED'}
      </span>
    </div>
  );
}
