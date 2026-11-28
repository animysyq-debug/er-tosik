// engine/styles.js — colour moods + switchable visual styles.
// A MOOD is the lighting situation of a location (day, dusk, night, storm, interiors, void).
// A STYLE re-grades every mood (palette overrides + a lift/gamma/gain colour grade on the final frame + post settings).
// grade: contrast (around mid-grey), sat (saturation), lift/gamma/gain per RGB channel (lift tints shadows, gain tints highlights).
// Scenes must take colours from mood()/S() so a style switch re-themes the whole video.

export const BASE_MOODS = {
  day:          { sky: ['#8fb0d8', '#cfdcea', '#efe3d2'], ambient: '#6f7d96', key: '#fff3dc', rim: '#fff1d6', wall: '#8d8496', floor: '#5f5866', dark: '#2f2a36', practical: '#ffe2a8', grass: '#4f8a55', road: '#5d5a66', fog: '#dfe4f0' },
  golden:       { sky: ['#6b5a8e', '#e89a6a', '#f9d49c'], ambient: '#4a3a50', key: '#ffcf8f', rim: '#ffc68a', wall: '#5a3a34', floor: '#45302a', dark: '#2a1814', practical: '#ffe7b0', grass: '#4d6b3c', road: '#4a3c40', fog: '#f0c49a' },
  dusk:         { sky: ['#3d3360', '#8a5a86', '#e8956b', '#f7cf98'], ambient: '#3b2b3d', key: '#ffc68a', rim: '#ffc68a', wall: '#4a3646', floor: '#3d2c38', dark: '#231a27', practical: '#ffd59a', grass: '#3d5a48', road: '#3a3040', fog: '#c08a8a' },
  night:        { sky: ['#0b1028', '#1d2550', '#3a3570'], ambient: '#1e2444', key: '#c9d4ff', rim: '#a9b8ff', wall: '#262a46', floor: '#1b1e33', dark: '#0f1122', practical: '#ffb860', grass: '#22433a', road: '#24263a', fog: '#3a4270' },
  storm:        { sky: ['#141a33', '#2a3358', '#3d4670'], ambient: '#232a48', key: '#dfe6ff', rim: '#cfd9ff', wall: '#2b3150', floor: '#1c2238', dark: '#0d1020', practical: '#bcd0ff', grass: '#25483e', road: '#232838', fog: '#4a5580' },
  interiorWarm: { sky: ['#c98a74', '#f2b585', '#f7cf98'], ambient: '#4a3646', key: '#ffd59a', rim: '#ffcf8f', wall: '#4f3a40', floor: '#3a2a2e', dark: '#21171c', practical: '#ffd28a', grass: '#3d5a48', road: '#3a3040', fog: '#a87a70' },
  interiorCool: { sky: ['#2a3560', '#5a6aa0'], ambient: '#2a2c48', key: '#cbd6ff', rim: '#b8c6ff', wall: '#2e3150', floor: '#22243a', dark: '#121426', practical: '#9fe0ff', grass: '#22433a', road: '#24263a', fog: '#4a5080' },
  void:         { sky: ['#0a0e1a', '#121a2e'], ambient: '#151c30', key: '#ffffff', rim: '#8fb8e8', wall: '#121a2e', floor: '#0d1322', dark: '#070a12', practical: '#ffd47e', grass: '#1d3a33', road: '#151a28', fog: '#1d2740' },
};

