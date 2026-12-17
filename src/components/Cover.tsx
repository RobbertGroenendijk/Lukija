import type { ReactNode } from 'react';
import type { Topic } from '../lib/topics';
import type { TextMeta } from '../types';

interface Art {
  /** Backdrop colour. */
  wall: string;
  /** Colour of the surface the object stands on. */
  floor: string;
  /** Drawn in a 120 × 120 box; the surface starts at y = 84. */
  object: ReactNode;
}

const INK = '#0b1f5c';

const bubbles = (
  <>
    <path d="M28 30h42a8 8 0 0 1 8 8v20a8 8 0 0 1-8 8H46L34 77V66h-6a8 8 0 0 1-8-8V38a8 8 0 0 1 8-8Z" fill="#fff" />
    <path d="M62 54h30a8 8 0 0 1 8 8v18a8 8 0 0 1-8 8h-4v10L77 88H62a8 8 0 0 1-8-8V62a8 8 0 0 1 8-8Z" fill={INK} />
    <g fill="#fff"><circle cx="68" cy="71" r="3" /><circle cx="77" cy="71" r="3" /><circle cx="86" cy="71" r="3" /></g>
  </>
);

const page = (
  <>
    <rect x="36" y="24" width="50" height="68" rx="5" fill="#fff" />
    <g stroke="#b9c6e6" strokeWidth="4" strokeLinecap="round">
      <path d="M45 50h32M45 60h32M45 70h32M45 80h18" />
    </g>
    <path d="M45 37h20" stroke={INK} strokeWidth="5" strokeLinecap="round" />
  </>
);

