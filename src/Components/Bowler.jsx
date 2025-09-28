import React, { useEffect, useState } from 'react';
import useFrameAnimation from './useFrameAnimation';

// Load all frames
const bowlerFrames = Object.values(
  import.meta.glob('../assets/bowling/*.png', { eager: true })
).map(m => m.default).sort();

const batsmanFrames = Object.values(
  import.meta.glob('../assets/batting/*.png', { eager: true })
).map(m => m.default).sort();

const wicketNormalFrames = Object.values(
  import.meta.glob('../assets/wicket/*.png', { eager: true })
).map(m => m.default).sort();

const wicketFallFrames = Object.values(
  import.meta.glob('../assets/wicket_fall/*.png', { eager: true })
).map(m => m.default).sort();

const duckFrames = Object.values(
  import.meta.glob('../assets/duck/*.png', { eager: true })
).map(m => m.default).sort();

const hitFrames = Object.values(
  import.meta.glob('../assets/hit/*.png', { eager: true })
).map(m => m.default).sort();

export default function CricketScene() {
  const [batsmanReady, setBatsmanReady] = useState(false);
  const [result, setResult] = useState('');
  const [ballNumber, setBallNumber] = useState(0);
  const [score, setScore] = useState(0);
  const [bowlerDirection, setBowlerDirection] = useState('straight');
  const [isDuck, setIsDuck] = useState(false);
  const [hitActive, setHitActive] = useState(false);
  const [hitResetKey, setHitResetKey] = useState(0);

  const [playerActionTaken, setPlayerActionTaken] = useState(false);
  // Ball state
  const [ballActive, setBallActive] = useState(false);
  const [ballPosition, setBallPosition] = useState(0);

  // Bowler animation
  const [bowlerFrame, bowlerFrameIndex] = useFrameAnimation(
    bowlerFrames, 12, false, bowlerFrames.length - 1, ballNumber
  );

  // Batsman normal animation
  const [batsmanFrame] = useFrameAnimation(
    batsmanFrames, 12, false, batsmanFrames.length - 1, ballNumber
  );

  // Wicket animations
  const [wicketNormalFrame] = useFrameAnimation(
    wicketNormalFrames, 12, true, wicketNormalFrames.length - 1
  );
  const [wicketFallFrame] = useFrameAnimation(
    wicketFallFrames, 12, false, wicketFallFrames.length - 1, ballNumber
  );

  // Duck animation
  const [duckFrame] = useFrameAnimation(
    duckFrames, 12, false, duckFrames.length - 1, isDuck ? ballNumber : 0
  );

  // Hit animation
  const [hitFrame, hitFrameIndex] = useFrameAnimation(
    hitFrames, 12, false, hitFrames.length - 1, hitResetKey
  );

  // Determine wicket frame
  const wicketFrameToShow =
    result === 'Out' && bowlerFrameIndex > 30 ? wicketFallFrame : wicketNormalFrame;

  // Random bowler direction on each new ball
  useEffect(() => {
    const directions = ['left', 'right', 'straight'];
    setBowlerDirection(directions[Math.floor(Math.random() * 3)]);
  }, [ballNumber]);

  // Ball release at bowler frame 25
  useEffect(() => {
    if (bowlerFrameIndex === 26) {
      setBallActive(true);
      setBallPosition(0);

      let pos = 0;
      const interval = setInterval(() => {
        pos += 10;
        setBallPosition(pos);
        if (pos >= 100) {
          clearInterval(interval);
          setBallActive(false);
           if (!playerActionTaken) {
          setResult('Out');
        }
          // Only decide outcome if not already decided
          // if (!hitActive && !isDuck && !result) {
          //   setResult('Out');
          // }
        }
      }, 50);
    }
}, [bowlerFrameIndex, playerActionTaken]);

  // Handle key presses
  useEffect(() => {
    const handleKey = (e) => {
      if (!batsmanReady && !hitActive) {
        let batsmanDirection = null;

        if (e.key === 'ArrowLeft') batsmanDirection = 'left';
        if (e.key === 'ArrowRight') batsmanDirection = 'right';
        if (e.key === 'ArrowUp') batsmanDirection = 'straight';
        if (e.key === 'ArrowDown') {
          // Duck immediately
          setIsDuck(true);
          setBatsmanReady(true);
          setPlayerActionTaken(true);
          return;
        }

        if (batsmanDirection) {
          setBatsmanReady(true);
          setPlayerActionTaken(true); 
          // If batsman misses
          if (batsmanDirection !== bowlerDirection) {
            setResult('Out');
            setScore(0);
          } else {
            // Timing for scoring
            // if (bowlerFrameIndex >= 18 && bowlerFrameIndex < 26) {
            //   setResult('Out');
            //   setScore(0);
            // } else 
            if (bowlerFrameIndex >= 26 && bowlerFrameIndex <= 28) {
              // Hit 4
              setHitActive(true);
              setHitResetKey(prev => prev + 1);
              setTimeout(() => {
                setResult('4');
                setScore(prev => prev + 4);
              }, (hitFrames.length * (1000 / 12)) / 2);
              setTimeout(() => {
                setHitActive(false);
                setBatsmanReady(false);
                setIsDuck(false);
                setBallNumber(prev => prev + 1);
              }, hitFrames.length * (1000 / 12));
            } else if (bowlerFrameIndex > 28 && bowlerFrameIndex <= 30) {
              // Hit 6
              setHitActive(true);
              setHitResetKey(prev => prev + 1);
              setTimeout(() => {
                setResult('6');
                setScore(prev => prev + 6);
              }, (hitFrames.length * (1000 / 12)) / 2);
              setTimeout(() => {
                setHitActive(false);
                setBatsmanReady(false);
                setIsDuck(false);
                setBallNumber(prev => prev + 1);
              }, hitFrames.length * (1000 / 12));
            } else {
              setResult('Out');
              setScore(0);
            }
          }
        }
      }

      // Manual reset with spacebar
      if (e.key === ' ') {
        setBatsmanReady(false);
        setResult('');
        setBallNumber(prev => prev + 1);
        setIsDuck(false);
        setHitActive(false);
      }
    };

    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [batsmanReady, bowlerDirection, bowlerFrameIndex, isDuck, hitActive]);

  // Auto reset after bowler finishes
  useEffect(() => {
    if (bowlerFrameIndex === bowlerFrames.length - 1 && !hitActive) {
      setTimeout(() => {
        setBatsmanReady(false);
        setResult('');
        setBallNumber(prev => prev + 1);
        setIsDuck(false);
      }, 1000);
    }
  }, [bowlerFrameIndex, hitActive]);

   return (
  <div
    style={{
      width: '100vw',
      height: '100vh',
      position: 'relative',
      background: 'linear-gradient(to top, #3b5998, #5ec8f2)', // sky
      overflow: 'hidden',
    }}
  >
    {/* Ground */}
    <div
      style={{
        position: 'absolute',
        bottom: 0,
        width: '100%',
        height: '60%',
        background: 'radial-gradient(circle, #3b9d46 0%, #2b6e30 100%)',
      }}
    />

    {/* Stands */}
    <div
      style={{
        position: 'absolute',
        bottom: '60%',
        width: '100%',
        height: '20%',
        background: '#333',
        overflow: 'hidden',
      }}
    >
      {/* Spectators as small circles */}
      <div
        style={{
          position: 'absolute',
          top: 0,
          left: 0,
          width: '100%',
          height: '100%',
          backgroundColor: 'transparent',
          boxShadow: Array.from({ length: 300 }, () => {
            const x = Math.random() * 100; // percentage
            const y = Math.random() * 100; // percentage
            const colors = ['#f00', '#0f0', '#00f', '#ff0', '#0ff', '#ffa500', '#ff69b4'];
            const color = colors[Math.floor(Math.random() * colors.length)];
            return `${x}% ${y}% 0 2px ${color}`;
          }).join(','),
        }}
      />
    </div>

    {/* Floodlights */}
    <div
      style={{
        position: 'absolute',
        top: '5%',
        left: '10%',
        width: 10,
        height: 100,
        background: 'gray',
      }}
    />
    <div
      style={{
        position: 'absolute',
        top: '5%',
        right: '10%',
        width: 10,
        height: 100,
        background: 'gray',
      }}
    />

    {/* Cricket Animation (centered) */}
    <div
  style={{
    width: 200,
    height: 400,
    position: 'absolute',
    top: '50%',
    left: '50%',
    transform: 'translate(-50%, -50%)',
    overflow: 'hidden',
    background: 'transparent',
  }}
>
  {/* Pitch at the bottom 50% */}
  <div
    style={{
      position: 'absolute',
      bottom: 0,
      left: '50%',
      transform: 'translateX(-50%)',
      width: '100%', // adjust width as needed
      height: '55%',
      background: '#d2b48c', // pitch color
      border: '2px solid #c2a67c',
      borderRadius: '4px',
    }}
  />

  {/* Bowler */}
  <img
    src={bowlerFrame}
    alt="bowler"
    style={{ position: 'absolute', top: 0, left: 0, width: '100%' }}
  />

  {/* Ball */}
  {ballActive && (
    <div
      style={{
        position: 'absolute',
        top: 40 + ballPosition * 3,
        right:
          bowlerDirection === 'left'
            ? 45 + ballPosition * 0.8
            : bowlerDirection === 'right'
            ? 45 - ballPosition * 0.2
            : 45 + ballPosition * 0.3,
        width: 10,
        height: 10,
        borderRadius: '50%',
        background: 'red',
      }}
    />
  )}

  {/* Duck / Batsman */}
  {isDuck ? (
    <img
      src={duckFrame}
      alt="duck"
      style={{ position: 'absolute', top: 0, left: 0, width: '100%' }}
    />
  ) : (
    <img
      src={batsmanReady ? batsmanFrame : batsmanFrames[0]}
      alt="batsman"
      style={{ position: 'absolute', top: 0, left: 0, width: '100%' }}
    />
  )}

  {/* Hit animation */}
  {hitActive && (
    <img
      src={hitFrame}
      alt="hit"
      style={{ position: 'absolute', top: 0, left: 0, width: '100%' }}
    />
  )}

  {/* Wicket */}
  <img
    src={wicketFrameToShow}
    alt="wicket"
    style={{ position: 'absolute', top: 0, left: 0, width: '100%' }}
  />

  {/* Result */}
  {result && (
    <div
      style={{
        position: 'absolute',
        top: 50,
        left: '50%',
        transform: 'translateX(-50%)',
        fontSize: 60,
        color: 'red',
        fontWeight: 'bold',
      }}
    >
      {result}
    </div>
  )}

  {/* Score */}
  <div
    style={{
      position: 'absolute',
      top: 10,
      left: 10,
      fontSize: 18,
      color: 'green',
      fontWeight: 'bold',
    }}
  >
    Score: {score}
  </div>
</div>
  </div>
);



}
