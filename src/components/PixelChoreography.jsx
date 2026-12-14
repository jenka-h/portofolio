import { useLayoutEffect, useRef } from 'react';
import { snap4 } from '../hooks/usePixelScrollState';

export function HorizontalTimelineOverlay({ state }) {
  const {
    vw,
    vh,
    isMobile,
    trackWidth,
    panProgress,
    projectsX,
    awardsX,
    experienceX,
    swirlStartX,
    loopExitX,
    projectsReveal,
    awardsReveal,
    experienceReveal,
  } = state;

  const activePathRef = useRef(null);
  const dotRef = useRef(null);
  const diamondRefs = useRef([]);

  // Starts from the formed dotted line at (0.50*vw, 0.50*vh),
  // runs STRAIGHT horizontally under "◆ Projects", THEN curves under CarbonLink & over SkillScout,
  // flattens to a STRAIGHT horizontal segment under "◆ Achievements & Papers",
  // runs STRAIGHT under "◆ Experience" through the center river,
  // and loops downward seamlessly into x = loopExitX (=== leftRailX on screen).
  const startX = vw * 0.5;
  const midY = vh * 0.5;
  const underProj1Y = vh * 0.69;
  const overProj2Y = vh * 0.31;

  const projCurveStartX = projectsX - 40;
  const proj1MidX = projectsX + 168;
  const proj2MidX = projectsX + 644;
  const awardsFlatStartX = awardsX - 680;

  const mainPathD = [
    `M ${startX} ${midY}`,
    // Long straight horizontal segment through "◆ Projects" whitespace before curving
    `L ${projCurveStartX} ${midY}`,
    `C ${projCurveStartX + 120} ${midY}, ${proj1MidX - 120} ${underProj1Y}, ${proj1MidX} ${underProj1Y}`,
    `C ${proj1MidX + 260} ${underProj1Y}, ${proj2MidX - 260} ${overProj2Y}, ${proj2MidX} ${overProj2Y}`,
    `C ${proj2MidX + 160} ${overProj2Y}, ${awardsFlatStartX - 90} ${midY}, ${awardsFlatStartX} ${midY}`,
    // Long straight horizontal segments through "◆ Achievements & Papers" and "◆ Experience" whitespace
    `L ${swirlStartX} ${midY}`,
    // Seamless downward loop ending vertically at x = loopExitX, y = vh
    `C ${swirlStartX + 95} ${midY}, ${loopExitX + 86} ${midY - 82}, ${loopExitX + 14} ${midY - 68}`,
    `C ${loopExitX - 46} ${midY - 54}, ${loopExitX} ${midY + 14}, ${loopExitX} ${vh}`,
  ].join(' ');

  const sectionMarkers = [
    {
      label: 'Projects',
      x: projectsX - 580,
      reveal: projectsReveal,
    },
    {
      label: 'Achievements & Papers',
      x: awardsX - 580,
      reveal: awardsReveal,
    },
    {
      label: 'Experience',
      x: experienceX - 580,
      reveal: experienceReveal,
    },
  ];

  useLayoutEffect(() => {
    if (isMobile) return;

    const pathEl = activePathRef.current;
    if (!pathEl) return;

    const totalLen = pathEl.getTotalLength();
    const clampedP = Math.max(0, Math.min(1, panProgress));
    const drawnLen = clampedP * totalLen;

    pathEl.style.strokeDasharray = `${totalLen}`;
    pathEl.style.strokeDashoffset = `${Math.max(0, totalLen - drawnLen)}`;

    const pt = pathEl.getPointAtLength(drawnLen);

    if (dotRef.current) {
      const showDot = clampedP > 0.005 && clampedP < 0.992;
      dotRef.current.style.display = showDot ? 'block' : 'none';
      dotRef.current.setAttribute('cx', String(pt.x));
      dotRef.current.setAttribute('cy', String(pt.y));
    }

    const markerXs = [projectsX - 580, awardsX - 580, experienceX - 580];
    markerXs.forEach((mx, idx) => {
      const dEl = diamondRefs.current[idx];
      if (!dEl) return;
      const lit = clampedP > 0.01 && pt.x >= mx;
      dEl.setAttribute('fill', lit ? '#1D4ED8' : '#D8D8D2');
    });
  }, [isMobile, mainPathD, panProgress, projectsX, awardsX, experienceX]);

  if (isMobile) return null;

  const crossXs = [];
  for (let x = 240; x < trackWidth - 160; x += 420) {
    crossXs.push(x);
  }

  return (
    <svg
      className="timeline-svg-overlay"
      viewBox={`0 0 ${trackWidth} ${vh}`}
      preserveAspectRatio="none"
      shapeRendering="geometricPrecision"
      aria-hidden="true"
    >
      {/* Subtle drafting crosshair pattern scrolling with the horizontal stage */}
      <g stroke="rgba(20, 20, 19, 0.09)" strokeWidth="1">
        {crossXs.map((cx) => (
          <g key={cx}>
            <line x1={cx - 4} y1={112} x2={cx + 4} y2={112} />
            <line x1={cx} y1={108} x2={cx} y2={116} />
            <line x1={cx - 4} y1={vh - 88} x2={cx + 4} y2={vh - 88} />
            <line x1={cx} y1={vh - 92} x2={cx} y2={vh - 84} />
          </g>
        ))}
      </g>

      {/* Faint dotted preview line */}
      <path
        d={mainPathD}
        fill="none"
        stroke="rgba(20, 20, 19, 0.1)"
        strokeWidth="1"
        strokeDasharray="2 5"
      />

      {/* Clean single grey hairline */}
      <path
        ref={activePathRef}
        d={mainPathD}
        fill="none"
        stroke="#8C8C86"
        strokeOpacity="0.82"
        strokeWidth="1.25"
      />

      {/* Straight-line diamond + clean sans-serif titles matching reference sketch */}
      {sectionMarkers.map((m, idx) => {
        const labelOpacity = Math.max(0.32, 1 - m.reveal * 0.62);
        const diamondY = midY - 18;
        return (
          <g key={m.label} opacity={labelOpacity}>
            <polygon
              ref={(el) => {
                diamondRefs.current[idx] = el;
              }}
              points={`${m.x},${diamondY - 7} ${m.x + 7},${diamondY} ${m.x},${diamondY + 7} ${m.x - 7},${diamondY}`}
              fill="#D8D8D2"
            />
            <text
              x={m.x + 18}
              y={diamondY + 6}
              fill="#141413"
              style={{
                fontFamily: "'Plus Jakarta Sans', system-ui, sans-serif",
                fontSize: '19px',
                fontWeight: 400,
                letterSpacing: '-0.015em',
              }}
            >
              {m.label}
            </text>
          </g>
        );
      })}

      {/* Single clean leading dot */}
      <circle ref={dotRef} cx={startX} cy={midY} r="2.75" fill="#141413" />
    </svg>
  );
}