/** Illustrations by name. A text chooses one with "cover:" in its file. */
const ART: Record<string, Art> = {
  'aamu-kahvilassa': {
    wall: '#ff8a73',
    floor: '#f76f57',
    object: (
      <>
        <path d="M48 36c-5-6 5-9 0-16M62 36c-5-6 5-9 0-16" stroke="#fff" strokeWidth="3.5" strokeLinecap="round" fill="none" opacity=".75" />
        <ellipse cx="56" cy="91" rx="36" ry="6" fill="#ffd9cf" />
        <path d="M78 52h6a10 10 0 0 1 0 22h-9" stroke="#fff" strokeWidth="6" fill="none" />
        <path d="M30 44h50v22a22 22 0 0 1-22 22h-6a22 22 0 0 1-22-22Z" fill="#fff" />
        <ellipse cx="55" cy="45" rx="25" ry="5" fill="#7a3f2c" />
      </>
    ),
  },
  mokilla: {
    wall: '#8fd3f0',
    floor: '#3f9fd1',
    object: (
      <>
        <circle cx="92" cy="30" r="11" fill="#ffd25e" />
        <path d="m18 84 12-34 12 34Z" fill="#2f8f6b" />
        <path d="M40 54h44v32H40Z" fill="#c8452f" />
        <path d="M34 56 62 32l28 24Z" fill={INK} />
        <path d="M67 64h11v22H67Z" fill="#fff" />
        <path d="M47 64h12v10H47Z" fill="#ffe7a3" />
        <path d="M30 98h26M68 104h30" stroke="#fff" strokeWidth="3" strokeLinecap="round" opacity=".6" />
      </>
    ),
  },
  'suomen-kieli': {
    wall: '#ffd05c',
    floor: '#f9b934',
    object: (
      <>
        <path d="M30 22h60a10 10 0 0 1 10 10v38a10 10 0 0 1-10 10H62L44 96V80H30a10 10 0 0 1-10-10V32a10 10 0 0 1 10-10Z" fill="#fff" />
        <path d="m46 70 14-31 14 31M51 60h18" stroke={INK} strokeWidth="6" strokeLinecap="round" strokeLinejoin="round" fill="none" />
        <circle cx="53" cy="31" r="3.5" fill={INK} /><circle cx="67" cy="31" r="3.5" fill={INK} />
      </>
    ),
  },
  'kadonnut-avain': {
    wall: '#b9a5f5',
    floor: '#9c84ea',
    object: (
      <g transform="rotate(-38 60 60)">
        <circle cx="36" cy="60" r="16" fill="none" stroke="#ffd25e" strokeWidth="9" />
        <path d="M52 60h48M84 60v15M96 60v12" stroke="#ffd25e" strokeWidth="9" strokeLinecap="round" />
      </g>
    ),
  },
  'ensimmainen-talvi': {
    wall: '#5aa9ee',
    floor: '#eaf5ff',
    object: (
      <>
        <circle cx="60" cy="76" r="21" fill="#fff" />
        <circle cx="60" cy="43" r="15" fill="#fff" />
        <path d="M46 55c8 5 20 5 28 0v7c-8 5-20 5-28 0Z" fill="#e8503a" />
        <path d="M66 60h8v16h-8Z" fill="#e8503a" />
        <circle cx="55" cy="41" r="2.2" fill={INK} /><circle cx="66" cy="41" r="2.2" fill={INK} />
        <path d="m60 45 12 3-12 2Z" fill="#ff9a3d" />
        <path d="M48 31h24M52 31V17h16v14Z" stroke={INK} strokeWidth="4" strokeLinejoin="round" fill={INK} />
        <g fill="#fff"><circle cx="22" cy="30" r="3" /><circle cx="98" cy="24" r="3" /><circle cx="94" cy="58" r="2.5" /><circle cx="26" cy="62" r="2.5" /></g>
      </>
    ),
  },
  torilla: {
    wall: '#ffb3c1',
    floor: '#7fd6c2',
    object: (
      <>
        <path d="M60 98C38 86 28 68 32 52c3-11 18-13 28-8 10-5 25-3 28 8 4 16-6 34-28 46Z" fill="#e5344d" />
        <path d="M60 46c-6-8-14-9-22-6 4 8 12 11 22 6Zm0 0c6-8 14-9 22-6-4 8-12 11-22 6Zm0 0c-4-8-3-14 1-20 5 6 5 13-1 20Z" fill="#2f8f6b" />
        <g fill="#ffd9a0"><circle cx="45" cy="59" r="2" /><circle cx="60" cy="61" r="2" /><circle cx="75" cy="59" r="2" /><circle cx="52" cy="72" r="2" /><circle cx="68" cy="72" r="2" /><circle cx="60" cy="84" r="2" /></g>
      </>
    ),
  },
  'uusi-naapuri': {
    wall: '#ffc98a',
    floor: '#f5a95b',
    object: (
      <>
        <rect x="38" y="20" width="44" height="72" rx="3" fill="#fff" />
        <rect x="43" y="25" width="34" height="67" rx="2" fill="#1f6fb8" />
        <rect x="48" y="31" width="24" height="18" rx="2" fill="#bfe4ff" />
        <rect x="48" y="62" width="24" height="22" rx="2" fill="#185a97" />
        <circle cx="71" cy="57" r="2.8" fill="#ffd25e" />
        <ellipse cx="60" cy="96" rx="28" ry="4" fill="#8a4b23" />
        <path d="M92 80h14l-2 14H94Z" fill="#c8452f" />
        <path d="M99 80c-9-5-9-13-6-18 5 4 7 10 6 18Zm0 0c0-8 3-13 9-15 1 7-2 12-9 15Z" fill="#2f8f6b" />
      </>
    ),
  },
  laakarissa: {
    wall: '#7fd8cf',
    floor: '#55c2b7',
    object: (
      <>
        <path d="M46 42v-6a6 6 0 0 1 6-6h16a6 6 0 0 1 6 6v6" stroke={INK} strokeWidth="5" fill="none" />
        <rect x="24" y="42" width="72" height="50" rx="8" fill="#fff" />
        <path d="M60 54v26M47 67h26" stroke="#e8503a" strokeWidth="9" strokeLinecap="round" />
      </>
    ),
  },
  'vanha-valokuva': {
    wall: '#e8c9a0',
    floor: '#d9b382',
    object: (
      <g transform="rotate(-7 60 60)">
        <rect x="30" y="22" width="60" height="72" rx="3" fill="#fffaf0" />
        <rect x="36" y="28" width="48" height="46" fill="#b98f62" />
        <circle cx="51" cy="50" r="6.5" fill="#5b3d24" /><circle cx="69" cy="47" r="7" fill="#5b3d24" />
        <path d="M39 74c0-20 24-20 24 0ZM56 74c0-24 27-24 27 0Z" fill="#5b3d24" />
      </g>
    ),
  },
  tyohaastattelu: {
    wall: '#6f9cf5',
    floor: '#4a7be0',
    object: (
      <>
        <path d="M47 42v-7a5 5 0 0 1 5-5h16a5 5 0 0 1 5 5v7" stroke="#5b3320" strokeWidth="6" fill="none" />
        <rect x="22" y="41" width="76" height="52" rx="7" fill="#b5683c" />
        <path d="M22 48a7 7 0 0 1 7-7h62a7 7 0 0 1 7 7v10c-24 12-52 12-76 0Z" fill="#cf7f4e" />
        <rect x="53" y="60" width="14" height="12" rx="3" fill="#ffd25e" />
      </>
    ),
  },
  muuttolinnut: {
    wall: '#ff9f7a',
    floor: '#f2785c',
    object: (
      <>
        <circle cx="60" cy="70" r="25" fill="#ffd98a" />
        <g fill="none" stroke={INK} strokeWidth="5" strokeLinecap="round" strokeLinejoin="round">
          <path d="M48 42c6-5 10-3 12 3 2-6 6-8 12-3" />
          <path d="M24 56c5-4 8-3 10 2 2-5 5-6 10-2" strokeWidth="4" />
          <path d="M76 56c5-4 8-3 10 2 2-5 5-6 10-2" strokeWidth="4" />
          <path d="M8 72c4-3 6-2 8 2 2-4 4-5 8-2M96 72c4-3 6-2 8 2 2-4 4-5 8-2" strokeWidth="3.5" />
        </g>
      </>
    ),
  },
  etatyosta: {
    wall: '#ffcf5e',
    floor: '#ff9d4d',
    object: (
      <>
        <rect x="28" y="34" width="64" height="46" rx="5" fill={INK} />
        <rect x="33" y="39" width="54" height="36" rx="2" fill="#bfe4ff" />
        <circle cx="60" cy="53" r="6.5" fill="#1f6fb8" /><path d="M48 75c0-18 24-18 24 0Z" fill="#1f6fb8" />
        <path d="M18 82h84l-5 9a4 4 0 0 1-3 2H26a4 4 0 0 1-3-2Z" fill="#fff" />
      </>
    ),
  },
  'kielen-rajoilla': {
    wall: '#78c9a4',
    floor: '#54ad86',
    object: (
      <>
        <path d="M60 18v78" stroke="#7a4a2b" strokeWidth="7" strokeLinecap="round" />
        <path d="M38 28h50l11 10-11 10H38Z" fill="#fff" />
        <path d="M82 55H32L21 65l11 10h50Z" fill="#ffd25e" />
        <path d="M47 38h32M40 65h32" stroke={INK} strokeWidth="4" strokeLinecap="round" />
      </>
    ),
  },
  kirjallisuusillassa: {
    wall: '#4d5fc4',
    floor: '#3a4aa6',
    object: (
      <>
        <path d="M14 40c16-7 34-6 46 3 12-9 30-10 46-3v50c-16-6-34-5-46 4-12-9-30-10-46-4Z" fill="#ff8a73" />
        <path d="M19 35c15-6 30-4 41 5v48c-11-9-26-10-41-5ZM101 35c-15-6-30-4-41 5v48c11-9 26-10 41-5Z" fill="#fff" />
        <path d="M27 48c9-2 17-1 25 3M27 59c9-2 17-1 25 3M27 70c9-2 17-1 25 3M93 48c-9-2-17-1-25 3M93 59c-9-2-17-1-25 3M93 70c-9-2-17-1-25 3" stroke="#b9c6e6" strokeWidth="3" strokeLinecap="round" fill="none" />
      </>
    ),
  },
  'minun-perheeni': {
    wall: '#ffc2a1',
    floor: '#f79f78',
    object: (
      <>
        <circle cx="38" cy="44" r="10" fill="#7a3f2c" /><path d="M22 92c0-46 32-46 32 0Z" fill="#1f6fb8" />
        <circle cx="82" cy="42" r="10" fill="#5b3d24" /><path d="M65 92c0-50 34-50 34 0Z" fill="#2f8f6b" />
        <circle cx="60" cy="64" r="8" fill="#e0a458" /><path d="M48 94c0-30 24-30 24 0Z" fill="#fff" />
      </>
    ),
  },
  'kaupassa': {
    wall: '#a8dfb5',
    floor: '#7cc78e',
    object: (
      <>
        <path d="M38 52c0-34 44-34 44 0" stroke="#7a4a2b" strokeWidth="5" fill="none" />
        <circle cx="46" cy="50" r="10" fill="#e5344d" /><circle cx="64" cy="47" r="11" fill="#ff9a3d" /><circle cx="80" cy="51" r="8" fill="#e5344d" />
        <path d="M26 54h68l-8 38H34Z" fill="#cf7f4e" />
        <path d="M30 66h60M32 78h56M48 56l3 35M72 56l-3 35" stroke="#a85c31" strokeWidth="3" />
      </>
    ),
  },
  'puhelimessa': {
    wall: '#c9b8ff',
    floor: '#aa93f2',
    object: (
      <>
        <rect x="40" y="18" width="40" height="76" rx="8" fill={INK} />
        <rect x="44" y="26" width="32" height="58" rx="2" fill="#fff" />
        <path d="M49 34h16a4 4 0 0 1 4 4v7a4 4 0 0 1-4 4H54l-5 4Z" fill="#8db4ff" />
        <path d="M71 57H58a4 4 0 0 0-4 4v7a4 4 0 0 0 4 4h8l5 4Z" fill="#ff8a73" />
      </>
    ),
  },
  'bussissa': {
    wall: '#9fdcf5',
    floor: '#7a8799',
    object: (
      <>
        <rect x="16" y="36" width="88" height="50" rx="8" fill="#ffc233" />
        <path d="M23 44h16v17H23ZM43 44h16v17H43ZM63 44h16v17H63Z" fill="#e8f7ff" />
        <path d="M84 44h13v36H84Z" fill={INK} />
        <path d="M16 70h66" stroke="#fff" strokeWidth="4" />
        <circle cx="36" cy="87" r="9" fill={INK} /><circle cx="80" cy="87" r="9" fill={INK} />
        <circle cx="36" cy="87" r="3.5" fill="#fff" /><circle cx="80" cy="87" r="3.5" fill="#fff" />
      </>
    ),
  },
  'uusi-harrastus': {
    wall: '#ffd98a',
    floor: '#f7bd4e',
    object: (
      <>
        <g transform="rotate(32 60 60)">
          <path d="M56 8h8v48h-8Z" fill="#7a3f2c" /><path d="M53 2h14v12H53Z" fill="#5b3320" />
          <path d="M60 44c14 0 17 8 14 17 10 8 10 36-14 36s-24-28-14-36c-3-9 0-17 14-17Z" fill="#d9652f" />
          <circle cx="60" cy="66" r="7" fill="#5b3320" /><path d="M52 84h16" stroke="#5b3320" strokeWidth="4" />
          <path d="M58 10v74M62 10v74" stroke="#fff" strokeWidth="1" />
        </g>
      </>
    ),
  },
  'syntymapaivajuhlat': {
    wall: '#ffa9c6',
    floor: '#f584aa',
    object: (
      <>
        <path d="M44 40v-14M60 40v-14M76 40v-14" stroke="#1f6fb8" strokeWidth="4" strokeLinecap="round" />
        <g fill="#ffd25e"><circle cx="44" cy="20" r="4" /><circle cx="60" cy="20" r="4" /><circle cx="76" cy="20" r="4" /></g>
        <rect x="30" y="40" width="60" height="48" rx="7" fill="#7a3f2c" />
        <path d="M30 47a7 7 0 0 1 7-7h46a7 7 0 0 1 7 7v9c-5 8-10 8-15 0-5 8-10 8-15 0-5 8-10 8-15 0-5 8-10 8-15 0Z" fill="#fff" />
        <ellipse cx="60" cy="91" rx="42" ry="5" fill="#fff" />
      </>
    ),
  },
  'ravintolassa': {
    wall: '#8fd0c4',
    floor: '#68b5a7',
    object: (
      <>
        <path d="M48 34c-5-6 5-9 0-16M68 34c-5-6 5-9 0-16" stroke="#fff" strokeWidth="3.500" strokeLinecap="round" fill="none" opacity=".8" />
        <ellipse cx="60" cy="90" rx="26" ry="5" fill="#fff" />
        <path d="M22 52h76c0 24-17 38-38 38S22 76 22 52Z" fill="#fff" />
        <ellipse cx="60" cy="52" rx="38" ry="9" fill="#ffe2b8" />
        <g fill="#ff8a66"><circle cx="46" cy="51" r="4" /><circle cx="62" cy="54" r="4.500" /><circle cx="76" cy="50" r="3.500" /></g>
        <path d="m53 48 5-2M69 49l4 3" stroke="#2f8f6b" strokeWidth="2.500" strokeLinecap="round" />
      </>
    ),
  },
  'myohastynyt-juna': {
    wall: '#b4d6f2',
    floor: '#eef5fb',
    object: (
      <>
        <rect x="34" y="22" width="52" height="62" rx="12" fill="#2f8f6b" />
        <path d="M42 32h36v22H42Z" fill="#e8f7ff" />
        <path d="M34 62h52v8H34Z" fill="#fff" />
        <circle cx="45" cy="77" r="4" fill="#ffd25e" /><circle cx="75" cy="77" r="4" fill="#ffd25e" />
        <path d="m44 86-12 18M76 86l12 18M38 96h44" stroke={INK} strokeWidth="4" strokeLinecap="round" />
        <g fill="#fff"><circle cx="18" cy="28" r="3" /><circle cx="102" cy="36" r="3" /><circle cx="22" cy="60" r="2.500" /><circle cx="98" cy="66" r="2.500" /></g>
      </>
    ),
  },
  'asuntonaytto': {
    wall: '#f7b79b',
    floor: '#c98a63',
    object: (
      <>
        <rect x="38" y="16" width="44" height="34" fill="#fff" /><path d="M42 20h16v26H42ZM62 20h16v26H62Z" fill="#bfe4ff" />
        <rect x="26" y="56" width="68" height="28" rx="9" fill="#1f6fb8" />
        <rect x="18" y="66" width="16" height="24" rx="7" fill="#185a97" /><rect x="86" y="66" width="16" height="24" rx="7" fill="#185a97" />
        <rect x="32" y="74" width="56" height="14" rx="4" fill="#3d8fd8" />
        <rect x="46" y="62" width="14" height="13" rx="3" fill="#ffd25e" />
      </>
    ),
  },
  'kadonnut-matkalaukku': {
    wall: '#ffd479',
    floor: '#8793a8',
    object: (
      <>
        <path d="M49 32V18h22v14" stroke="#7a8799" strokeWidth="5" fill="none" />
        <rect x="32" y="30" width="56" height="58" rx="8" fill={INK} />
        <path d="M44 38v42M60 38v42M76 38v42" stroke="#35508f" strokeWidth="4" strokeLinecap="round" />
        <path d="M71 20c9-5 14 1 9 5 6 3 1 10-7 5Z" fill="#e5344d" />
        <circle cx="43" cy="92" r="5" fill="#333" /><circle cx="77" cy="92" r="5" fill="#333" />
      </>
    ),
  },
  'kaupunkipuutarha': {
    wall: '#a9d8f5',
    floor: '#8a5a3c',
    object: (
      <>
        <path d="M10 40h24v44H10ZM86 30h24v54H86Z" fill="#7e9cc4" />
        <path d="M16 48h5v6h-5ZM24 48h5v6h-5ZM16 62h5v6h-5ZM24 62h5v6h-5ZM92 40h5v6h-5ZM100 40h5v6h-5ZM92 54h5v6h-5ZM100 54h5v6h-5Z" fill="#fff" />
        <path d="M60 46v44" stroke="#2f8f6b" strokeWidth="5" /><path d="M60 74c-14 0-17-8-17-13 11 0 16 5 17 13Zm0 6c12 0 16-6 17-12-11 0-16 5-17 12Z" fill="#2f8f6b" />
        <g fill="#ffc233"><circle cx="60" cy="20" r="7" /><circle cx="60" cy="50" r="7" /><circle cx="45" cy="35" r="7" /><circle cx="75" cy="35" r="7" /><circle cx="49" cy="24" r="7" /><circle cx="71" cy="24" r="7" /><circle cx="49" cy="46" r="7" /><circle cx="71" cy="46" r="7" /></g>
        <circle cx="60" cy="35" r="10" fill="#7a3f2c" />
      </>
    ),
  },
  'puhelimeton-viikonloppu': {
    wall: '#9ec5b0',
    floor: '#b5764a',
    object: (
      <>
        <rect x="22" y="40" width="76" height="52" rx="4" fill="#cf8f5f" />
        <rect x="29" y="47" width="62" height="38" rx="3" fill="#8a5331" />
        <g transform="rotate(90 60 66)"><rect x="48" y="43" width="24" height="46" rx="5" fill={INK} /><rect x="51" y="48" width="18" height="34" rx="1.500" fill="#56688f" /></g>
        <path d="M76 22h10l-10 11h10M92 12h7l-7 8h7" stroke="#fff" strokeWidth="3.500" strokeLinecap="round" strokeLinejoin="round" fill="none" />
      </>
    ),
  },
  'keittioremontti': {
    wall: '#f9c46b',
    floor: '#e8a13d',
    object: (
      <>
        <rect x="30" y="20" width="56" height="22" rx="6" fill="#e5344d" />
        <path d="M86 31h10v20H60v10" stroke="#5b6b85" strokeWidth="5" fill="none" strokeLinejoin="round" />
        <rect x="54" y="60" width="12" height="34" rx="5" fill={INK} />
        <path d="M30 34h56v4a6 6 0 0 1-6 6H36a6 6 0 0 1-6-6Z" fill="#b8243b" />
      </>
    ),
  },
  'muutto-maalle': {
    wall: '#bfe3f7',
    floor: '#86c06c',
    object: (
      <>
        <path d="M26 54 56 30l30 24v36H26Z" fill="#c8452f" /><path d="M20 56 56 26l36 30" stroke="#fff" strokeWidth="6" strokeLinejoin="round" fill="none" />
        <path d="M44 62h24v28H44ZM44 62l24 28M68 62 44 90" stroke="#fff" strokeWidth="3" fill="none" />
        <path d="M84 92c-6-12 4-16 9-11 1-8 10-8 10-1 4 10-5 15-11 15Z" fill="#fff" />
        <path d="m103 80 5 2-5 2Z" fill="#ff9a3d" /><path d="M96 73c1-4 6-4 6 0Z" fill="#e5344d" /><circle cx="99" cy="79" r="1.300" fill={INK} />
      </>
    ),
  },
  'hiljaisuuden-arvo': {
    wall: '#8fb8d9',
    floor: '#5f8fb8',
    object: (
      <>
        <circle cx="60" cy="42" r="14" fill="#fff3cf" />
        <path d="M-40 84 4 50l26 24 22-18 28 22 24-26 56 32Z" fill="#3f6b8f" />
        <path d="M44 92h32" stroke="#fff3cf" strokeWidth="4" strokeLinecap="round" /><path d="M50 100h20" stroke="#fff3cf" strokeWidth="3" strokeLinecap="round" opacity=".7" />
      </>
    ),
  },
  'kellosepan-perinto': {
    wall: '#d8b48c',
    floor: '#b98a5d',
    object: (
      <>
        <path d="M60 12 90 34v52H30V34Z" fill="#6b3f26" /><path d="M24 36 60 8l36 28" stroke="#4e2c19" strokeWidth="6" strokeLinejoin="round" fill="none" />
        <circle cx="60" cy="48" r="19" fill="#fffaf0" />
        <path d="M60 48V36M60 48l9 5" stroke={INK} strokeWidth="4" strokeLinecap="round" />
        <path d="M60 74v18" stroke="#ffd25e" strokeWidth="3" /><circle cx="60" cy="96" r="7" fill="#ffd25e" />
      </>
    ),
  },
  'junalla-portugaliin': {
    wall: '#ffb187',
    floor: '#e98a5b',
    object: (
      <>
        <circle cx="90" cy="32" r="12" fill="#ffe7a3" />
        <path d="M-20 62h108c16 0 26 12 28 24H-20Z" fill="#fff" /><path d="M-20 76h134l2 10H-20Z" fill="#1f6fb8" />
        <path d="M86 65c9 0 14 4 18 10H86Z" fill={INK} /><path d="M2 66h14v8H2ZM22 66h14v8H22ZM42 66h14v8H42ZM62 66h14v8H62Z" fill={INK} />
        <path d="M-200 92h560" stroke="#8a4b23" strokeWidth="4" />
      </>
    ),
  },
  'palkkaneuvottelu': {
    wall: '#a5d6c0',
    floor: '#7dbb9f',
    object: (
      <>
        <rect x="24" y="72" width="16" height="20" rx="2" fill="#fff" /><rect x="46" y="58" width="16" height="34" rx="2" fill="#fff" /><rect x="68" y="42" width="16" height="50" rx="2" fill="#fff" />
        <path d="m26 56 22-16 12 6 28-26" stroke={INK} strokeWidth="5" strokeLinecap="round" strokeLinejoin="round" fill="none" /><path d="M76 18h14v14" stroke={INK} strokeWidth="5" strokeLinecap="round" strokeLinejoin="round" fill="none" />
        <circle cx="94" cy="82" r="13" fill="#ffc233" /><path d="M99 77a7 7 0 1 0 0 10M85 80h9M85 84h9" stroke="#8a5a10" strokeWidth="2.500" fill="none" strokeLinecap="round" />
      </>
    ),
  },
  'kartanpiirtaja': {
    wall: '#86a8a0',
    floor: '#658a81',
    object: (
      <>
        <path d="m20 32 26-9 28 9 26-9v60l-26 9-28-9-26 9Z" fill="#fff1d0" />
        <path d="M46 23v60M74 32v60" stroke="#dcc390" strokeWidth="3" />
        <path d="M30 74c8-14 16 2 24-12s14-6 18-16" stroke="#e5344d" strokeWidth="3.500" strokeDasharray="1 7" strokeLinecap="round" fill="none" />
        <path d="m82 36 10 10M92 36 82 46" stroke="#e5344d" strokeWidth="4" strokeLinecap="round" />
        <path d="M28 46c4-6 10-6 13 0 0 6-10 9-13 0Z" fill="#8cc4b0" />
      </>
    ),
  },
  'unohtamisen-taito': {
    wall: '#c3b1d9',
    floor: '#a48fc2',
    object: (
      <>
        <path d="M60 92V52" stroke="#4d7a52" strokeWidth="4" /><path d="M60 80c-10 0-14-6-15-12 10 0 14 5 15 12Z" fill="#4d7a52" />
        <circle cx="60" cy="38" r="19" fill="#fff" opacity=".85" /><circle cx="60" cy="38" r="5" fill="#8a7a9f" />
        <g stroke="#fff" strokeWidth="2.500" strokeLinecap="round"><path d="m88 34 8-5M94 46l9-2M86 20l5-7M104 26l6-5" /></g>
        <g fill="#fff"><circle cx="97" cy="28" r="3" /><circle cx="104" cy="43" r="3" /><circle cx="92" cy="12" r="3" /><circle cx="111" cy="20" r="3" /></g>
      </>
    ),
  },
  'tekoaly-ja-luovuus': {
    wall: '#7fa7e8',
    floor: '#5f88d0',
    object: (
      <>
        <path d="M60 28V16" stroke={INK} strokeWidth="4" /><circle cx="60" cy="14" r="5" fill="#ffd25e" />
        <rect x="32" y="28" width="56" height="44" rx="11" fill="#fff" />
        <circle cx="48" cy="48" r="6" fill={INK} /><circle cx="72" cy="48" r="6" fill={INK} /><path d="M50 62h20" stroke={INK} strokeWidth="4" strokeLinecap="round" />
        <path d="M60 78c24 0 34 7 34 15 0 6-9 4-14 4s-4 7-20 7-32-5-32-13 12-13 32-13Z" fill="#cf8f5f" />
        <circle cx="44" cy="90" r="4" fill="#e5344d" /><circle cx="58" cy="86" r="4" fill="#ffd25e" /><circle cx="73" cy="87" r="4" fill="#2f8f6b" />
      </>
    ),
  },
  'kesahuvila': {
    wall: '#f7d9a8',
    floor: '#6fa9c4',
    object: (
      <>
        <path d="M26 46h68v40H26Z" fill="#fff8e6" /><path d="M18 50 60 18l42 32Z" fill="#8a4b4b" />
        <path d="M53 60h15v26H53Z" fill="#8a4b4b" /><path d="M34 58h12v13H34ZM76 58h12v13H76Z" fill="#8fc1d9" />
        <path d="M52 34h16v9H52Z" fill="#8fc1d9" />
        <path d="M56 86h10l8 26H48Z" fill="#b98a5d" /><path d="M54 94h14M52 102h18" stroke="#8a5f38" strokeWidth="2" />
      </>
    ),
  },
};

