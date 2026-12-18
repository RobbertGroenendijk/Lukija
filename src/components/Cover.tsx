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
  'minun-paivani': {
    wall: '#ffd98a',
    floor: '#f5b95b',
    object: (
      <>
        <path d="m36 88-8 10M84 88l8 10" stroke={INK} strokeWidth="6" strokeLinecap="round" />
        <path d="M30 38a13 13 0 0 1 20-13M90 38a13 13 0 0 0-20-13" stroke="#e4572e" strokeWidth="9" strokeLinecap="round" fill="none" />
        <circle cx="60" cy="62" r="33" fill="#e4572e" /><circle cx="60" cy="62" r="25" fill="#fff" />
        <path d="M60 62V46M60 62l-11 7" stroke={INK} strokeWidth="4.5" strokeLinecap="round" />
        <circle cx="60" cy="62" r="3" fill={INK} />
      </>
    ),
  },
  'koira-puistossa': {
    wall: '#a9dff2',
    floor: '#7cc47f',
    object: (
      <>
        <path d="M18 84V58" stroke="#7a4a2b" strokeWidth="6" /><circle cx="18" cy="44" r="18" fill="#3f9a63" />
        <path d="M46 62h36v30h-8V78H54v14h-8Z" fill="#23262e" /><path d="M82 66c9-1 11-8 10-14" stroke="#23262e" strokeWidth="5" strokeLinecap="round" fill="none" />
        <path d="M30 42h24v24H40c-8 0-13-4-13-10Z" fill="#23262e" /><path d="M48 40h10v20c-6 1-10-3-10-8Z" fill="#454a57" />
        <circle cx="40" cy="50" r="2.5" fill="#fff" /><circle cx="28" cy="55" r="3" fill="#6b7080" />
        <path d="M46 66h10" stroke="#e8344e" strokeWidth="5" /><circle cx="98" cy="92" r="8" fill="#e8344e" />
      </>
    ),
  },
  'kylassa': {
    wall: '#ffc2cf',
    floor: '#e98aa0',
    object: (
      <>
        <ellipse cx="60" cy="92" rx="44" ry="7" fill="#fff" />
        <path d="M22 86c0-18 14-28 24-28s22 10 22 28Z" fill="#c9823f" /><path d="M34 76c2-8 18-10 22 0-4 6-12 4-12-1" stroke="#8a5220" strokeWidth="4" strokeLinecap="round" fill="none" />
        <g fill="#fff"><circle cx="37" cy="67" r="1.8" /><circle cx="47" cy="63" r="1.8" /><circle cx="57" cy="68" r="1.8" /></g>
        <path d="M70 58h24v18a12 12 0 0 1-12 12 12 12 0 0 1-12-12Z" fill={INK} /><path d="M94 63h4a6 6 0 0 1 0 12h-5" stroke={INK} strokeWidth="4" fill="none" />
        <path d="M78 50c-4-5 4-8 0-14M88 50c-4-5 4-8 0-14" stroke="#fff" strokeWidth="3" strokeLinecap="round" fill="none" />
      </>
    ),
  },
  'kirjastossa': {
    wall: '#b9d8c2',
    floor: '#8a5a3b',
    object: (
      <>
        <path d="M18 20h84v70H18Z" fill="#a8713f" /><path d="M24 26h72v24H24ZM24 58h72v26H24Z" fill="#6f4526" />
        <path d="M28 30h8v20h-8ZM60 32h9v18h-9Z" fill="#e8344e" /><path d="M38 34h7v16h-7ZM78 29h8v21h-8Z" fill="#ffd25e" /><path d="M47 29h10v21H47Z" fill="#8fd3f0" />
        <path d="M30 62h9v22h-9ZM74 66h8v18h-8Z" fill="#5fb98a" /><path d="M41 65h7v19h-7Z" fill="#fff" /><path d="m54 84 7-21 8 3-7 18Z" fill="#f58f5b" /><path d="M84 62h8v22h-8Z" fill="#b69df5" />
      </>
    ),
  },
  'sadepaiva': {
    wall: '#9fb4cf',
    floor: '#c79a6b',
    object: (
      <>
        <path d="M28 16h64v66H28Z" fill="#fff" /><path d="M34 22h24v54H34ZM62 22h24v54H62Z" fill="#6d87ab" />
        <path d="m42 30-3 9M52 42l-3 9M42 56l-3 9M72 28l-3 9M81 42l-3 9M72 56l-3 9" stroke="#dbe7f7" strokeWidth="3" strokeLinecap="round" />
        <path d="M22 82h76v6H22Z" fill="#f2e3cf" />
        <path d="M44 94h12c-3 6 9 6 6 0h12v10c6-3 6 8 0 6v8H44Z" fill="#e8344e" />
      </>
    ),
  },
  'ensimmainen-tyopaiva': {
    wall: '#b7e0d2',
    floor: '#5aa88c',
    object: (
      <>
        <path d="M50 14h20v20H50Z" fill="#3c6fd1" /><path d="m40 14 12 30M80 14 68 44" stroke="#3c6fd1" strokeWidth="6" />
        <rect x="30" y="40" width="60" height="50" rx="7" fill="#fff" /><path d="M54 44h12" stroke="#9fb0cc" strokeWidth="4" strokeLinecap="round" />
        <circle cx="46" cy="63" r="7" fill="#f3b58a" /><path d="M35 82a11 11 0 0 1 22 0Z" fill={INK} />
        <path d="M64 61h18M64 70h18M64 79h11" stroke="#b9c6e6" strokeWidth="4" strokeLinecap="round" />
      </>
    ),
  },
  'apteekissa': {
    wall: '#c5ecd9',
    floor: '#6cc3a0',
    object: (
      <>
        <path d="M34 34h34v10H34Z" fill="#fff" /><path d="M30 46h42v42a6 6 0 0 1-6 6H36a6 6 0 0 1-6-6Z" fill="#8a4b2f" /><path d="M30 56h42v26H30Z" fill="#fff" />
        <path d="M51 60v18M42 69h18" stroke="#1f9d63" strokeWidth="7" />
        <path d="M80 88 92 70" stroke="#e8344e" strokeWidth="13" strokeLinecap="round" /><path d="m86 79 6-9" stroke="#fff" strokeWidth="13" strokeLinecap="round" />
        <circle cx="84" cy="102" r="6" fill="#ffd25e" /><circle cx="100" cy="98" r="6" fill="#ffd25e" />
      </>
    ),
  },
  'elokuviin': {
    wall: '#7f74c9',
    floor: '#57499f',
    object: (
      <>
        <g fill="#fff3c4"><circle cx="44" cy="38" r="9" /><circle cx="57" cy="31" r="10" /><circle cx="70" cy="36" r="10" /><circle cx="80" cy="43" r="7" /><circle cx="50" cy="44" r="8" /><circle cx="64" cy="44" r="9" /></g>
        <path d="M36 46h50l-7 50H43Z" fill="#fff" /><path d="M36 46h10l4 50h-7ZM56 46h10l-1 50h-8ZM76 46h10l-7 50h-7Z" fill="#e8344e" />
        <path d="m84 80 22-8 5 13-22 8Z" fill="#ffd25e" /><path d="m91 80 4 10" stroke="#b98412" strokeWidth="2" strokeDasharray="2 2" />
      </>
    ),
  },
  'avantouinti': {
    wall: '#bfe3f5',
    floor: '#eef7fc',
    object: (
      <>
        <path d="M12 84h96" stroke="#d3e8f3" strokeWidth="4" /><ellipse cx="66" cy="99" rx="36" ry="11" fill="#1f5f94" /><ellipse cx="66" cy="101" rx="30" ry="7" fill="#2f7db8" />
        <circle cx="66" cy="78" r="12" fill="#f3b58a" /><path d="M53 76a13 13 0 0 1 26 0Z" fill="#e8344e" /><path d="M53 76h26" stroke="#fff" strokeWidth="5" strokeLinecap="round" /><circle cx="66" cy="60" r="5" fill="#fff" />
        <path d="M50 102c3-10 29-10 32 0Z" fill="#f3b58a" /><path d="M61 83c3 3 7 3 10 0" stroke="#8a4b2f" strokeWidth="2.5" strokeLinecap="round" fill="none" />
        <path d="M20 98V52M32 94V50M20 64l12-2M20 78l12-2" stroke="#8a5f38" strokeWidth="4" strokeLinecap="round" />
        <g fill="#fff"><circle cx="92" cy="30" r="3" /><circle cx="46" cy="26" r="3" /><circle cx="100" cy="54" r="3" /><circle cx="66" cy="38" r="2.5" /></g>
      </>
    ),
  },
  'isoaidin-resepti': {
    wall: '#f6cfe0',
    floor: '#d98cab',
    object: (
      <>
        <ellipse cx="60" cy="92" rx="46" ry="7" fill="#fff" /><path d="M20 66h80l-10 24H30Z" fill="#b9c6e6" />
        <path d="M16 64c4-22 84-22 88 0 0 6-88 6-88 0Z" fill="#d99648" /><ellipse cx="60" cy="59" rx="35" ry="9" fill="#3d3a8c" />
        <path d="m36 54 10 12M52 51l12 17M70 51l10 14M84 53 68 67M66 51 48 67M48 52 34 63" stroke="#e8ad63" strokeWidth="4" strokeLinecap="round" />
        <path d="M60 40c-5-5 5-9 0-16" stroke="#fff" strokeWidth="3.5" strokeLinecap="round" fill="none" />
      </>
    ),
  },
  'kuntosalilla': {
    wall: '#ffcf9e',
    floor: '#e38b4f',
    object: (
      <>
        <path d="M26 62h68" stroke="#8892a8" strokeWidth="7" /><path d="M14 62h92" stroke="#8892a8" strokeWidth="5" strokeLinecap="round" />
        <rect x="28" y="34" width="13" height="56" rx="5" fill={INK} /><rect x="79" y="34" width="13" height="56" rx="5" fill={INK} />
        <rect x="18" y="44" width="10" height="36" rx="4" fill="#e8344e" /><rect x="92" y="44" width="10" height="36" rx="4" fill="#e8344e" />
      </>
    ),
  },
  'pyorakorjaamossa': {
    wall: '#a8d8d0',
    floor: '#5f8f95',
    object: (
      <>
        <g fill="none" stroke={INK} strokeWidth="5"><circle cx="34" cy="76" r="19" /><circle cx="88" cy="76" r="19" /></g>
        <path d="M34 76 48 48h30L58 76ZM58 76 46 44M88 76 76 42" stroke="#e8344e" strokeWidth="5" strokeLinejoin="round" strokeLinecap="round" fill="none" />
        <path d="M38 42h16M76 42l-4-8h12" stroke={INK} strokeWidth="5" strokeLinecap="round" strokeLinejoin="round" fill="none" /><circle cx="58" cy="76" r="5" fill="#ffd25e" />
      </>
    ),
  },
  'yovuoro': {
    wall: '#2b3a6b',
    floor: '#1c2850',
    object: (
      <>
        <path d="M88 14a15 15 0 1 0 14 22 13 13 0 0 1-14-22Z" fill="#ffe7a3" /><g fill="#fff"><circle cx="20" cy="24" r="2" /><circle cx="60" cy="14" r="2" /><circle cx="108" cy="56" r="2" /></g>
        <path d="M22 40h54v50H22Z" fill="#dfe6f7" /><path d="M76 56h24v34H76Z" fill="#b9c6e6" />
        <path d="M49 44v14M42 51h14" stroke="#e8344e" strokeWidth="5" /><path d="M29 64h9v9h-9ZM60 64h9v9h-9ZM84 63h9v8h-9Z" fill="#ffd25e" /><path d="M29 77h9v8h-9ZM84 76h9v8h-9ZM60 77h9v8h-9Z" fill="#7a8bb8" /><path d="M43 72h13v18H43Z" fill={INK} />
      </>
    ),
  },
  'kirpputoriloyto': {
    wall: '#e9d3b0',
    floor: '#b98f5f',
    object: (
      <>
        <path d="M60 26V18a5 5 0 1 1 6-5" stroke="#6b7080" strokeWidth="3.5" strokeLinecap="round" fill="none" />
        <path d="m44 28 16-4 16 4 22 14-8 18-9-5v40H39V55l-9 5-8-18Z" fill="#4e7a5f" /><path d="m50 27 10 16 10-16-10-3Z" fill="#f2e3cf" /><path d="M60 43v52" stroke="#35573f" strokeWidth="3" />
        <g fill="#ffd25e"><circle cx="54" cy="56" r="2.5" /><circle cx="54" cy="70" r="2.5" /></g>
        <path d="M64 66h26v18H64Z" fill="#fff" /><path d="m64 66 13 10 13-10" stroke="#e8344e" strokeWidth="2.5" fill="none" />
      </>
    ),
  },
  'kierratyksesta': {
    wall: '#cfe8a9',
    floor: '#8dbb5c',
    object: (
      <>
        <path d="M14 46h28v44H14Z" fill="#3c6fd1" /><path d="M46 46h28v44H46Z" fill="#ffd25e" /><path d="M78 46h28v44H78Z" fill="#3f9a63" />
        <path d="M11 38h34v9H11ZM43 38h34v9H43ZM75 38h34v9H75Z" fill={INK} />
        <g fill="#fff"><path d="M22 58h12v18H22Z" /><path d="M57 56h6v5l3 4v12H54V65l3-4Z" /><path d="M85 58h14l-2 18h-10Z" /></g>
        <path d="M54 34c0-10 12-10 12 0" stroke="#8fd3f0" strokeWidth="6" fill="none" />
      </>
    ),
  },
  'koiranpentu': {
    wall: '#ffdca8',
    floor: '#d9a05f',
    object: (
      <>
        <path d="M42 70h36v24H42Z" fill="#c98a4b" /><path d="M34 26c-14 2-16 30-6 36l12-8ZM86 26c14 2 16 30 6 36l-12-8Z" fill="#7a4a2b" />
        <path d="M34 42a26 24 0 0 1 52 0v12a26 22 0 0 1-52 0Z" fill="#e3ab6b" /><ellipse cx="60" cy="62" rx="14" ry="11" fill="#fff3e0" />
        <circle cx="48" cy="46" r="4" fill={INK} /><circle cx="72" cy="46" r="4" fill={INK} /><ellipse cx="60" cy="56" rx="5" ry="3.5" fill={INK} /><path d="M56 66h8v6a4 4 0 0 1-8 0Z" fill="#f0708a" />
        <path d="M42 80h36" stroke="#e8344e" strokeWidth="6" /><circle cx="60" cy="86" r="5" fill="#ffd25e" />
      </>
    ),
  },
  'viimeinen-lossi': {
    wall: '#f9c9a0',
    floor: '#4f8fb5',
    object: (
      <>
        <circle cx="88" cy="40" r="13" fill="#ffe7a3" /><path d="M-600 62H720" stroke="#6b7080" strokeWidth="2" />
        <path d="M12 82h96l-10 16H22Z" fill="#ffb02e" /><path d="M12 82h96" stroke={INK} strokeWidth="4" /><path d="M66 48h18v32H66Z" fill="#fff" /><path d="M69 52h12v9H69Z" fill="#8fd3f0" />
        <path d="M24 78v-8l6-8h16l6 8h6v8Z" fill="#e8344e" /><path d="M32 65h12l3 5H29Z" fill="#dff1fa" /><circle cx="32" cy="79" r="4" fill={INK} /><circle cx="50" cy="79" r="4" fill={INK} />
        <path d="M34 108h24M70 106h26" stroke="#fff" strokeWidth="3" strokeLinecap="round" opacity=".6" />
      </>
    ),
  },
  'kylakauppa': {
    wall: '#bfe0ee',
    floor: '#9dbb72',
    object: (
      <>
        <path d="M20 44h80v46H20Z" fill="#fff3dc" /><path d="M16 26h88v8H16Z" fill={INK} />
        <path d="M16 34h88l4 16H12Z" fill="#fff" /><path d="M16 34h13l-2 16H12ZM42 34h12v16H41ZM66 34h12l1 16H66ZM91 34h13l4 16H93Z" fill="#e8344e" />
        <path d="M28 58h30v20H28Z" fill="#8fd3f0" /><path d="M70 58h18v32H70Z" fill="#8a5a3b" /><circle cx="84" cy="75" r="2" fill="#ffd25e" />
        <g fill="#ff9c3d"><circle cx="35" cy="73" r="4" /><circle cx="43" cy="73" r="4" /><circle cx="51" cy="73" r="4" /></g><path d="M28 78h30" stroke="#8a5a3b" strokeWidth="4" />
      </>
    ),
  },
  'uutisista': {
    wall: '#c9d3e6',
    floor: '#8e9dbd',
    object: (
      <>
        <path d="M30 24h62v66a6 6 0 0 1-6 6H24a8 8 0 0 0 6-8Z" fill="#fff" /><path d="M18 40h12v48a6 6 0 0 1-12 0Z" fill="#dfe6f2" />
        <path d="M38 34h46" stroke={INK} strokeWidth="7" /><path d="M38 46h20v18H38Z" fill="#f58f5b" />
        <path d="M64 48h20M64 55h20M64 62h20M38 73h46M38 80h46M38 87h30" stroke="#b9c6e6" strokeWidth="3.5" />
      </>
    ),
  },
  'unettomuudesta': {
    wall: '#3e3f73',
    floor: '#2a2b55',
    object: (
      <>
        <path d="M94 16a13 13 0 1 0 12 19 11 11 0 0 1-12-19Z" fill="#ffe7a3" />
        <path d="M14 48v48M106 66v30" stroke="#8a5f38" strokeWidth="6" strokeLinecap="round" /><path d="M14 76h92v12H14Z" fill="#b98a5d" />
        <rect x="19" y="62" width="30" height="14" rx="6" fill="#fff" /><circle cx="40" cy="60" r="11" fill="#f3b58a" />
        <circle cx="36" cy="58" r="3.2" fill="#fff" /><circle cx="45" cy="58" r="3.2" fill="#fff" /><circle cx="36" cy="58" r="1.5" fill={INK} /><circle cx="45" cy="58" r="1.5" fill={INK} />
        <path d="M48 78c0-14 8-16 20-16h22c10 0 14 6 14 16Z" fill="#7f9cf0" /><path d="M56 34h9l-9 10h9M72 24h6l-6 7h6" stroke="#b9c6e6" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" fill="none" opacity=".6" />
      </>
    ),
  },
  'kaantajan-varjo': {
    wall: '#d9c7ee',
    floor: '#a88bcb',
    object: (
      <>
        <path d="M58 34v54c-8-6-24-7-38-4V31c14-3 30-2 38 3Z" fill="#fff" /><path d="M62 34v54c8-6 24-7 38-4V31c-14-3-30-2-38 3Z" fill={INK} />
        <path d="M28 44c8-1 16 0 22 2M28 54c8-1 16 0 22 2M28 64c8-1 16 0 22 2" stroke="#b9c6e6" strokeWidth="3.5" strokeLinecap="round" fill="none" />
        <path d="M92 44c-8-1-16 0-22 2M92 54c-8-1-16 0-22 2M92 64c-8-1-16 0-22 2" stroke="#ffd25e" strokeWidth="3.5" strokeLinecap="round" fill="none" />
        <path d="M46 18c8-7 20-7 28 0m0 0v-8m0 8h-8" stroke="#6b4c96" strokeWidth="4" strokeLinecap="round" strokeLinejoin="round" fill="none" />
      </>
    ),
  },
  'museovahti': {
    wall: '#e8dcc8',
    floor: '#a67c52',
    object: (
      <>
        <path d="M34 14h66v48H34Z" fill="#c9962f" /><path d="M40 20h54v36H40Z" fill="#2f5d9e" /><path d="M40 44c14-8 22 6 34-2 8-5 14-2 20 0v14H40Z" fill="#1c3a6b" /><circle cx="80" cy="31" r="6" fill="#ffd25e" />
        <circle cx="24" cy="52" r="8" fill="#f3b58a" /><path d="M14 50c0-12 20-12 20 0Z" fill={INK} /><path d="M12 96V72a12 10 0 0 1 24 0v24Z" fill={INK} /><circle cx="24" cy="74" r="2" fill="#ffd25e" />
        <path d="M54 92V74M90 92V74" stroke="#c9962f" strokeWidth="5" strokeLinecap="round" /><path d="M54 76c8 10 28 10 36 0" stroke="#e8344e" strokeWidth="4" fill="none" />
      </>
    ),
  },
  'nostalgiasta': {
    wall: '#f2c48d',
    floor: '#c98a56',
    object: (
      <>
        <rect x="18" y="36" width="84" height="54" rx="7" fill="#7a4a3a" /><rect x="26" y="43" width="68" height="27" rx="4" fill="#fff3dc" />
        <path d="M30 49h60" stroke="#e8344e" strokeWidth="4" /><rect x="38" y="53" width="44" height="14" rx="7" fill={INK} />
        <g fill="#fff"><circle cx="46" cy="60" r="4.5" /><circle cx="74" cy="60" r="4.5" /></g><path d="m36 90 5-13h38l5 13Z" fill="#5a3327" />
        <path d="M78 32V16l14-4v15" stroke={INK} strokeWidth="3.5" strokeLinejoin="round" fill="none" /><circle cx="74" cy="32" r="4.5" fill={INK} /><circle cx="88" cy="28" r="4.5" fill={INK} />
      </>
    ),
  },
  'muistomerkki': {
    wall: '#b5cfe3',
    floor: '#8fae84',
    object: (
      <>
        <path d="M34 88h52v10H34ZM40 60h40v28H40Z" fill="#c4c9d4" /><path d="M36 54h48v7H36Z" fill="#dfe3ea" /><path d="M48 68h24v12H48Z" fill="#8a92a5" />
        <path d="M48 54c-1-14 3-22 12-22s13 8 12 22Z" fill="#5d7d74" /><circle cx="60" cy="22" r="8" fill="#5d7d74" /><path d="M50 17h20M54 16v-7h12v7" stroke="#48645c" strokeWidth="4" fill="#48645c" /><path d="M70 40l10 6" stroke="#5d7d74" strokeWidth="6" strokeLinecap="round" />
        <path d="M100 52c0-6 8-6 8 0 4 0 4 6 0 6H92c0-4 4-6 8-6Z" fill="#fff" />
      </>
    ),
  },
  'robbert-ja-gauthier': {
    wall: '#a9c8f5',
    floor: '#7fa8e6',
    object: (
      <>
        <ellipse cx="38" cy="92" rx="9" ry="3" fill="#5e86c9" /><ellipse cx="74" cy="92" rx="9" ry="3" fill="#5e86c9" />
        <path d="M38 22v70M74 30v62" stroke="#fff" strokeWidth="3.500" strokeLinecap="round" />
        <path d="M40 24h30v7H40Z" fill="#c8102e" /><path d="M40 31h30v7H40Z" fill="#fff" /><path d="M40 38h30v7H40Z" fill="#21468b" />
        <path d="M76 32h10v21H76Z" fill="#0055a4" /><path d="M86 32h10v21H86Z" fill="#fff" /><path d="M96 32h10v21H96Z" fill="#ef4135" />
      </>
    ),
  },
  'nepalilaisessa-ravintolassa': {
    wall: '#f4a259',
    floor: '#d9803a',
    object: (
      <>
        <path d="M40 46c-5-6 5-9 0-16M54 46c-5-6 5-9 0-16" stroke="#fff" strokeWidth="3.500" strokeLinecap="round" fill="none" opacity=".8" />
        <path d="M72 50h18l-2 36H74Z" fill="#ffc23d" />
        <path d="M72 50h18" stroke="#fff" strokeWidth="3" strokeLinecap="round" />
        <path d="M86 42l-4 18" stroke="#2f9e6f" strokeWidth="3" strokeLinecap="round" />
        <path d="M14 70c6-12 30-14 40-6 8 6 0 18-20 20-14 1-24-4-20-14Z" fill="#f3d9a4" />
        <circle cx="26" cy="72" r="2" fill="#c98a3e" /><circle cx="36" cy="68" r="2" fill="#c98a3e" /><circle cx="42" cy="76" r="2" fill="#c98a3e" />
        <g transform="translate(0 3)">
          <path d="M28 58h46a23 23 0 0 1-46 0Z" fill="#fff" />
          <ellipse cx="51" cy="58" rx="23" ry="5" fill="#e0701f" />
          <circle cx="45" cy="57" r="2" fill="#fff6e8" /><circle cx="56" cy="58" r="2" fill="#fff6e8" /><circle cx="51" cy="56" r="1.600" fill="#2f9e6f" />
        </g>
      </>
    ),
  },
  'pyoralla-talvella': {
    wall: '#b9d4ee',
    floor: '#f1f6fb',
    object: (
      <>
        <g fill="#fff"><circle cx="22" cy="24" r="3" /><circle cx="48" cy="14" r="2.500" /><circle cx="70" cy="30" r="3" /><circle cx="98" cy="18" r="3" /><circle cx="104" cy="46" r="2.500" /><circle cx="16" cy="52" r="2.500" /></g>
        <circle cx="34" cy="78" r="14" stroke={INK} strokeWidth="4" fill="none" />
        <circle cx="86" cy="78" r="14" stroke={INK} strokeWidth="4" fill="none" />
        <path d="M34 78 50 54h26l10 24M50 54l16 24H34M76 54l-3-8h-7M50 54l-2-6h-8" stroke="#e8473b" strokeWidth="4" strokeLinecap="round" strokeLinejoin="round" fill="none" />
        <path d="M22 66c4-3 8-3 12-1M76 66c4-3 8-3 12-1M44 46c3-2 6-2 8 0" stroke="#fff" strokeWidth="3" strokeLinecap="round" />
      </>
    ),
  },
  saunailta: {
    wall: '#c98b5a',
    floor: '#a86a3f',
    object: (
      <>
        <path d="M-600 30h1320M-600 56h1320" stroke="#b97c4d" strokeWidth="2" />
        <path d="M28 44c-5-6 5-9 0-16M42 38c-5-6 5-9 0-16" stroke="#fff" strokeWidth="3.500" strokeLinecap="round" fill="none" opacity=".75" />
        <path d="M64 62 96 28" stroke="#7a4a2b" strokeWidth="4" strokeLinecap="round" />
        <path d="M40 60c0-15 38-15 38 0" stroke="#7a4a2b" strokeWidth="3" fill="none" />
        <path d="M36 60h46l-5 30H41Z" fill="#e8b277" />
        <path d="M37 68h44M39 82h40" stroke="#7a4a2b" strokeWidth="3" />
      </>
    ),
  },
  'uusi-harjoittelija': {
    wall: '#9fb7ff',
    floor: '#7b97ea',
    object: (
      <>
        <path d="M54 74h12v10H54ZM42 84h36v4H42Z" fill={INK} />
        <rect x="22" y="26" width="76" height="50" rx="6" fill={INK} />
        <rect x="27" y="31" width="66" height="38" rx="3" fill="#7fe0c0" />
        <path d="M34 58h52v5H34Z" fill="#2f8f6b" />
        <rect x="52" y="42" width="13" height="16" rx="3" fill="#ff8a66" />
        <g fill={INK}><circle cx="56" cy="48" r="1.600" /><circle cx="61" cy="48" r="1.600" /></g>
        <path d="M100 74h8a5 5 0 0 1 0 10h-3" stroke="#fff" strokeWidth="3" fill="none" />
        <path d="M90 70h16v16a4 4 0 0 1-4 4h-8a4 4 0 0 1-4-4Z" fill="#fff" />
      </>
    ),
  },
  kieliharjoitus: {
    wall: '#ffd36e',
    floor: '#f2b84b',
    object: (
      <>
        <path d="M36 84h8v10h-8Z" fill="#7a4a2b" />
        <path d="M40 18 26 44h28ZM40 32 22 62h36ZM40 48 18 86h44Z" fill="#2f8f6b" />
        <path d="M74 22h30a8 8 0 0 1 8 8v22a8 8 0 0 1-8 8H92l-10 10V60h-8a8 8 0 0 1-8-8V30a8 8 0 0 1 8-8Z" fill="#fff" />
        <text x="89" y="51" textAnchor="middle" fontSize="27" fontWeight="800" fill={INK}>6</text>
      </>
    ),
  },
  'koti-ikava': {
    wall: '#f7c6a3',
    floor: '#e9a77e',
    object: (
      <>
        <g transform="rotate(-28 52 58)">
          <rect x="8" y="50" width="88" height="17" rx="8.500" fill="#e0a052" />
          <path d="M24 54l6 9M40 54l6 9M56 54l6 9M72 54l6 9" stroke="#f6d39c" strokeWidth="3" strokeLinecap="round" />
        </g>
        <circle cx="86" cy="76" r="16" fill="#c98a4b" />
        <path d="M72 72h28M72 80h28M82 62v28M90 62v28" stroke="#a86a32" strokeWidth="2" />
        <circle cx="86" cy="76" r="16" stroke="#a86a32" strokeWidth="2" fill="none" />
      </>
    ),
  },
  'ennen-demoa': {
    wall: '#8b7cf6',
    floor: '#6d5fe0',
    object: (
      <>
        <ellipse cx="60" cy="30" rx="8" ry="10" fill="#2f8f6b" />
        <circle cx="60" cy="19" r="5" fill="#2f8f6b" />
        <path d="M56 15l-4-6M64 15l4-6M52 26h-8M52 33h-8M68 26h8M68 33h8M60 22v17" stroke="#2f8f6b" strokeWidth="2.500" strokeLinecap="round" />
        <path d="M60 22v17" stroke="#1f6b4f" strokeWidth="2" />
        <path d="M32 52h56a16 16 0 0 1 15 21l-3 9a9 9 0 0 1-15 3l-7-8H42l-7 8a9 9 0 0 1-15-3l-3-9a16 16 0 0 1 15-21Z" fill="#fff" />
        <path d="M38 62h4v-4h4v4h4v4h-4v4h-4v-4h-4Z" fill={INK} />
        <circle cx="80" cy="62" r="3.500" fill="#ff6b6b" /><circle cx="88" cy="68" r="3.500" fill="#ffd25e" />
      </>
    ),
  },
  'jaadako-vai-lahtea': {
    wall: '#9ad0ec',
    floor: '#6fb3d8',
    object: (
      <>
        <path d="M44 48v-9h18v9" stroke="#b8322a" strokeWidth="4" fill="none" strokeLinejoin="round" />
        <rect x="26" y="48" width="54" height="40" rx="6" fill="#e8473b" />
        <path d="M40 52v32M66 52v32" stroke="#ffd25e" strokeWidth="4" />
        <path d="M84 40v8c0 5 22 5 22 0v-8" fill={INK} />
        <path d="M70 34 95 25l25 9-25 9Z" fill={INK} />
        <path d="M95 34l18 4v12" stroke="#ffd25e" strokeWidth="2.500" fill="none" strokeLinecap="round" />
      </>
    ),
  },
  lokalisointia: {
    wall: '#7fd1c7',
    floor: '#5bb5aa',
    object: (
      <>
        <path d="M20 20h40a8 8 0 0 1 8 8v20a8 8 0 0 1-8 8H38l-10 9v-9h-8a8 8 0 0 1-8-8V28a8 8 0 0 1 8-8Z" fill="#fff" />
        <text x="40" y="47" textAnchor="middle" fontSize="22" fontWeight="800" fill={INK}>Aa</text>
        <path d="M60 46h40a8 8 0 0 1 8 8v20a8 8 0 0 1-8 8h-8v9l-10-9H60a8 8 0 0 1-8-8V54a8 8 0 0 1 8-8Z" fill={INK} />
        <text x="80" y="73" textAnchor="middle" fontSize="22" fontWeight="800" fill="#fff">Ää</text>
      </>
    ),
  },
  'kolmen-kielen-ystavyys': {
    wall: '#f6b5c8',
    floor: '#e48fa9',
    object: (
      <>
        <circle cx="47" cy="44" r="23" fill="#ff8c2b" opacity=".9" />
        <circle cx="73" cy="44" r="23" fill="#3d6fd8" opacity=".85" />
        <circle cx="60" cy="66" r="23" fill="#fff" opacity=".85" />
      </>
    ),
  },
  ruokafilosofiaa: {
    wall: '#e8d4a8',
    floor: '#c9ad78',
    object: (
      <>
        <text x="60" y="40" textAnchor="middle" fontSize="30" fontWeight="800" fill={INK}>?</text>
        <path d="M30 60h60a30 26 0 0 1-60 0Z" fill="#fff" />
        <ellipse cx="60" cy="60" rx="30" ry="6" fill="#e0701f" />
        <circle cx="52" cy="59" r="2.500" fill="#fff6e8" /><circle cx="66" cy="60" r="2.500" fill="#fff6e8" /><circle cx="60" cy="57" r="2" fill="#2f9e6f" />
        <path d="M52 86h16" stroke="#fff" strokeWidth="4" strokeLinecap="round" />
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
