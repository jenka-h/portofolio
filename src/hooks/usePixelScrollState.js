import { useCallback, useEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import Lenis from 'lenis';

gsap.registerPlugin(ScrollTrigger);

export const snap4 = (n) => Math.round(n / 4) * 4;

const BURST_SHARE = 0.42;

export function usePixelScrollState({
  horizontalRunwayRef,
  horizontalTrackRef,
  panelRefs,
  contactRef,
  contactCardRef,
}) {
  const lenisRef = useRef(null);

  const [state, setState] = useState({
    vw: typeof window !== 'undefined' ? window.innerWidth : 1280,
    vh: typeof window !== 'undefined' ? window.innerHeight : 800,
    isMobile: false,
    leftRailX: 100,
    trackWidth: 6400,
    maxPanX: 5120,
    burstProgress: 0,
    panProgress: 0,
    panX: 0,
    inBurst: true,
    activeSection: 'intro',
    projectsX: 1320,
    awardsX: 2660,
    experienceX: 3820,
    swirlStartX: 5700,
    loopExitX: 5220,
    projectsReveal: 1,
    awardsReveal: 1,
    experienceReveal: 1,
    contactHeight: 540,
    contactAnchorY: 260,
    contactDropY: 0,
    contactAnchored: false,
    inContact: false,
    horizontalOpacity: 1,
    overallProgress: 0,
  });

  useEffect(() => {
    const lenis = new Lenis({
      duration: 1.15,
      smoothWheel: true,
    });
    lenisRef.current = lenis;
    lenis.on('scroll', ScrollTrigger.update);

    const onTick = (time) => {
      lenis.raf(time * 1000);
    };
    gsap.ticker.add(onTick);
    gsap.ticker.lagSmoothing(0);

    const runwayProxy = { progress: 0 };
    const contactProxy = { progress: 0 };

    let layout = {
      vw: window.innerWidth,
      vh: window.innerHeight,
      isMobile: window.innerWidth < 768,
      leftRailX: 100,
      trackWidth: window.innerWidth,
      maxPanX: 0,
      projectsX: 1280,
      awardsX: 2600,
      experienceX: 3740,
      swirlStartX: 5600,
      loopExitX: 100,
      contactHeight: 540,
      contactAnchorY: 260,
    };

    const measureLayout = () => {
      const vw = window.innerWidth;
      const vh = window.innerHeight;
      const isMobile = vw < 768;

      const contactLeft = Math.max(0, (vw - 680) / 2);
      const leftRailX = isMobile ? 20 : snap4(Math.max(24, contactLeft - 44));

      const trackEl = horizontalTrackRef.current;
      let trackWidth = vw;
      let maxPanX = 0;
      let projectsX = 1280;
      let awardsX = 2600;
      let experienceX = 3740;
      let swirlStartX = 5600;
      let loopExitX = leftRailX;

      if (!isMobile && trackEl) {
        trackWidth = Math.max(vw, trackEl.scrollWidth);
        maxPanX = Math.max(0, trackWidth - vw);

        if (panelRefs.projectsRef.current) {
          projectsX = panelRefs.projectsRef.current.offsetLeft + 780;
        }
        if (panelRefs.awardsRef.current) {
          awardsX = panelRefs.awardsRef.current.offsetLeft + 780;
        }
        if (panelRefs.experienceRef.current) {
          experienceX = panelRefs.experienceRef.current.offsetLeft + 780;
        }

        loopExitX = maxPanX + leftRailX;
        swirlStartX = Math.max(experienceX + 2360, loopExitX - 180);
      }

      const contactEl = contactRef.current;
      const contactCardEl = contactCardRef.current;
      let contactHeight = 540;
      let contactAnchorY = 260;

      if (contactEl) {
        const cRect = contactEl.getBoundingClientRect();
        contactHeight = Math.max(360, contactEl.offsetHeight);
        if (contactCardEl) {
          const cardRect = contactCardEl.getBoundingClientRect();
          contactAnchorY = snap4(cardRect.top - cRect.top + 54);
        }
      }

      layout = {
        vw,
        vh,
        isMobile,
        leftRailX,
        trackWidth,
        maxPanX,
        projectsX,
        awardsX,
        experienceX,
        swirlStartX,
        loopExitX,
        contactHeight,
        contactAnchorY,
      };
    };

    const syncState = () => {
      const {
        vw,
        vh,
        isMobile,
        leftRailX,
        trackWidth,
        maxPanX,
        projectsX,
        awardsX,
        experienceX,
        swirlStartX,
        loopExitX,
        contactHeight,
        contactAnchorY,
      } = layout;

      const runwayP = Math.min(1, Math.max(0, runwayProxy.progress));
      const contactP = Math.min(1, Math.max(0, contactProxy.progress));

      const burstProgress = isMobile ? 0 : Math.min(1, runwayP / BURST_SHARE);
      const panProgress =
        isMobile || runwayP <= BURST_SHARE
          ? 0
          : Math.min(1, (runwayP - BURST_SHARE) / (1 - BURST_SHARE));
      const panX = isMobile ? 0 : panProgress * maxPanX;

      const runwayRect = horizontalRunwayRef.current?.getBoundingClientRect();
      const inBurst = !isMobile && panProgress <= 0.005 && (runwayRect ? runwayRect.bottom > vh * 0.45 : true);

      let projectsReveal = 1;
      let awardsReveal = 1;
      let experienceReveal = 1;

      if (!isMobile) {
        const leadViewportX = panX + vw * 0.68;
        const calcSectionVisibility = (contentStartX, contentWidth) => {
          const fadeIn = Math.min(1, Math.max(0, (leadViewportX - (contentStartX - 80)) / 320));
          const rightEdgeOnScreen = contentStartX + contentWidth - panX;
          const fadeOut = Math.min(
            1,
            Math.max(0, (rightEdgeOnScreen - vw * 0.06) / Math.max(1, vw * 0.34)),
          );
          return Math.min(fadeIn, fadeOut);
        };

        projectsReveal = calcSectionVisibility(projectsX, 1340);
        awardsReveal = calcSectionVisibility(awardsX, 1140);
        experienceReveal = calcSectionVisibility(experienceX, 2340);
      }

      // Contact entry & drop driven smoothly by scrubbed contactProxy.progress (top bottom -> top 20%)
      const contactEl = contactRef.current;
      const cRect = contactEl?.getBoundingClientRect();
      // Keep the loop-to-contact seam 100% opaque while connecting; fade horizontal track after handoff
      const horizontalOpacity = isMobile
        ? 1
        : Math.min(1, Math.max(0, 1 - Math.max(0, contactP - 0.42) / 0.45));

      const dropFraction = Math.min(1, Math.max(0, contactP));
      const inContact = contactP > 0.01 || (cRect ? cRect.top < vh * 0.98 : false);
      const contactDropY = inContact ? dropFraction * contactAnchorY : 0;
      const contactAnchored = inContact && dropFraction >= 0.96;

      let activeSection = 'intro';
      if (inContact || (cRect && cRect.top < vh * 0.55)) {
        activeSection = 'contact';
      } else if (isMobile) {
        if (
          panelRefs.experienceRef.current &&
          panelRefs.experienceRef.current.getBoundingClientRect().top < vh * 0.5
        ) {
          activeSection = 'experience';
        } else if (
          panelRefs.awardsRef.current &&
          panelRefs.awardsRef.current.getBoundingClientRect().top < vh * 0.5
        ) {
          activeSection = 'awards';
        } else if (
          panelRefs.projectsRef.current &&
          panelRefs.projectsRef.current.getBoundingClientRect().top < vh * 0.5
        ) {
          activeSection = 'projects';
        }
      } else {
        const viewCenterX = panX + vw * 0.45;
        if (
          panelRefs.experienceRef.current &&
          viewCenterX >= panelRefs.experienceRef.current.offsetLeft
        ) {
          activeSection = 'experience';
        } else if (
          panelRefs.awardsRef.current &&
          viewCenterX >= panelRefs.awardsRef.current.offsetLeft
        ) {
          activeSection = 'awards';
        } else if (
          panelRefs.projectsRef.current &&
          viewCenterX >= panelRefs.projectsRef.current.offsetLeft
        ) {
          activeSection = 'projects';
        }
      }

      const maxDocScroll = Math.max(1, document.documentElement.scrollHeight - vh);
      const overallProgress = Math.min(1, Math.max(0, window.scrollY / maxDocScroll));

      setState({
        vw,
        vh,
        isMobile,
        leftRailX,
        trackWidth,
        maxPanX,
        burstProgress,
        panProgress,
        panX,
        inBurst,
        activeSection,
        projectsX,
        awardsX,
        experienceX,
        swirlStartX,
        loopExitX,
        projectsReveal,
        awardsReveal,
        experienceReveal,
        contactHeight,
        contactAnchorY,
        contactDropY,
        contactAnchored,
        inContact,
        horizontalOpacity,
        overallProgress,
      });
    };

    measureLayout();

    const ctx = gsap.context(() => {
      ScrollTrigger.addEventListener('refreshInit', measureLayout);

      if (horizontalRunwayRef.current) {
        gsap.to(runwayProxy, {
          progress: 1,
          ease: 'none',
          scrollTrigger: {
            trigger: horizontalRunwayRef.current,
            start: 'top top',
            end: 'bottom bottom',
            scrub: 0.9,
            invalidateOnRefresh: true,
          },
          onUpdate: syncState,
        });
      }

      if (contactRef.current) {
        gsap.to(contactProxy, {
          progress: 1,
          ease: 'none',
          scrollTrigger: {
            trigger: contactRef.current,
            start: 'top bottom',
            end: 'top 20%',
            scrub: 0.9,
            invalidateOnRefresh: true,
          },
          onUpdate: syncState,
        });
      }
    });

    syncState();

    let ro;
    if (typeof ResizeObserver !== 'undefined' && horizontalTrackRef.current) {
      ro = new ResizeObserver(() => {
        measureLayout();
        ScrollTrigger.refresh();
      });
      ro.observe(horizontalTrackRef.current);
    }

    return () => {
      ScrollTrigger.removeEventListener('refreshInit', measureLayout);
      if (ro) ro.disconnect();
      gsap.ticker.remove(onTick);
      lenis.destroy();
      lenisRef.current = null;
      ctx.revert();
    };
  }, [horizontalRunwayRef, horizontalTrackRef, panelRefs, contactRef, contactCardRef]);

  const scrollToSection = useCallback(
    (id) => {
      const scrollToTarget = (target) => {
        if (lenisRef.current) {
          lenisRef.current.scrollTo(target, { duration: 1.25 });
        } else if (typeof target === 'number') {
          window.scrollTo({ top: target, behavior: 'smooth' });
        } else if (target && typeof target.scrollIntoView === 'function') {
          target.scrollIntoView({ behavior: 'smooth', block: 'start' });
        }
      };

      if (id === 'intro') {
        scrollToTarget(0);
        return;
      }
      if (id === 'contact') {
        if (contactRef.current) {
          scrollToTarget(contactRef.current);
        }
        return;
      }

      const isMobile = window.innerWidth < 768;
      const targetPanelMap = {
        projects: panelRefs.projectsRef.current,
        awards: panelRefs.awardsRef.current,
        experience: panelRefs.experienceRef.current,
      };
      const panelEl = targetPanelMap[id];
      if (!panelEl) return;

      if (isMobile) {
        scrollToTarget(panelEl);
        return;
      }

      const runwayEl = horizontalRunwayRef.current;
      const trackEl = horizontalTrackRef.current;
      if (!runwayEl || !trackEl) return;

      const vh = window.innerHeight;
      const vw = window.innerWidth;
      const maxPanX = Math.max(1, trackEl.scrollWidth - vw);
      const runwayTop = runwayEl.getBoundingClientRect().top + window.scrollY;
      const runwayScrollable = Math.max(1, runwayEl.offsetHeight - vh);

      const targetPanFraction = Math.min(1, Math.max(0, (panelEl.offsetLeft + 460) / maxPanX));
      const targetRunwayProgress = BURST_SHARE + (1 - BURST_SHARE) * targetPanFraction;
      const targetScrollY = runwayTop + targetRunwayProgress * runwayScrollable;

      scrollToTarget(targetScrollY);
    },
    [horizontalRunwayRef, horizontalTrackRef, panelRefs, contactRef],
  );

  return { state, scrollToSection };
}
