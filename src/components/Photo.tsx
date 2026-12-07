import { useState } from 'react';

/**
 * A 4:5 photo slot. Loads public/photos/<file> when it exists; until then it's the
 * brand placeholder (rule-soft block, PHOTO — 4:5). Never a generated person.
 */
export function Photo({ file, alt }: { file?: string; alt: string }) {
  const [failed, setFailed] = useState(!file);
  if (failed || !file) {
    return (
      <div className="kd-photo" role="img" aria-label={`Photo to come: ${alt}`}>
        <span className="kd-label kd-label-muted">Photo — 4:5</span>
      </div>
    );
  }
  return <img className="photo-img" src={`./photos/${file}`} alt={alt} onError={() => setFailed(true)} />;
}
