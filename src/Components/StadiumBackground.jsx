


export default function StadiumBackground() {
  return (
    <div className="stadium">
      {/* Sky */}
      <div className="sky" />

      {/* Stands */}
      <div className="stands" />

      {/* Floodlights */}
      <div className="floodlight left" />
      <div className="floodlight right" />

      {/* Ground */}
      <div className="ground">
        <div className="pitch" />
      </div>

      {/* Scoreboard */}
      <div className="scoreboard">
        <p>ENG 16/0</p>
        <p>Overs 0.3</p>
      </div>
    </div>
  );
}
