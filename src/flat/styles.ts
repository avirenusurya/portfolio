// Five ways to print the same street. Colours are listed by what they are used for.
export type RGB = [number, number, number];
const names = 'far1 far2 far3 farWin wallA wallB wallC wallD wallE trim dark metal metalL wood glass warm green yellow red paper leaf leaf2 trunk pave paveL road mark line coat trouser boot hair skin scarf bag cat catW cloth1 cloth2 cloth3 fore'.split(' ');
export type Role = string;
const hex = (list: string) => Object.fromEntries(list.trim().split(/\s+/).map((h, i) => [names[i], [0, 2, 4].map((o) => parseInt(h.slice(o, o + 2), 16)) as RGB]));
/** Ink styles do not store colours. They store how much of each of three inks to print, from 0 to 9. */
const inks = (list: string) => Object.fromEntries(list.trim().split(/\s+/).map((h, i) => [names[i], [...h].map((d) => Math.round((+d / 9) * 255)) as RGB]));

const hex2 = (o: Record<string, string>) => Object.fromEntries(Object.entries(o).map(([k, h]) => [k, [0, 2, 4].map((i) => parseInt(h.slice(i, i + 2), 16)) as RGB]));
const inks2 = (o: Record<string, string>) => Object.fromEntries(Object.entries(o).map(([k, h]) => [k, [...h].map((d) => Math.round((+d / 9) * 255)) as RGB]));

export type Style = {
  id: number; key: string; name: string; pal: Record<Role, RGB>; shade: (c: RGB) => RGB; sun: [number, number]; line: number; wob: number; ink: boolean; drop: number; pixel: boolean; fps: number; rain: number; lamp: number;
  season: 'spring' | 'autumn' | 'summer' | 'rain' | 'winter';
  /** How strongly lamps and windows glow, the sky colour caught in the glass, and the colour of direct sun on walls. */
  glow: number; sheen: string; sunlit: string;
  /** Where the water or road starts below the pavement. */
  edge: number;
  weather: 'petals' | 'leaves' | 'seeds' | 'rain' | 'snow';
};
const mul = (a: number, b: number, c: number) => (v: RGB): RGB => [v[0] * a, v[1] * b, v[2] * c];
const add = (a: number, b: number, c: number) => (v: RGB): RGB => [Math.min(255, v[0] + a), Math.min(255, v[1] + b), Math.min(255, v[2] + c)];

export const STYLES: Style[] = [
  { id: 0, key: 'cel', name: 'Blossom dusk', season: 'spring', glow: 0.8, sheen: '255,140,128', sunlit: 'rgba(255,128,96,.26)', edge: 82, sun: [5, 5], line: 2.2, wob: 0, ink: false, drop: 0, pixel: false, fps: 0, rain: 0, lamp: 0.7, weather: 'petals', shade: mul(0.66, 0.6, 0.8),
    pal: { ...hex('a4567f 74467f 4d3873 ffd694 6a6aa6 b9a2b4 a85d68 a06b98 5c80ac cdb2bd 1d1838 6f6f98 bdbad2 80504f 302f63 ffd27a b9f45e ffe37c ff4a3d fff3dc 3a6a60 6b9c66 4c3549 8d7fa6 c0abc2 3a3a78 e4cabb 17122f c99158 3b3459 5d3131 231a35 f1bd95 e8303a 7d4830 f2a352 fff0d8 efe0d0 de6570 72a9c0 130f2a'), ...hex2({ bloomO: 'ff9a3d', bloom: 'f08bb4', bloom2: 'ffc3d4', snow: 'ffffff' }) } },
  { id: 1, key: 'riso', name: 'Riso autumn', season: 'autumn', glow: 0.55, sheen: '', sunlit: '', edge: 53, sun: [5, 4], line: 0, wob: 1, ink: true, drop: 0, pixel: false, fps: 0, rain: 0, lamp: 0.9, weather: 'leaves', shade: add(26, 84, 0),
    pal: { ...inks('204 315 240 009 462 130 811 500 150 100 980 350 120 724 780 009 029 009 907 000 067 037 764 101 001 450 001 980 209 770 825 980 203 907 706 408 000 001 805 050 981'), ...inks2({ bloomO: '306', bloom: '608', bloom2: '209', snow: '000' }) } },
  { id: 2, key: 'summer', name: 'Painted summer', season: 'summer', glow: 0.16, sheen: '205,238,255', sunlit: 'rgba(255,240,190,.30)', edge: 82, sun: [7, 6], line: 0, wob: 1.4, ink: false, drop: 0, pixel: false, fps: 0, rain: 0, lamp: 0, weather: 'seeds', shade: mul(0.64, 0.7, 0.86),
    pal: { ...hex('a3cbdc 8fbcc4 86ad9c dff1ee 5b8ea6 ecd9b0 d8674c f1b45f 8ec3b4 fff6e2 2c3a4c 64838f cfdfe2 a9683f 4585a8 ffd98a b8f04a ffd44d e8483a fffaf0 3b8c56 8cc858 7b5540 e6d2ab f8ebcd 3da9b8 ffffff 3a5264 c8873f 3d5a78 7a4430 2b2a3c f0bb90 e2332f 7d4a2e f0993f fff4e0 fffaf0 ee7f72 5bb5c4 2f7a4c'), ...hex2({ bloomO: 'f7952f', bloom: 'ef5f8d', bloom2: 'ff9db5', snow: 'ffffff' }) } },
  { id: 3, key: 'pixel', name: 'Pixel rain', season: 'rain', glow: 1, sheen: '', sunlit: '', edge: 53, sun: [4, 4], line: 4, wob: 0, ink: false, drop: 0, pixel: true, fps: 24, rain: 1, lamp: 1.1, weather: 'rain', shade: mul(0.66, 0.62, 0.8),
    pal: { ...hex('3d3777 2f2a62 241f4c e8b060 50507c 7a7488 94504a 664c74 456086 a89cb4 14112a 54547a 9c9cbc 70483a 231f46 ffcf6e a5e85a ffe07a f0453c f6ead0 2f6048 62a054 42323c 5e587e 8a82a8 1f1b3c a89ab0 0f0c20 c08a52 38325f 542e2e 1d1628 e6ad84 e63a42 7a4630 ee9a48 fbeed2 e2d4c4 c85a64 5f96b0 0d0a1e'), ...hex2({ bloomO: 'f08c3a', bloom: '6f7ad0', bloom2: 'a9b4f2', snow: 'ffffff' }) } },
  { id: 4, key: 'paper', name: 'Paper winter', season: 'winter', glow: 0.95, sheen: '120,160,215', sunlit: '', edge: 53, sun: [4, 4], line: 0, wob: 0.9, ink: false, drop: 1, pixel: false, fps: 24, rain: 0, lamp: 0.85, weather: 'snow', shade: mul(0.84, 0.82, 0.86),
    pal: { ...hex('8fa3c8 6d84b0 4f6796 ffe0a0 43577f dcc6a4 b94c42 e2a474 5f8e90 f3e5ca 1d2438 4e5d7e c9d0da 8e5d46 263556 ffd984 b8e36c ffe08a f2644c fffaf0 3f6e5c 86ad6e 5d4239 c9d6ea eef4ff 5a7aa8 f3e5ca 1d2438 cf9450 3b4463 6d3d2d 2b2331 f0bf9a dc3a3a 804c31 ee9d4e fff4e0 f4e8d4 d86a5c 6ba3a8 1d3350'), ...hex2({ bloomO: 'ee8f3c', bloom: 'd9413c', bloom2: 'f6b04e', snow: 'f3f7ff' }) } },
];