/** Illustrations for texts that don't choose one, by their first topic. */
const TOPIC_ART: Record<Topic, string[]> = {
  home: ['uusi-naapuri', 'asuntonaytto', 'keittioremontti'],
  family: ['minun-perheeni', 'vanha-valokuva', 'kesahuvila'],
  food: ['kaupassa', 'ravintolassa', 'torilla'],
  freetime: ['uusi-harrastus', 'puhelimessa', 'syntymapaivajuhlat'],
  travel: ['bussissa', 'junalla-portugaliin', 'kadonnut-matkalaukku'],
  nature: ['mokilla', 'hiljaisuuden-arvo', 'kaupunkipuutarha'],
  health: ['laakarissa'],
  work: ['tyohaastattelu', 'etatyosta', 'palkkaneuvottelu'],
  culture: ['suomen-kieli', 'kirjallisuusillassa', 'kielen-rajoilla'],
  ideas: ['kartanpiirtaja', 'unohtamisen-taito', 'tekoaly-ja-luovuus'],
};

/** The same text always gets the same one. */
function topicArt(text: TextMeta): Art | undefined {
  if (!text.topics.length) return undefined;
  const names = TOPIC_ART[text.topics[0]];
  const sum = [...text.id].reduce((n, ch) => n + ch.charCodeAt(0), 0);
  return ART[names[sum % names.length]];
}

/** For the user's own texts. */
const FALLBACK = {
  story: { wall: '#8db4ff', floor: '#6c9af2', object: page },
  conversation: { wall: '#ff9eb1', floor: '#f77f98', object: bubbles },
} satisfies Record<string, Art>;

/**
 * Illustration for a text. Fills its parent, whatever its shape: the object is
 * scaled to fit, while the backdrop continues past the edges of the drawing.
 */
export function Cover({ text }: { text: TextMeta }) {
  const { wall, floor, object } = (text.cover && ART[text.cover]) || topicArt(text) || FALLBACK[text.category];
  return (
    <span className="cover" style={{ background: wall }} aria-hidden="true">
      <svg viewBox="0 0 120 120">
        <rect x="-600" y="84" width="1320" height="600" fill={floor} />
        {object}
      </svg>
    </span>
  );
}