export function ContactPixelOverlay({ state }) {
  const {
    vw,
    isMobile,
    leftRailX,
    contactHeight,
    contactAnchorY,
    contactDropY,
    contactAnchored,
    inContact,
  } = state;

  return (
    <svg
      className="timeline-svg-overlay"
      viewBox={`0 0 ${vw} ${contactHeight}`}
      preserveAspectRatio="none"
      shapeRendering="geometricPrecision"
      aria-hidden="true"
    >
      <line
        x1={leftRailX}
        y1={0}
        x2={leftRailX}
        y2={contactAnchorY}
        stroke="rgba(20, 20, 19, 0.1)"
        strokeWidth="1"
        strokeDasharray="2 5"
      />

      {inContact && contactDropY > 0 && (
        <line
          x1={leftRailX}
          y1={0}
          x2={leftRailX}
          y2={contactDropY}
          stroke="#8C8C86"
          strokeOpacity="0.82"
          strokeWidth="1.25"
        />
      )}

      {contactAnchored && (
        <line
          x1={leftRailX + 4}
          y1={contactAnchorY}
          x2={isMobile ? leftRailX + 16 : leftRailX + 32}
          y2={contactAnchorY}
          stroke="#1D4ED8"
          strokeWidth="1.25"
        />
      )}

      {inContact && (
        <circle
          cx={snap4(leftRailX)}
          cy={contactAnchored ? contactAnchorY : contactDropY}
          r="2.75"
          fill={contactAnchored ? '#1D4ED8' : '#141413'}
        />
      )}
    </svg>
  );
}