// ZHUMBAQ channel moods (Kazakh myth / horror). Mode 1 «ТҮНГІ КӨЛЕҢКЕ» = fire | moon | fog | under,
// Mode 2 «ЕЖЕЛГІ АҢЫЗ» = rock (petroglyphs), Mode 3 «ШЫНДЫҚ» = paper (engraving).
Object.assign(BASE_MOODS, {
  fire:  { sky: ['#FFE1A0', '#F39A3E', '#B8361A', '#4A0D0C', '#140305'], ambient: '#4A0D0C', key: '#F39A3E', rim: '#F39A3E', wall: '#4A0D0C', floor: '#140305', dark: '#0A0405', practical: '#FFE1A0', grass: '#140305', road: '#140305', fog: '#B8361A', ink: '#0A0405', eye: '#FF3D2A' },
  moon:  { sky: ['#F2F6FB', '#5B78A4', '#1A2846', '#05080F'], ambient: '#1A2846', key: '#F2F6FB', rim: '#9FB4D6', wall: '#1A2846', floor: '#05080F', dark: '#05080F', practical: '#F39A3E', grass: '#05080F', road: '#05080F', fog: '#5B78A4', ink: '#0A0405', eye: '#FF3D2A' },
  fog:   { sky: ['#6F9690', '#1D3B3E', '#05090C'], ambient: '#1D3B3E', key: '#A9C9C2', rim: '#8FB8AE', wall: '#1D3B3E', floor: '#05090C', dark: '#05090C', practical: '#F39A3E', grass: '#05090C', road: '#05090C', fog: '#6F9690', ink: '#0A0405', eye: '#FF3D2A' },
  under: { sky: ['#B8361A', '#4A0D0C', '#1a0406', '#050102'], ambient: '#2a0608', key: '#FF5A2A', rim: '#E0482A', wall: '#2a0608', floor: '#050102', dark: '#050102', practical: '#FF3D2A', grass: '#050102', road: '#050102', fog: '#6a1410', ink: '#0A0405', eye: '#FF3D2A' },
  rock:  { sky: ['#4a3424', '#3a281c', '#2a1c14'], ambient: '#3a281c', key: '#E8AD6A', rim: '#E8AD6A', wall: '#3a281c', floor: '#2a1c14', dark: '#1a110b', practical: '#E8AD6A', grass: '#2a1c14', road: '#2a1c14', fog: '#5a4030', ink: '#E8AD6A', eye: '#C4472C' },
  paper: { sky: ['#EBE0C6', '#E3D5B5'], ambient: '#d8c9a6', key: '#1D1712', rim: '#1D1712', wall: '#EBE0C6', floor: '#d8c9a6', dark: '#1D1712', practical: '#A3161B', grass: '#1D1712', road: '#1D1712', fog: '#cdbd98', ink: '#1D1712', eye: '#A3161B' },
});

const UI = { card: 'rgba(18,28,48,.94)', cardLine: 'rgba(150,180,230,.25)', text: '#9fb6d8', sub: '#6f84a6', accent: '#ff6f61', gold: '#ffd47e', cream: '#fff1dc', blueprint: '#8fb8e8', bpBg: '#0b1324', good: '#5fd39a' };

