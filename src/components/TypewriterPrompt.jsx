import { useEffect, useState } from 'react';

const PHRASES = ["Hi, welcome!", "Let's scroll to explore!", 'Scroll for more content!'];

export function TypewriterPrompt() {
  const [phraseIdx, setPhraseIdx] = useState(0);
  const [charCount, setCharCount] = useState(0);
  const [isDeleting, setIsDeleting] = useState(false);

  useEffect(() => {
    const current = PHRASES[phraseIdx];
    let delay = isDeleting ? 36 : 64;

    if (!isDeleting && charCount === current.length) {
      delay = 1650;
    } else if (isDeleting && charCount === 0) {
      delay = 320;
    }

    const timer = setTimeout(() => {
      if (!isDeleting) {
        if (charCount < current.length) {
          setCharCount((c) => c + 1);
        } else {
          setIsDeleting(true);
        }
      } else if (charCount > 0) {
        setCharCount((c) => c - 1);
      } else {
        setIsDeleting(false);
        setPhraseIdx((idx) => (idx + 1) % PHRASES.length);
      }
    }, delay);

    return () => clearTimeout(timer);
  }, [charCount, isDeleting, phraseIdx]);

  return (
    <span className="t-mono typewriter-prompt">
      <span>{PHRASES[phraseIdx].slice(0, charCount)}</span>
      <span className="typewriter-cursor" aria-hidden="true">
        |
      </span>
    </span>
  );
}
