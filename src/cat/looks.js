// The parts list for cats. Names are what the player reads.
export const COLORS = {
  charcoal: ['#3a363f', '#1b191f', '#5a5560'], black: ['#242127', '#0f0e11', '#3a363d'], blue: ['#6d747f', '#434955', '#99a0a9'], silver: ['#a3a4a6', '#34343a', '#dcdcda'], white: ['#efe6da', '#cfc4b6', '#fbf6ee'],
  cream: ['#e2c6a2', '#c39a6c', '#f4e6d0'], orange: ['#d08544', '#a1501f', '#f0c491'], brown: ['#8a6a4b', '#35261c', '#cbae88'], chocolate: ['#5b3a2b', '#2e1b14', '#8c6650'], lilac: ['#b7a6a4', '#83706f', '#ddd0cc'] };
export const COLOR_NAMES = { charcoal: 'Charcoal', black: 'Black', blue: 'Blue', silver: 'Silver', white: 'White', cream: 'Cream', orange: 'Orange', brown: 'Brown', chocolate: 'Chocolate', lilac: 'Lilac' };
export const EYES = { amber: ['#f6cb3f', '#c28a1c'], copper: ['#e8903a', '#97430f'], hazel: ['#cbb850', '#74802e'], green: ['#a9c84c', '#4d7f2e'], aqua: ['#7fd8c4', '#22837c'], blue: ['#86c4ea', '#2f6dac'], violet: ['#b7a0e6', '#6448a8'] };
export const PATTERNS = { solid: 'Solid', tabby: 'Tabby', spotted: 'Spotted', patches: 'Patches', points: 'Points' };
export const MARKS = { muzzle: 'Muzzle', bib: 'Bib', belly: 'Belly', tailTip: 'Tail tip', half: 'Half white' };
export const SOCKS = { 0: 'None', 27: 'Socks', 70: 'Long socks' };
export const TAILS = { long: 'Long', fluffy: 'Fluffy', kinked: 'Kinked', bob: 'Bobtail' };
// torn ears: [height, how far out, side, size] in the drawing's dots; side -1 = the cat's left
export const EARS = { nickL: ['Left nick', [36, 57, -1, 5.5]], nickR: ['Right nick', [44, 58, 1, 6.5]], tipL: ['Clipped left tip', [12, 50, -1, 11]], tornR: ['Torn right tip', [17, 54, 1, 8.5]] };
// scars: [x, y, side, half length] + [direction x, y, width, 1 = drawn from the front]
export const SCARS = {
  eye: ['Eye', [[[25, 93, -1, 18], [.18, 1, 1.5, 1]]]], nose: ['Nose', [[[1, 107, 0, 8.5], [1, .42, 1.25, 1]]]],
  cheek: ['Cheek', [[[219, 106, 1, 12], [.75, .66, 1.3, 0]], [[226, 100, 1, 13], [.75, .66, 1.3, 0]]]],
  shoulder: ['Shoulder', [[[338, 196, -1, 19], [.42, .9, 1.5, 0]], [[350, 192, -1, 22], [.42, .9, 1.7, 0]], [[362, 192, -1, 18], [.42, .9, 1.5, 0]]]],
  hip: ['Hip', [[[618, 212, 1, 30], [.86, -.5, 1.9, 0]]]] };
export const COLLARS = { none: null, russet: '#84443a', navy: '#33476f', green: '#3d6b4a', yellow: '#d6a436', pink: '#cf7391', black: '#2b292e' };
export const COLLAR_NAMES = { none: 'No collar', russet: 'Russet', navy: 'Navy', green: 'Green', yellow: 'Yellow', pink: 'Pink', black: 'Black' };
export const DEFAULT = { color: 'charcoal', pattern: 'solid', marks: { muzzle: 1, bib: 1, belly: 1, tailTip: 1, half: 0 }, socks: 27, eyes: 'amber', eyesR: null, tail: 'long', ears: [], scars: [], collar: 'russet', seed: 1 };
