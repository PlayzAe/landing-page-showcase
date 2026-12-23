// After Feather's drawings (MIT, feathericons.com).
const Icon = ({ d }) => (
  <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d={d} /></svg>
);
export const icons = Object.fromEntries(Object.entries({
  play: 'M7 4v16l13-8z', pause: 'M8 5v14M16 5v14',
  loud: 'M4 9v6h4l5 4V5L8 9zM16.5 9a4.5 4.5 0 0 1 0 6M19 6.500a8.5 8.5 0 0 1 0 11', silent: 'M4 9v6h4l5 4V5L8 9zM17 9.500l5 5M22 9.500l-5 5',
  day: 'M12 8a4 4 0 1 0 0 8 4 4 0 0 0 0-8zM12 2v2M12 20v2M4.9 4.900l1.4 1.400M17.7 17.700l1.4 1.400M2 12h2M20 12h2M4.9 19.100l1.4-1.400M17.7 6.300l1.4-1.4',
  night: 'M20.5 14.300A8.5 8.5 0 1 1 9.7 3.500a6.8 6.8 0 0 0 10.8 10.800z',
}).map(([name, d]) => [name, <Icon key={name} d={d} />]));