export const STYLES = {
  dusk: {
    name: 'Cinematic Dusk', desc: 'Reference look: mauve-purple shadows, amber key light, cream rim light, soft grain, 2:1 letterbox.',
    ink: '#0e0b12', inkFar: '#2b2333', feature: '#f4efe6', rimWidth: 4, ui: UI,
    grade: { contrast: 1.0, sat: 1.0, lift: [0, 0, 0], gamma: [1, 1, 1], gain: [1, 1, 1], vignette: 0.55, grain: 0.055, bloom: 0.55 },
    moods: {},
  },
  midnight: {
    name: 'Midnight Blue', desc: 'Cold navy world, blue-white rim light, sodium-orange practical lights, rain-friendly, higher contrast.',
    ink: '#0a0c16', inkFar: '#232a40', feature: '#eef3ff', rimWidth: 4, ui: { ...UI, accent: '#ff8a5c', gold: '#ffc66e' },
    grade: { contrast: 1.06, sat: 0.8, lift: [0.0, 0.025, 0.09], gamma: [0.92, 0.98, 1.08], gain: [0.84, 0.95, 1.15], vignette: 0.65, grain: 0.06, bloom: 0.7 },
    moods: { dusk: { sky: ['#141a3a', '#2c3470', '#5a5aa0', '#c08aa0'], key: '#d8dcff', rim: '#b8c8ff', wall: '#2a2c4a', floor: '#1e2036' }, golden: { rim: '#ffd6a8' }, interiorWarm: { wall: '#3a3448', sky: ['#5a5a90', '#c09ab0'] } },
  },
  golden: {
    name: 'Golden Hour', desc: 'Warm orange-and-teal daylight, big sun glows, brighter mid-tones, warm cream rim light.',
    ink: '#120c0a', inkFar: '#3a2a26', feature: '#fff6e6', rimWidth: 4.5, ui: { ...UI, card: 'rgba(30,26,40,.92)', accent: '#ff7a4a' },
    grade: { contrast: 1.04, sat: 1.18, lift: [0.035, 0.015, 0.0], gamma: [1.1, 1.04, 0.94], gain: [1.12, 1.02, 0.8], vignette: 0.45, grain: 0.045, bloom: 0.75 },
    moods: { night: { sky: ['#14183a', '#2e2c5a', '#6a4a6a'], rim: '#ffcf9a' }, dusk: { sky: ['#4a3a6a', '#d0786a', '#f2a46a', '#fbd8a0'] } },
  },
  neon: {
    name: 'Neon Noir', desc: 'Deep blacks, magenta + teal two-tone rim lights, glowing signage, strong bloom, cool shadows.',
    ink: '#07060c', inkFar: '#1e1830', feature: '#f6f0ff', rimWidth: 4, ui: { ...UI, card: 'rgba(14,10,28,.94)', cardLine: 'rgba(200,120,255,.3)', text: '#c9a8ff', accent: '#ff4fa3', gold: '#5ff2e8', blueprint: '#7fe8ff' },
    grade: { contrast: 1.15, sat: 1.4, lift: [0.01, 0.0, 0.04], gamma: [1.0, 0.9, 1.06], gain: [1.12, 0.86, 1.18], vignette: 0.7, grain: 0.06, bloom: 0.9 },
    moods: { dusk: { sky: ['#120a2a', '#3a1a5a', '#a03a8a', '#ff7a9a'], rim: '#ff6ac8', key: '#ff8ad0', practical: '#5ff2e8' }, night: { sky: ['#06061a', '#140f3a', '#2a1a5a'], rim: '#5ff2e8', practical: '#ff4fa3' }, interiorWarm: { rim: '#ff7ab8', practical: '#5ff2e8', wall: '#2a1e3a' }, day: { rim: '#7ff0ff' } },
  },
  storybook: {
    name: 'Soft Storybook', desc: 'Lighter pastel palette, lower contrast, lavender shadows, gentle paper grain — friendlier, family tone.',
    ink: '#1a1622', inkFar: '#4a4258', feature: '#fffaf0', rimWidth: 5, ui: { ...UI, card: 'rgba(40,36,60,.9)', accent: '#ff8a7a', gold: '#ffd98a' },
    grade: { contrast: 0.92, sat: 0.92, lift: [0.07, 0.055, 0.085], gamma: [1.12, 1.1, 1.06], gain: [1.06, 1.03, 0.98], vignette: 0.3, grain: 0.07, bloom: 0.45 },
    moods: { night: { sky: ['#2a2f5a', '#4a4f80', '#6a6aa0'], wall: '#3e4266' }, dusk: { sky: ['#6a5a90', '#c08aa8', '#f2b0a0', '#fbe0b8'] } },
  },
};
STYLES.zhumbaq = {
  name: 'ZHUMBAQ shadow theatre', desc: 'Channel style: black #0A0405 silhouettes with thin coloured rim light, fire/moon/fog gradients, petroglyph rock and old-engraving paper modes, grain + vignette.',
  ink: '#0A0405', inkFar: '#1a0c0c', feature: '#ffffff', rimWidth: 3, ui: { ...UI, accent: '#FF3D2A', gold: '#E8AD6A', cream: '#EBE0C6', blueprint: '#E8AD6A', red: '#A3161B' },
  grade: { contrast: 1.04, sat: 1.0, lift: [0.004, 0, 0], gamma: [1, 1, 1], gain: [1, 1, 1], vignette: 0.6, grain: 0.075, bloom: 0.4 },
  moods: {},
};
export const STYLE_IDS = Object.keys(STYLES);
