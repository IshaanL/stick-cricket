import { useState, useEffect } from 'react';

function useFrameAnimation(frames, fps = 12, loop = true, maxFrame = null, resetKey = 0) {
  const [frameIndex, setFrameIndex] = useState(0);

  // Reset frameIndex whenever resetKey changes
  useEffect(() => {
    setFrameIndex(0);
  }, [resetKey]);

  // Set default maxFrame to last index
  const lastFrame = maxFrame !== null ? maxFrame : frames.length - 1;

  useEffect(() => {
    if (frames.length === 0) return; // prevent error if empty frames

    const interval = setInterval(() => {
      setFrameIndex(prev => {
        const next = prev + 1;
        if (next > lastFrame) return loop ? 0 : prev;
        return next;
      });
    }, 1000 / fps);

    return () => clearInterval(interval);
  }, [frames, fps, loop, lastFrame]);

  return [frames[frameIndex], frameIndex];
}

export default useFrameAnimation;
