// The finishes a visitor can give the case and the buds. Ours, not oraimo's: they sell it in grey.
export const finishes = [
  ['Silver', '#c9ced0'], ['Graphite', '#3b4145'], ['Gold', '#dca640'], ['Copper', '#c9683a'],
  ['Ruby', '#b3202e'], ['Cobalt', '#2857b8'], ['Lagoon', '#1f8f96'], ['Palm', '#3a8a45'],
];
const linear = (hex) => [1, 3, 5].map((i) => { const c = parseInt(hex.slice(i, i + 2), 16) / 255; return c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4; });
const bare = linear(finishes[0][1]);
// How much stronger or weaker each colour channel of the bare metal gets. For silver nothing changes.
export const tint = (i) => linear(finishes[i][1]).map((c, k) => c / bare[k]);
