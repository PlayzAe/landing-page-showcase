import { finishes } from '../finish.js';

// One row of finishes for one part. Used in the bar at the top and in the last scene.
export default function Swatches({ name, value, onPick }) {
  return (
    <div className="swatches" role="radiogroup" aria-label={name}>
      <p>{name}<span>{finishes[value][0]}</span></p>
      <div>
        {finishes.map(([finish, hex], i) => (
          <button key={finish} type="button" role="radio" aria-checked={i === value} aria-label={finish} title={finish} style={{ '--metal': hex }} onClick={() => onPick(i)} />
        ))}
      </div>
    </div>
  );
}
