// What each microphone on a bud is for, in the order they light up in scene 4.
export const microphones = ['1', '2', '3'];

// The parts named in scene 7, by their names in inside.js.
export const parts = { disc: 'Touch control', board: 'Circuit board', battery: 'Battery', driver: 'Speaker', tip: 'Ear tip', antenna: 'Antenna', ear: 'Microphone', street: 'Microphone', voice: 'Microphone', contacts: 'Charging contacts' };

// The words of each scene, in order. One entry is one screen of the story. `show` is when the words are on screen, in
// scenes: they step aside while a hand needs that side. `rest` is the moment to show to people who asked for less motion.
// `length` is how much scrolling the scene takes. Most take 1.
export const scenes = [
  {
    id: 'catch', show: [0, 0.86], rest: 0.7,
    title: 'SpaceBuds Pro',
    text: 'Noise cancelling earbuds from oraimo, with up to 32 hours of battery between the buds and the case.',
  },
  {
    id: 'flick', show: [1.76, 2.14], rest: 2,
    title: 'Two buds, one capsule',
    text: 'A clear shell around a chrome capsule. One flick and both buds are out.',
  },
  {
    id: 'quiet', show: [2.74, 3.1], rest: 2.98,
    title: 'One press and the street is gone',
    text: 'Noise cancelling takes up to 50 dB off the world around you, and adapts as the noise changes.',
  },
  {
    id: 'call', show: [3.42, 4.1], rest: 3.95,
    title: 'Six microphones, three in each ear',
    text: 'On a call, AI noise cancelling uses them to pick your voice out of the street. The other person hears you, not the traffic.',
    list: ['Hears your voice', 'Hears the street', 'Hears inside your ear'],
  },
  {
    id: 'spin', show: [5.3, 5.9], rest: 5.6, length: 1.7,
    title: 'Give it a spin',
    text: 'Drag the case to see every side. The shell is clear all the way round.',
  },
  {
    id: 'charge', show: [6.5, 7.15], rest: 6.95, length: 1.3,
    title: '25 more hours in the case',
    text: 'Up to 7 hours in your ears, then 25 more from the case. With noise cancelling on, it is 5 and 18. Charges over USB-C.',
  },
  {
    id: 'inside', show: [7.74, 8.24], rest: 8, length: 1.55,
    title: 'All of this fits in your ear',
    text: 'Our own model of the parts an earbud like this needs. The real layout may differ.',
  },
  {
    id: 'splash', show: [9.0, 9.62], rest: 9.3, length: 1.5,
    title: 'It can take a splash',
    text: 'The earbuds are rated IP54 against dust and splashes. The case is not, so keep it dry.',
  },
  {
    id: 'capsule', show: [10.66, 11.4], rest: 11.0, length: 1.6,
    title: 'Built like a space capsule',
    text: 'That was oraimo’s idea for it: a metal core, floating inside a clear shell.',
  },
  {
    id: 'box', show: [12.42, 13.05], rest: 12.9, length: 1.4,
    title: '₦129,000',
    text: 'The price in oraimo’s Nigerian store on 23 December 2026. Check it there before you buy.',
    link: ['See them at oraimo', 'https://ng.oraimo.com/product/oraimo-spacebuds-pro-50db-anc-noise-cancelling-earbuds-sound360-spatial-audio'],
  },  {
    id: 'yours', show: [13.58, 14.44], rest: 14.05, length: 1.8, paint: ['Case', 'Buds'],
    title: 'Make it yours',
    text: 'Pick a finish and the whole story wears it. These colours are ours, not oraimo’s.',
  },
  {
    id: 'made', show: [15.02, 16], rest: 15.5, length: 0.8, again: 'Watch it again',
    title: 'Made by PlayzAe',
    text: 'A fan-made story about a real product. oraimo did not ask for it or pay for it.',
    link: ['More pages by me', 'https://playzae.github.io/landing-page-showcase/'],
  },
];
