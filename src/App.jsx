import { useMemo, useRef, useState } from 'react';
import {
  achievements,
  experiences,
  profile,
  projects,
  researchPapers,
} from './data/portfolio';
import { AssetIcon, PlaceholderIcon } from './components/Icons';
import { MicroHeader } from './components/MicroHeader';
import {
  ContactPixelOverlay,
  HorizontalTimelineOverlay,
} from './components/PixelChoreography';
import { FluidParticleCanvas } from './components/FluidParticleCanvas';
import { PixelBioReveal } from './components/PixelBioReveal';
import { TypewriterPrompt } from './components/TypewriterPrompt';
import { usePixelScrollState } from './hooks/usePixelScrollState';
import meImg from './assets/me1.png';

export default function App() {
  const horizontalRunwayRef = useRef(null);
  const horizontalTrackRef = useRef(null);
  const projectsRef = useRef(null);
  const awardsRef = useRef(null);
  const experienceRef = useRef(null);
  const contactRef = useRef(null);
  const contactCardRef = useRef(null);

  const [copiedEmail, setCopiedEmail] = useState(false);

  const panelRefs = useMemo(
    () => ({ projectsRef, awardsRef, experienceRef }),
    [],
  );

  const { state: pixelState, scrollToSection } = usePixelScrollState({
    horizontalRunwayRef,
    horizontalTrackRef,
    panelRefs,
    contactRef,
    contactCardRef,
  });

  const handleCopyEmail = async () => {
    try {
      await navigator.clipboard.writeText(profile.email);
      setCopiedEmail(true);
      setTimeout(() => setCopiedEmail(false), 2000);
    } catch {
      window.location.href = `mailto:${profile.email}`;
    }
  };

  // 4-phase opening bio opacity (lengthened for full-screen frosted pixel-glass reveal & dissolve):
  // 0.00 -> 0.14: hidden (jumble bursts outward)
  // 0.14 -> 0.42: frosted pixel-glass reveal into crisp bio
  // 0.42 -> 0.58: crisp bio hold while particles hover around
  // 0.58 -> 0.80: frosted pixel-glass dissolve as particles begin converging
  let bioOpacity = 1;
  if (!pixelState.isMobile) {
    const bp = pixelState.burstProgress;
    if (bp < 0.14) {
      bioOpacity = 0;
    } else if (bp < 0.42) {
      bioOpacity = (bp - 0.14) / 0.28;
    } else if (bp <= 0.58) {
      bioOpacity = 1;
    } else if (bp < 0.8) {
      bioOpacity = 1 - (bp - 0.58) / 0.22;
    } else {
      bioOpacity = 0;
    }
  }
  const bioScale = pixelState.isMobile ? 1 : 0.97 + bioOpacity * 0.03;
  const hintOpacity = Math.max(0, 1 - pixelState.burstProgress / 0.14);

  return (
    <div className="page-shell">
      <MicroHeader
        activeId={pixelState.activeSection}
        onNavigate={scrollToSection}
        name={profile.displayName}
      />

      <FluidParticleCanvas state={pixelState} contactTopRef={contactRef} />

      {/* ================================================================
          STAGES 1 & 2: CENTER BIO + EVEN PARTICLES -> CONDENSE -> LINE FLOW
          ================================================================ */}
      <div ref={horizontalRunwayRef} className="horizontal-runway">
        <div className="horizontal-sticky">
          <div
            ref={horizontalTrackRef}
            className="horizontal-track"
            style={{
              transform: pixelState.isMobile
                ? 'none'
                : `translate3d(${-pixelState.panX}px, 0, 0)`,
            }}
          >
            <HorizontalTimelineOverlay state={pixelState} />

            {/* PANEL 1: CENTERED BIO (Visible at scrollY = 0, fades out on scroll) */}
            <section id="intro" className="h-panel panel-intro" aria-label="Introduction">
              <div className="container">
                <div
                  className="hero-center"
                  style={{
                    transform: `scale(${bioScale})`,
                  }}
                >
                  <PixelBioReveal progress={bioOpacity} isMobile={pixelState.isMobile}>
                    <img
                      src={meImg}
                      alt={profile.displayName}
                      className="hero-avatar"
                    />

                    <h1 className="t-display">
                      {profile.displayName} — building thoughtful software across web systems and
                      applied AI.
                    </h1>

                    <p className="hero-bio">
                      Informatics Engineering student at {profile.education.institution} (
                      {profile.education.degree}, {profile.education.period}, GPA{' '}
                      {profile.education.gpa}). Based in {profile.location}.
                    </p>

                    <div className="hero-actions">
                      <a
                        href={profile.resumeUrl}
                        target="_blank"
                        rel="noreferrer"
                        className="inline-action"
                      >
                        <AssetIcon name="clipboard" />
                        <span>Resume</span>
                      </a>

                      <button
                        type="button"
                        onClick={handleCopyEmail}
                        className="inline-action inline-action--subtle"
                      >
                        <AssetIcon name={copiedEmail ? 'clipboard' : 'link'} />
                        <span>{copiedEmail ? 'Email copied' : profile.email}</span>
                      </button>

                      <a
                        href={profile.github}
                        target="_blank"
                        rel="noreferrer"
                        className="inline-action inline-action--subtle"
                      >
                        <PlaceholderIcon name="github" />
                        <span>GitHub</span>
                      </a>

                      <a
                        href={profile.linkedin}
                        target="_blank"
                        rel="noreferrer"
                        className="inline-action inline-action--subtle"
                      >
                        <PlaceholderIcon name="linkedin" />
                        <span>LinkedIn</span>
                      </a>
                    </div>
                  </PixelBioReveal>
                </div>
              </div>

              {hintOpacity > 0.02 && (
                <div className="hero-scroll-hint" style={{ opacity: hintOpacity }}>
                  <TypewriterPrompt />
                </div>
              )}
            </section>

            {/* PANEL 2: SELECTED PROJECTS (Fades in after line title) */}
            <section
              id="projects"
              ref={projectsRef}
              className="h-panel panel-projects"
              aria-label="Selected Projects"
            >
              <div className="mobile-section-head">
                <span className="mobile-section-diamond" aria-hidden="true" />
                <h2 className="t-section">Projects</h2>
              </div>

              <div
                className="projects-river-grid"
                style={{
                  opacity: pixelState.projectsReveal,
                  transform: `translate3d(0, ${Math.round((1 - pixelState.projectsReveal) * 14)}px, 0)`,
                  transition: 'opacity 140ms linear',
                }}
              >
                {projects.map((project, index) => (
                  <div
                    key={project.title}
                    className={`project-slot ${
                      index % 2 === 0 ? 'project-slot--upper' : 'project-slot--lower'
                    }`}
                  >
                    <article className="project-card-clean">
                      <div className="project-card-clean__media">
                        <img src={project.image} alt={project.title} loading="lazy" />
                      </div>

                      <div className="project-card-clean__body">
                        <h2 className="t-card">{project.title}</h2>
                        <span className="t-mono">{project.category}</span>
                        <p className="project-card-clean__desc">{project.description}</p>
                        <span className="t-mono" style={{ marginTop: 2 }}>
                          {project.stack.join(' · ')}
                        </span>

                        <div className="project-card-clean__actions">
                          {project.url ? (
                            <a
                              href={project.url}
                              target="_blank"
                              rel="noreferrer"
                              className="project-pill-btn"
                            >
                              <span>View project</span>
                              <PlaceholderIcon name="external" />
                            </a>
                          ) : project.github ? (
                            <a
                              href={project.github}
                              target="_blank"
                              rel="noreferrer"
                              className="project-pill-btn"
                            >
                              <span>View source</span>
                              <PlaceholderIcon name="external" />
                            </a>
                          ) : null}

                          {project.github && (
                            <a
                              href={project.github}
                              target="_blank"
                              rel="noreferrer"
                              className="project-icon-btn"
                              aria-label={`${project.title} GitHub`}
                            >
                              <PlaceholderIcon name="github" />
                            </a>
                          )}
                        </div>
                      </div>
                    </article>
                  </div>
                ))}
              </div>
            </section>

            {/* PANEL 3: AWARDS (Upper) & PAPERS (Lower) — Fades in after line title */}
            <section
              id="awards"
              ref={awardsRef}
              className="h-panel panel-awards"
              aria-label="Awards and Technical Papers"
            >
              <div
                className="river-split"
                style={{
                  opacity: pixelState.awardsReveal,
                  transform: `translate3d(0, ${Math.round((1 - pixelState.awardsReveal) * 14)}px, 0)`,
                  transition: 'opacity 140ms linear',
                }}
              >
                <div className="river-band river-band--upper">
                  <div className="band-head">
                    <span className="section-diamond" aria-hidden="true" />
                    <h2 className="t-section">Awards &amp; Certifications</h2>
                  </div>

                  <div className="awards-grid">
                    {achievements.map((item) => (
                      <a
                        key={item.title}
                        href={item.url}
                        target="_blank"
                        rel="noreferrer"
                        className="clean-entry"
                      >
                        <div className="clean-entry__top">
                          <span className="clean-entry__title">{item.title}</span>
                          <span className="t-mono">{item.date}</span>
                        </div>
                        <span className="t-body">{item.description}</span>
                      </a>
                    ))}
                  </div>
                </div>

                <div className="river-corridor" aria-hidden="true" />

                <div className="river-band river-band--lower">
                  <div className="band-head">
                    <span className="section-diamond" aria-hidden="true" />
                    <h2 className="t-section">Technical Papers</h2>
                  </div>

                  <div className="papers-grid">
                    {researchPapers.map((paper) => (
                      <a
                        key={paper.title}
                        href={paper.url}
                        target="_blank"
                        rel="noreferrer"
                        className="clean-entry"
                      >
                        <div className="clean-entry__top">
                          <span className="clean-entry__title">{paper.title}</span>
                          <PlaceholderIcon name="external" />
                        </div>
                        <span className="t-mono">{paper.topics}</span>
                      </a>
                    ))}
                  </div>
                </div>
              </div>
            </section>

            {/* PANEL 4: EXPERIENCE — Fades in after line title */}
            <section
              id="experience"
              ref={experienceRef}
              className="h-panel panel-experience"
              aria-label="Experience"
            >
              <div className="mobile-section-head">
                <span className="mobile-section-diamond" aria-hidden="true" />
                <h2 className="t-section">Experience</h2>
              </div>

              <div
                className="exp-river-grid"
                style={{
                  opacity: pixelState.experienceReveal,
                  transform: `translate3d(0, ${Math.round((1 - pixelState.experienceReveal) * 14)}px, 0)`,
                  transition: 'opacity 140ms linear',
                }}
              >
                {experiences.map((exp, idx) => (
                  <article
                    key={`${exp.role}-${exp.organization}`}
                    className={`exp-card-clean ${
                      idx % 2 === 0 ? 'exp-card-clean--upper' : 'exp-card-clean--lower'
                    }`}
                  >
                    <span className="t-mono">{exp.period}</span>
                    <h3 className="t-card">{exp.role}</h3>
                    <div className="exp-card-clean__org">{exp.organization}</div>
                    <p className="t-body">{exp.description}</p>
                  </article>
                ))}
              </div>
            </section>
          </div>
        </div>
      </div>

      {/* ================================================================
          STAGE 3: SEAMLESS VERTICAL DROP -> CONFETTI BURST -> CONTACT
          ================================================================ */}
      <section id="contact" ref={contactRef} className="contact-section">
        <ContactPixelOverlay state={pixelState} />

        <div className="container">
          <div className="contact-wrap">
            <div ref={contactCardRef} className="contact-card">
              <h2 className="t-display" style={{ fontSize: 'clamp(28px, 3.4vw, 40px)' }}>
                Interested in working together?
              </h2>

              <p className="hero-bio" style={{ marginLeft: 0 }}>
                Open to software engineering internships, applied AI &amp; systems research, and
                product architecture collaborations.
              </p>

              <div className="contact-links">
                <a href={`mailto:${profile.email}`} className="inline-action">
                  <PlaceholderIcon name="mail" />
                  <span>{profile.email}</span>
                </a>

                <button
                  type="button"
                  onClick={handleCopyEmail}
                  className="inline-action inline-action--subtle"
                >
                  <AssetIcon name={copiedEmail ? 'clipboard' : 'link'} />
                  <span>{copiedEmail ? 'Copied' : 'Copy email'}</span>
                </button>

                <a
                  href={profile.github}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-action inline-action--subtle"
                >
                  <PlaceholderIcon name="github" />
                  <span>GitHub</span>
                </a>

                <a
                  href={profile.linkedin}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-action inline-action--subtle"
                >
                  <PlaceholderIcon name="linkedin" />
                  <span>LinkedIn</span>
                </a>
              </div>
            </div>

            <footer className="site-footer">
              <span>© 2026 {profile.displayName}</span>
              <span className="site-footer__loc">
                <AssetIcon name="location" />
                <span>{profile.location}</span>
              </span>
            </footer>
          </div>
        </div>
      </section>
    </div>
  );
}
