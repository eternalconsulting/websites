/* Every drawing is a short list of shapes that rough.js turns into pencil lines.
   ['p', path, fill] ['c', x, y, diameter, fill] ['e', x, y, w, h, fill]
   ['r', x, y, w, h, fill] ['l', x1, y1, x2, y2] ['t', text, x, y, size, fill] */
(function () {
  'use strict';
  const NS = 'http://www.w3.org/2000/svg';
  const INK = '#3a1f1b';
  const F = { haldi: '#f5bd2f', kesar: '#e4572e', neem: '#5d9a45', tulsi: '#2f6b3a', gulab: '#ea93a6', mitti: '#b5532c', doodh: '#ffffff', neel: '#2e4a7d', patta: '#ecd6a0', raat: '#26110e' };
  const lines = (x, y, w, n, gap) => Array.from({ length: n }, (_, i) => ['l', x, y + i * gap, x + w - (i === n - 1 ? w * 0.3 : 0), y + i * gap]);
  const person = (x, y, s, shirt) => [
    ['p', `M${x - 15 * s} ${y + 40 * s} Q${x - 14 * s} ${y + 19 * s} ${x} ${y + 19 * s} Q${x + 14 * s} ${y + 19 * s} ${x + 15 * s} ${y + 40 * s}Z`, shirt],
    ['c', x, y + 9 * s, 17 * s, '#d99a6c'],
    ['p', `M${x - 9 * s} ${y + 11 * s} Q${x - 10 * s} ${y - 3 * s} ${x} ${y - 2 * s} Q${x + 10 * s} ${y - 3 * s} ${x + 9 * s} ${y + 11 * s} Q${x + 5 * s} ${y + 2 * s} ${x} ${y + 3 * s} Q${x - 6 * s} ${y + 3 * s} ${x - 9 * s} ${y + 11 * s}Z`, INK]
  ];
  const leaf = (x, y, dx, dy, fill) => ['p', `M${x} ${y} Q${x + dx * 0.2 - dy * 0.35} ${y + dy * 0.4 + dx * 0.35} ${x + dx} ${y + dy} Q${x + dx * 0.7 + dy * 0.3} ${y + dy * 0.5 - dx * 0.3} ${x} ${y}Z`, fill];

  const ART = {
    khana: [['c', 37, 34, 17, F.neem], ['c', 54, 29, 20, F.kesar], ['c', 69, 35, 14, F.gulab], ['p', 'M16 40 H84 Q81 69 50 69 Q19 69 16 40Z', F.haldi], ['l', 36, 74, 64, 74]],
    skin: [['e', 50, 32, 42, 50, F.doodh], ['r', 46, 57, 8, 19, F.mitti], leaf(42, 44, 18, -22, F.neem), ['l', 42, 44, 56, 27]],
    pet: [['p', 'M40 8 Q43 24 39 31 Q23 37 27 55 Q33 72 54 67 Q77 59 73 38 Q67 22 53 27 Q51 18 52 8', F.gulab], ['p', 'M40 56 Q36 46 47 38 Q48 45 54 44 Q62 52 54 59 Q46 63 40 56Z', F.haldi]],
    kamal: [['p', 'M50 64 Q22 62 14 36 Q38 38 50 64Z', F.gulab], ['p', 'M50 64 Q78 62 86 36 Q62 38 50 64Z', F.gulab], ['p', 'M50 64 Q28 46 34 20 Q50 34 50 64Z', '#f4b6c2'], ['p', 'M50 64 Q72 46 66 20 Q50 34 50 64Z', '#f4b6c2'], ['p', 'M50 64 Q38 40 50 12 Q62 40 50 64Z', F.gulab], ['p', 'M22 72 Q36 66 50 72 T78 72']],
    suraj: [['c', 50, 42, 34, F.haldi], ['l', 50, 8, 50, 17], ['l', 24, 18, 31, 25], ['l', 76, 18, 69, 25], ['l', 14, 43, 24, 43], ['l', 76, 43, 86, 43], ['l', 25, 67, 31, 60], ['l', 75, 67, 69, 60], ['l', 50, 67, 50, 75]],
    buti: [['p', 'M50 76 Q48 48 50 14'], leaf(50, 62, -27, -14, F.neem), leaf(50, 60, 27, -14, F.neem), leaf(50, 44, -24, -14, F.neem), leaf(50, 42, 24, -14, F.neem), leaf(50, 26, -14, -14, F.tulsi), leaf(50, 26, 14, -14, F.tulsi)],
    granth: [['r', 12, 14, 76, 15, F.patta], ['r', 15, 33, 76, 15, F.patta], ['r', 11, 52, 76, 15, F.patta], ['c', 50, 21, 4, INK], ['c', 53, 40, 4, INK], ['c', 49, 59, 4, INK], ['l', 19, 21, 42, 21], ['l', 58, 21, 81, 21], ['l', 22, 40, 45, 40], ['l', 61, 40, 84, 40], ['l', 18, 59, 41, 59], ['l', 57, 59, 80, 59]],
    likho: [['p', 'M24 66 L29 49 L66 11 L79 24 L42 61Z', F.haldi], ['p', 'M24 66 L29 49 L42 61Z', F.patta], ['l', 58, 19, 71, 32], ['p', 'M20 74 Q42 68 58 74 T86 72']],
    mareez: [['r', 28, 12, 44, 60, F.doodh], ['r', 40, 6, 20, 11, F.mitti], ['p', 'M50 38 Q42 26 37 33 Q35 41 50 50 Q65 41 63 33 Q58 26 50 38Z', F.kesar], ['l', 36, 58, 64, 58], ['l', 36, 65, 55, 65]],
    yuva: [['r', 33, 6, 34, 68, F.neel], ['r', 37, 13, 26, 48, F.doodh], ['p', 'M50 36 Q44 26 40 32 Q39 39 50 46 Q61 39 60 32 Q56 26 50 36Z', F.gulab], ['c', 50, 67, 5, F.doodh]],
    parivar: [...person(35, 20, 1.25, F.kesar), ...person(68, 38, 0.8, F.haldi)],
    bade: [['c', 31, 42, 28, F.doodh], ['c', 69, 42, 28, F.doodh], ['p', 'M45 40 Q50 34 55 40'], ['l', 17, 38, 8, 30], ['l', 83, 38, 92, 30], ['l', 25, 46, 34, 36], ['l', 63, 46, 72, 36]],
    chhatra: [['r', 20, 54, 60, 14, F.kesar], ['r', 25, 39, 54, 14, F.neem], ['r', 18, 24, 56, 14, F.haldi], ['l', 28, 31, 50, 31], ['l', 35, 46, 57, 46], ['l', 30, 61, 52, 61]],
    pata: [['c', 50, 40, 54, F.haldi], ['t', '?', 50, 55, 42]],
    doctor: [['p', 'M28 10 Q25 40 42 44 Q59 40 56 10'], ['p', 'M42 44 Q42 70 60 68 Q74 66 73 52'], ['c', 73, 44, 17, F.haldi], ['c', 28, 9, 5, INK], ['c', 56, 9, 5, INK]],
    dost: [['p', 'M14 34 H46 L41 70 H19Z', F.mitti], ['p', 'M54 34 H86 L81 70 H59Z', F.mitti], ['p', 'M25 27 Q20 20 26 13 Q31 7 27 2'], ['p', 'M65 27 Q60 20 66 13 Q71 7 67 2'], ['e', 30, 35, 30, 7, F.haldi], ['e', 70, 35, 30, 7, F.haldi]],
    guru: [['p', 'M50 30 Q33 34 34 58 H66 Q67 34 50 30Z', F.kesar], ['p', 'M16 66 Q34 52 50 60 Q66 52 84 66 Q50 78 16 66Z', F.haldi], ['c', 50, 19, 19, '#d99a6c'], ['c', 50, 7, 8, INK]],
    teacher: [['r', 14, 8, 72, 48, F.tulsi], ['w', 24, 20, 58, 20], ['w', 24, 31, 72, 31], ['w', 24, 42, 48, 42], ['l', 30, 57, 23, 74], ['l', 70, 57, 77, 74]],
    modern: [['p', 'M36 46 H64 L73 64 Q75 72 66 72 H34 Q25 72 27 64Z', F.neem], ['p', 'M43 8 V32 L27 64 Q25 72 34 72 H66 Q75 72 73 64 L57 32 V8'], ['l', 38, 8, 62, 8], ['c', 46, 58, 6, F.doodh], ['c', 56, 63, 4, F.doodh]],
    vNa: { vb: [90, 120], d: [['r', 10, 6, 70, 108, F.doodh], ['t', '?', 45, 78, 56]] },
    v1: { vb: [90, 120], d: [['r', 8, 4, 74, 112, '#7d1c49'], ['p', 'M8 62 Q36 44 52 60 T82 48 L82 58 Q60 76 46 70 T8 74Z', F.gulab], ['r', 17, 14, 56, 28, '#fff1ec'], ['l', 24, 23, 66, 23], ['l', 24, 33, 54, 33], ['r', 27, 56, 36, 42, '#f4b6c2'], ...person(45, 62, 0.86, F.kesar), ['r', 22, 102, 46, 9, F.doodh]] },
    v2: { vb: [90, 120], d: [['r', 8, 4, 74, 112, '#f3ecd0'], ['r', 16, 13, 50, 11, F.haldi], ['r', 16, 28, 38, 11, F.haldi], ['l', 20, 19, 60, 19], ['l', 20, 34, 48, 34], ['p', 'M8 54 L20 50 L32 55 L45 50 L58 55 L70 50 L82 54 V116 H8Z', '#b3261e'], ['r', 25, 60, 40, 44, F.doodh], ...person(45, 65, 0.94, F.neel), ['r', 24, 104, 42, 9, F.raat]] },
    v3: { vb: [90, 120], d: [['r', 8, 4, 74, 112, '#5a2540'], ['p', 'M14 14 L42 11 L45 46 L17 49Z', F.doodh], ['p', 'M18 18 L39 16 L41 37 L20 39Z', F.kesar], ['p', 'M46 18 L75 21 L72 56 L43 53Z', F.doodh], ['p', 'M50 22 L71 24 L69 45 L48 43Z', F.neem], ['r', 27, 60, 38, 44, F.doodh], ...person(46, 64, 0.8, F.haldi), ['r', 26, 106, 40, 7, F.raat]] },
    drawing: [leaf(20, 62, 34, -44, F.neem), ['p', 'M20 62 Q36 44 52 22'], ['p', 'M52 64 L56 53 L80 26 L88 34 L64 60Z', F.haldi], ['l', 52, 64, 40, 70]],
    photo: [['p', 'M36 24 L41 14 H59 L64 24', F.mitti], ['r', 14, 24, 72, 46, F.neel], ['c', 50, 47, 32, F.doodh], ['c', 50, 47, 18, F.raat], ['c', 76, 33, 6, F.haldi]],
    icons: [['r', 18, 6, 29, 29, F.haldi], ['r', 53, 6, 29, 29, F.gulab], ['r', 18, 42, 29, 29, F.neem], ['r', 53, 42, 29, 29, F.neel], ['l', 32, 13, 32, 28], ['l', 25, 21, 40, 21], ['c', 67, 20, 13, F.doodh], ['w', 25, 57, 31, 63], ['w', 31, 63, 41, 50], ['w', 60, 56, 75, 56], ['w', 60, 62, 70, 62]],
    shlokFull: [['r', 22, 4, 56, 72, F.patta], ['t', 'श्लोक', 50, 25, 15, F.kesar], ['l', 31, 35, 69, 35], ['l', 31, 44, 69, 44], ['l', 31, 52, 58, 52], ['t', 'ग्रन्थ', 50, 70, 10]],
    shlokMatlab: [['r', 22, 4, 56, 72, F.doodh], ['t', 'मतलब', 50, 27, 15, F.tulsi], ['l', 31, 40, 69, 40], ['l', 31, 50, 69, 50], ['l', 31, 60, 58, 60]],
    shlokKam: [['r', 14, 32, 72, 18, F.patta], ['c', 50, 41, 4, INK], ['l', 22, 41, 42, 41], ['l', 58, 41, 78, 41], ['l', 20, 66, 80, 16]],
    dheere: [['p', 'M6 42 Q22 32 38 42 T70 42 T94 40'], ['c', 20, 36, 10, F.neem]],
    beech: [['p', 'M6 44 Q16 18 28 44 T50 44 T72 44 T94 42'], ['c', 34, 57, 10, F.haldi]],
    josh: [['p', 'M6 48 L18 16 L30 62 L42 14 L54 64 L66 16 L78 60 L92 20'], ['c', 42, 12, 10, F.kesar]],
    bansuri: [['p', 'M10 58 L84 20 L89 29 L15 67Z', F.haldi], ['c', 34, 51, 5, INK], ['c', 46, 45, 5, INK], ['c', 58, 39, 5, INK], ['c', 70, 33, 5, INK], ['p', 'M30 24 Q36 18 34 10']],
    piano: [['r', 14, 18, 72, 46, F.doodh], ['l', 28, 18, 28, 64], ['l', 43, 18, 43, 64], ['l', 57, 18, 57, 64], ['l', 72, 18, 72, 64], ['r', 24, 18, 8, 26, F.raat], ['r', 39, 18, 8, 26, F.raat], ['r', 68, 18, 8, 26, F.raat]],
    beat: [['p', 'M18 26 Q16 68 50 70 Q84 68 82 26', F.mitti], ['e', 50, 26, 64, 20, F.doodh], ['e', 50, 26, 26, 8, F.raat], ['l', 26, 36, 38, 66], ['l', 74, 36, 62, 66]],
    chup: [['e', 34, 62, 17, 13, F.raat], ['e', 68, 54, 17, 13, F.raat], ['p', 'M42 61 V20 L76 12 V53'], ['x', 18, 14, 84, 72]],
    follow: [['p', 'M28 56 Q32 50 32 34 Q34 16 50 16 Q66 16 68 34 Q68 50 72 56Z', F.haldi], ['p', 'M43 60 Q50 70 57 60'], ['l', 50, 9, 50, 16]],
    save: [['p', 'M32 8 H68 V72 L50 56 L32 72Z', F.neem]],
    comment: [['p', 'M14 14 H86 V54 H44 L30 70 L31 54 H14Z', F.gulab], ['l', 27, 28, 73, 28], ['l', 27, 40, 58, 40]],
    book: [['r', 20, 14, 60, 56, F.doodh], ['r', 20, 14, 60, 15, F.kesar], ['l', 34, 8, 34, 20], ['l', 66, 8, 66, 20], ['p', 'M36 50 L46 60 L65 39']],
    link: [['e', 38, 46, 40, 24], ['e', 62, 36, 40, 24]],
    video: [['r', 14, 18, 72, 46, F.neel], ['p', 'M43 30 L62 41 L43 52Z', F.doodh]],
    speaker: { vb: [100, 170], d: [['p', 'M6 172 Q4 66 50 64 Q96 66 94 172Z', '#ffffff'], ['p', 'M38 58 V70 Q50 80 62 70 V58Z', '#d99a6c'], ['p', 'M28 66 Q22 14 50 12 Q78 14 72 66 Q64 70 60 60 H40 Q36 70 28 66Z', INK], ['e', 50, 42, 32, 40, '#e0a67a'], ['p', 'M33 38 Q38 20 52 22 Q64 22 67 38 Q58 32 52 27 Q44 34 33 38Z', INK], ['c', 44, 41, 2, INK], ['c', 56, 41, 2, INK], ['p', 'M44 51 Q50 56 56 51']] },
    suchi: [['r', 22, 4, 56, 72, F.doodh], ['g', 30, 19, 35, 25], ['g', 35, 25, 44, 12], ['l', 50, 20, 71, 20], ['x', 31, 34, 42, 45], ['x', 42, 34, 31, 45], ['l', 50, 40, 71, 40], ['g', 30, 60, 35, 66], ['g', 35, 66, 44, 53], ['l', 50, 61, 66, 61]],
    kadam: [['p', 'M10 72 H34 V52 H58 V32 H90 V72Z', F.haldi], ['t', '1', 22, 69, 13], ['t', '2', 46, 60, 16], ['t', '3', 74, 60, 22], ['p', 'M74 28 V8 L90 14 L74 20', F.kesar]],
    hisaab: [['r', 26, 4, 48, 72, F.neel], ['r', 32, 10, 36, 15, F.doodh], ['t', '₹', 60, 23, 14], ...[34, 48, 62].flatMap(y => [35, 50, 65].map(x => ['c', x, y, 9, y === 62 && x === 65 ? F.kesar : F.haldi]))],
    tulna: [['r', 8, 14, 38, 54, F.gulab], ['r', 54, 14, 38, 54, F.neem], ['l', 15, 27, 39, 27], ['l', 15, 40, 39, 40], ['l', 15, 53, 31, 53], ['l', 61, 27, 85, 27], ['l', 61, 40, 85, 40], ['l', 61, 53, 77, 53]],
    kanoon: [['r', 20, 6, 58, 68, F.mitti], ['r', 28, 6, 50, 68, F.kesar], ['l', 53, 18, 53, 56], ['l', 37, 24, 69, 24], ['p', 'M30 42 L37 24 L44 42 Q37 50 30 42Z', F.haldi], ['p', 'M62 42 L69 24 L76 42 Q69 50 62 42Z', F.haldi], ['l', 43, 58, 63, 58]],
    naksha: [['r', 10, 8, 80, 62, F.doodh], ['l', 48, 8, 48, 36], ['l', 48, 50, 48, 70], ['l', 48, 36, 90, 36], ['r', 16, 14, 24, 14, F.haldi], ['r', 60, 14, 22, 12, F.gulab], ['e', 70, 54, 24, 14, F.neem], ['p', 'M10 48 Q24 46 24 34']],
    jagah: [['p', 'M8 28 L34 20 L64 30 L92 20 V64 L64 74 L34 64 L8 72Z', F.neem], ['l', 34, 20, 34, 64], ['l', 64, 30, 64, 74], ['p', 'M50 58 Q32 36 36 22 Q42 8 50 8 Q60 8 64 22 Q68 36 50 58Z', F.kesar], ['c', 50, 24, 12, F.doodh]],
    disha: [['c', 50, 40, 68, F.doodh], ['p', 'M50 12 L58 40 H42Z', F.kesar], ['p', 'M50 68 L58 40 H42Z', F.neel], ['c', 50, 40, 6, F.haldi], ['t', 'N', 72, 28, 12], ['l', 20, 40, 27, 40], ['l', 73, 40, 80, 40]],
    kundli: [['r', 16, 6, 68, 68, F.haldi], ['l', 16, 6, 84, 74], ['l', 84, 6, 16, 74], ['p', 'M50 6 L84 40 L50 74 L16 40Z']],
    kasrat: [['l', 30, 40, 70, 40], ['l', 30, 42, 70, 42], ['r', 20, 22, 11, 38, F.neel], ['r', 69, 22, 11, 38, F.neel], ['r', 11, 30, 9, 22, F.kesar], ['r', 80, 30, 9, 22, F.kesar]],
    shabd: [['p', 'M50 18 Q30 6 10 14 V66 Q30 58 50 70 Q70 58 90 66 V14 Q70 6 50 18Z', F.doodh], ['l', 50, 18, 50, 70], ['t', 'A', 30, 48, 28, F.kesar], ['t', 'अ', 70, 48, 28, F.tulsi]],
    graph: [['p', 'M14 8 V70 H90'], ['r', 24, 50, 13, 20, F.gulab], ['r', 44, 36, 13, 34, F.haldi], ['r', 64, 20, 13, 50, F.neem], ['p', 'M22 38 L46 22 L78 6'], ['p', 'M68 5 L80 5 L76 15']],
    dukaan: [['r', 18, 30, 64, 42, F.doodh], ['p', 'M12 30 L20 8 H80 L88 30 Q80 40 69 30 Q60 40 50 30 Q40 40 31 30 Q20 40 12 30Z', F.kesar], ['r', 26, 44, 17, 28, F.mitti], ['r', 52, 44, 22, 16, F.haldi]],
    bharosa: [['p', 'M50 5 Q64 14 82 14 Q84 56 50 75 Q16 56 18 14 Q36 14 50 5Z', F.haldi], ['g', 35, 40, 46, 51], ['g', 46, 51, 67, 27]],
    lay1: { vb: [90, 120], d: [['r', 4, 30, 25, 50, F.haldi], ...person(16.5, 40, 0.8, F.neem), ['r', 33, 30, 25, 50, F.doodh], leaf(41, 62, 10, -20, F.neem), ['l', 38, 70, 53, 70], ['r', 62, 30, 25, 50, F.haldi], ...person(74.5, 40, 0.8, F.neem)] },
    lay2: { vb: [90, 120], d: [['r', 12, 4, 66, 112, F.haldi], ...person(45, 34, 1.9, F.neem), ['c', 25, 26, 16, F.doodh], leaf(62, 34, 10, -18, F.neem), ['r', 22, 100, 46, 9, F.raat]] },
    lay3: { vb: [90, 120], d: [['r', 12, 4, 66, 56, F.haldi], ...person(45, 14, 1.15, F.neem), ['r', 12, 60, 66, 56, F.doodh], leaf(30, 94, 18, -24, F.neem), ['c', 60, 82, 16, F.kesar], ['l', 24, 104, 66, 104]] },
    tick: { vb: [30, 30], d: [['c', 15, 15, 27, '#2f6b3a'], ['w', 8, 16, 13, 21], ['w', 13, 21, 22, 9]] }
  };

  /* the twelve ingredients, one for each answer */
  const JARS = [
    { n: 'haldi', d: [['p', 'M6 26 Q8 16 18 19 Q20 9 28 12 Q36 16 30 23 Q22 34 6 26Z', '#e08a1e'], ['l', 14, 22, 16, 27]] },
    { n: 'tulsi', d: [['l', 20, 37, 20, 10], leaf(20, 28, -14, -8, F.neem), leaf(20, 28, 14, -8, F.neem), leaf(20, 16, -9, -9, F.tulsi), leaf(20, 16, 9, -9, F.tulsi)] },
    { n: 'elaichi', d: [['p', 'M12 32 Q4 16 20 6 Q36 16 28 32 Q20 38 12 32Z', '#a9c46c'], ['l', 20, 8, 20, 34], ['l', 14, 15, 15, 30]] },
    { n: 'kesar', d: [['s', 'M20 36 Q10 22 8 6', F.kesar], ['s', 'M20 36 Q20 20 21 4', F.kesar], ['s', 'M20 36 Q29 22 33 8', F.kesar]] },
    { n: 'gulab', d: [['c', 20, 19, 27, F.gulab], ['p', 'M20 19 Q15 12 22 11 Q30 13 26 22 Q19 29 12 20'], ['l', 20, 32, 20, 39]] },
    { n: 'adrak', d: [['p', 'M5 24 Q9 13 17 19 Q15 6 24 8 Q30 11 26 19 Q37 17 35 26 Q26 33 20 27 Q10 34 5 24Z', F.patta], ['l', 21, 13, 23, 18]] },
    { n: 'neem', d: [['p', 'M6 36 Q18 22 34 5'], leaf(14, 28, -7, -14, F.neem), leaf(16, 26, 15, 2, F.neem), leaf(24, 17, -6, -13, F.neem), leaf(25, 16, 14, 0, F.neem)] },
    { n: 'amla', d: [['c', 20, 21, 28, '#bcd35f'], ['p', 'M20 8 Q14 20 20 34'], ['p', 'M20 8 Q27 20 20 34']] },
    { n: 'saunf', d: [['e', 12, 14, 8, 17, F.neem], ['e', 26, 12, 8, 17, F.neem], ['e', 19, 28, 8, 17, F.neem], ['e', 32, 29, 8, 15, F.neem]] },
    { n: 'dalchini', d: [['p', 'M6 28 L30 6 L36 12 L12 35Z', F.mitti], ['c', 9, 31, 7, F.patta]] },
    { n: 'laung', d: [['p', 'M18 37 L16 17 H24 L22 37Z', F.mitti], ['c', 20, 12, 11, F.mitti], ['l', 16, 16, 9, 12], ['l', 24, 16, 31, 12]] },
    { n: 'shahad', d: [['p', 'M9 14 H31 Q35 26 30 36 H10 Q5 26 9 14Z', '#e08a1e'], ['r', 9, 7, 22, 7, F.mitti]] }
  ];

  /* for every other field: twelve small things a video needs */
  const DOODLES = [
    { d: [['p', 'M14 6 Q20 1 26 6 V20 Q20 26 14 20Z', F.kesar], ['p', 'M9 17 Q10 30 20 30 Q30 30 31 17'], ['l', 20, 30, 20, 37], ['l', 13, 37, 27, 37]] },
    { d: [['c', 20, 16, 23, F.haldi], ['r', 15, 28, 10, 8, F.patta], ['p', 'M16 18 L20 22 L24 18']] },
    { d: [['r', 5, 12, 30, 22, F.neel], ['c', 20, 23, 13, F.doodh], ['p', 'M12 12 L15 6 H25 L28 12', F.mitti]] },
    { d: [['p', 'M9 35 L12 26 L28 7 L34 12 L17 31Z', F.haldi], ['l', 9, 35, 13, 30]] },
    { d: [['p', 'M20 34 Q3 21 8 11 Q15 4 20 13 Q25 4 32 11 Q37 21 20 34Z', F.gulab]] },
    { d: [['p', 'M5 7 H35 V26 H19 L11 35 V26 H5Z', F.neem], ['l', 11, 14, 29, 14], ['l', 11, 20, 23, 20]] },
    { d: [['c', 20, 20, 31, F.doodh], ['l', 20, 20, 20, 10], ['l', 20, 20, 27, 24]] },
    { d: [['p', 'M20 4 L25 15 L36 16 L28 24 L30 35 L20 29 L10 35 L12 24 L4 16 L15 15Z', F.haldi]] },
    { d: [['e', 12, 31, 11, 8, F.raat], ['e', 29, 27, 11, 8, F.raat], ['p', 'M17 30 V9 L34 5 V26']] },
    { d: [['r', 5, 8, 30, 24, F.kesar], ['p', 'M16 14 L26 20 L16 26Z', F.doodh]] },
    { d: [['p', 'M10 33 L14 6'], ['p', 'M23 33 L27 6'], ['l', 6, 15, 33, 15], ['l', 5, 25, 32, 25]] },
    { d: [['p', 'M6 16 L22 10 V30 L6 24Z', F.neel], ['p', 'M22 10 Q34 7 34 20 Q34 33 22 30Z', F.haldi], ['l', 11, 26, 13, 35]] }
  ];

  const ok = !!window.rough;
  if (!ok) document.documentElement.classList.add('rough-off');
  function el(tag, attrs) { const n = document.createElementNS(NS, tag); for (const k in attrs) n.setAttribute(k, attrs[k]); return n; }

  function shapes(svg, list, o) {
    if (!ok) return;
    const rc = window.rough.svg(svg), sw = (o && o.width) || 1.5, parent = (o && o.parent) || svg;
    list.forEach((s, i) => {
      const base = { stroke: INK, strokeWidth: sw, roughness: (o && o.rough) || 0.9, bowing: 1.2, seed: i + 7 };
      const fill = f => f ? Object.assign({}, base, { fill: f, fillStyle: 'solid' }) : base;
      let n;
      if (s[0] === 'p') n = rc.path(s[1], fill(s[2]));
      else if (s[0] === 'c') n = rc.circle(s[1], s[2], s[3], fill(s[4]));
      else if (s[0] === 'e') n = rc.ellipse(s[1], s[2], s[3], s[4], fill(s[5]));
      else if (s[0] === 'r') n = rc.rectangle(s[1], s[2], s[3], s[4], fill(s[5]));
      else if (s[0] === 'l') n = rc.line(s[1], s[2], s[3], s[4], base);
      else if (s[0] === 'w') n = rc.line(s[1], s[2], s[3], s[4], Object.assign({}, base, { stroke: '#fff', strokeWidth: sw * 1.4 }));
      else if (s[0] === 'g') n = rc.line(s[1], s[2], s[3], s[4], Object.assign({}, base, { stroke: '#2f6b3a', strokeWidth: sw * 2.4 }));
      else if (s[0] === 'x') n = rc.line(s[1], s[2], s[3], s[4], Object.assign({}, base, { stroke: '#a3241f', strokeWidth: sw * 2.4 }));
      else if (s[0] === 's') n = rc.path(s[1], Object.assign({}, base, { stroke: s[2], strokeWidth: 2.8 }));
      else if (s[0] === 't') { n = el('text', { x: s[2], y: s[3], 'font-size': s[4], 'text-anchor': 'middle', fill: s[5] || INK, 'font-family': 'Kalam, Mukta, sans-serif', 'font-weight': 700 }); n.textContent = s[1]; }
      if (n) parent.appendChild(n);
    });
  }
  function make(def, vb, o) {
    const svg = el('svg', { viewBox: `0 0 ${vb[0]} ${vb[1]}`, 'aria-hidden': 'true', focusable: 'false' });
    shapes(svg, def, o);
    return svg;
  }
  function art(name) {
    const a = ART[name];
    return Array.isArray(a) ? make(a, [100, 80]) : make(a.d, a.vb);
  }
  function heaps(colors) {
    const x = [2, 25, 48, 71];
    return make(colors.map((c, i) => ['p', `M${x[i]} 62 Q${x[i] + 7} ${26 - (i % 2) * 8} ${x[i] + 14} ${24 - (i % 2) * 8} Q${x[i] + 21} ${28 - (i % 2) * 8} ${x[i] + 28} 62Z`, c]).concat([['l', 0, 64, 100, 64]]), [100, 72]);
  }

  /* pencil outline that follows an element's size */
  const seen = new WeakMap();
  const ro = window.ResizeObserver ? new ResizeObserver(es => es.forEach(e => outline(e.target))) : null;
  function outline(box) {
    const svg = seen.get(box), w = box.offsetWidth, h = box.offsetHeight;
    if (!svg || !w || !h || (svg._w === w && svg._h === h)) return;
    svg._w = w; svg._h = h;
    svg.replaceChildren();
    svg.setAttribute('viewBox', `0 0 ${w} ${h}`);
    const r = Math.min(svg._r, h / 2, w / 2), a = 1.5, W = w - 1.5, H = h - 1.5;
    svg.appendChild(window.rough.svg(svg).path(`M${a + r} ${a} H${W - r} Q${W} ${a} ${W} ${a + r} V${H - r} Q${W} ${H} ${W - r} ${H} H${a + r} Q${a} ${H} ${a} ${H - r} V${a + r} Q${a} ${a} ${a + r} ${a}Z`, { stroke: 'currentColor', strokeWidth: svg._s, roughness: 1.1, bowing: 0.7, seed: svg._seed }));
  }
  function frame(box, o) {
    if (!ok) return;
    const svg = el('svg', { class: 'frame', 'aria-hidden': 'true' });
    svg._r = (o && o.r) || 14; svg._s = (o && o.width) || 1.6; svg._seed = (o && o.seed) || 1;
    box.appendChild(svg); seen.set(box, svg);
    if (ro) ro.observe(box); else requestAnimationFrame(() => outline(box));
  }

  /* mortar and pestle; the paste rises with each answer */
  function mortar(svg, level) {
    svg.replaceChildren();
    const pestle = el('g', { class: 'pestle' });
    shapes(svg, [['e', 78, 46, 112, 26, '#7e3519']], { width: 1.8 });
    if (level > 0) {
      const w = 62 + 40 * level;
      shapes(svg, [['e', 78, 51 - 6 * level, w, 10 + 9 * level, level > 0.66 ? '#e4892e' : level > 0.33 ? '#c9b13c' : '#8fae4a']], { width: 1.2 });
    }
    svg.appendChild(pestle);
    shapes(svg, [['p', 'M84 52 L122 4 Q134 -2 138 10 L98 56 Q88 60 84 52Z', '#cf7a45']], { width: 1.8, parent: pestle });
    shapes(svg, [['p', 'M22 47 Q50 62 78 61 Q108 62 134 47 Q132 88 102 100 H54 Q26 88 22 47Z', F.mitti], ['p', 'M52 100 H104 L110 114 H46Z', F.mitti], ['p', 'M36 72 Q56 82 78 81 Q102 82 121 72']], { width: 1.8 });
    return pestle;
  }

  /* phone on a stand; the screen fills with each answer */
  function stand(svg, level) {
    svg.replaceChildren();
    const top = el('g', { class: 'pestle' }), h = 62 * level;
    shapes(svg, [['l', 80, 78, 52, 116], ['l', 80, 78, 108, 116], ['l', 80, 78, 80, 114]], { width: 2.6 });
    svg.appendChild(top);
    shapes(top, [['r', 56, 4, 48, 76, F.neel], ['r', 60, 10, 40, 64, F.doodh]], { width: 1.8, parent: top });
    if (h > 3) shapes(top, [['p', `M61 ${73 - h} Q70 ${70 - h} 80 ${73 - h} T99 ${73 - h} V73 H61Z`, level > 0.66 ? F.kesar : level > 0.33 ? F.haldi : F.neem]], { width: 1.2, parent: top });
    return top;
  }

  window.Sketch = { art, heaps, frame, mortar, make, stand, jars: JARS, jar: (i, plain) => make((plain ? DOODLES : JARS)[i].d, [40, 40], { width: 1.7 }), has: n => !!ART[n] };
})();
