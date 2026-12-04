(() => {
  "use strict";

  const TIERS = {
    essential: {
      name: "Tier 1: Essential Launch",
      shortName: "Essential Launch",
      btgSite: 2000,
      bbSite: 2500,
      btgSiteNote: "WooCommerce CRO redesign, audit cleanup, 3 curated themes, swatches & tracking",
      bbSiteNote: "Shopify-to-WooCommerce migration, luxury rebrand, defect cleanup & 1-to-1 301s",
      sitesBadge: "Theme-Configured (+$600/brand Figma UI optional)",
      seoPerSiteMo: 600,
      gadsM1PerSite: 600,
      gadsM24PerSiteMo: 200,
      socialPerSiteMo: 375,
      socialDescBoth: "16–20 assets/mo total (edited product Reels, graphics & 4 high-end AI videos/mo) + local/retargeting ads",
      socialDescSingle: "8–10 assets/mo for this brand (edited product Reels, graphics & 2 AI videos/mo) + paid ads"
    },
    growth: {
      name: "Tier 2: Dual-Brand Growth (Recommended)",
      shortName: "Dual-Brand Growth",
      btgSite: 2500,
      bbSite: 3000,
      btgSiteNote: "WooCommerce CRO redesign + up to 3 custom Figma Homepage UIs (max 2 revisions)",
      bbSiteNote: "Shopify migration, luxury rebrand + up to 3 custom Figma Homepage UIs (max 2 revisions)",
      sitesBadge: "Includes Optional 3 Figma Homepage UIs (Both Brands)",
      seoPerSiteMo: 600,
      gadsM1PerSite: 700,
      gadsM24PerSiteMo: 250,
      socialPerSiteMo: 600,
      socialDescBoth: "32–40 assets/mo total (~2 graphics + 2–3 product videos/wk/brand, incl. 8–10 AI videos/mo) + bi-weekly testing",
      socialDescSingle: "16–20 assets/mo for this brand (product Reels, carousels & 4–5 AI videos/mo) + bi-weekly creative testing"
    },
    full: {
      name: "Tier 3: Full-Scale Growth",
      shortName: "Full-Scale Growth",
      btgSite: 3150,
      bbSite: 3650,
      btgSiteNote: "CRO redesign, Figma UIs + custom Financing & Clearance landing templates",
      bbSiteNote: "Shopify migration, luxury rebrand, Figma UIs + Wholesale & Lookbook templates",
      sitesBadge: "Includes Figma UIs + Custom Promo & Wholesale Templates",
      seoPerSiteMo: 750,
      gadsM1PerSite: 800,
      gadsM24PerSiteMo: 350,
      socialPerSiteMo: 900,
      socialDescBoth: "48–60 assets/mo total (bulk product Reels, carousels & 16–20 high-end AI videos/mo) + multi-angle scaling",
      socialDescSingle: "24–30 assets/mo for this brand (bulk product Reels, carousels & 8–10 AI videos/mo) + full paid scaling"
    }
  };

  let currentTier = "growth";
  let currentBrand = "both";
  let activeScrollStep = 0;

  const fmt = (n) => "$" + n.toLocaleString("en-US");

  /* ========================================================================
     1. FRAME-BY-FRAME CANVAS LOADER (150 RENDERED FRAMES @ 30 FPS)
     ======================================================================== */
  const TOTAL_FRAMES = 150;
  const LOADER_FPS = 30;
  const FRAME_DURATION_MS = 1000 / LOADER_FPS;

  const preloader = document.getElementById("preloader");
  const loaderCanvas = document.getElementById("loaderCanvas");
  const ctx = loaderCanvas ? loaderCanvas.getContext("2d") : null;
  const preloaderStatus = document.getElementById("preloaderStatus");
  const preloaderBarFill = document.getElementById("preloaderBarFill");
  const preloaderPercent = document.getElementById("preloaderPercent");
  const skipPreloader = document.getElementById("skipPreloader");
  const replayIntroBtn = document.getElementById("replayIntroBtn");

  const getOrientationMode = () => (window.innerHeight > window.innerWidth ? "portrait" : "landscape");
  let activeMode = getOrientationMode();

  const frameImages = new Array(TOTAL_FRAMES).fill(null);
  const frameReady = new Array(TOTAL_FRAMES).fill(false);
  let loadedCount = 0;
  let loaderStarted = false;
  let loaderDone = false;
  let rafId = null;
  let startTime = 0;
  let finishTimeout = null;

  function frameUrl(idx, mode = activeMode) {
    const num = String(idx + 1).padStart(3, "0");
    return mode === "portrait"
      ? `assets/loader-frames-mobile/frame_${num}.webp`
      : `assets/loader-frames/frame_${num}.webp`;
  }

  function resetFrameCache(mode) {
    activeMode = mode;
    for (let i = 0; i < TOTAL_FRAMES; i++) {
      frameImages[i] = null;
      frameReady[i] = false;
    }
    loadedCount = 0;
  }

  function resizeCanvas() {
    if (!loaderCanvas || !ctx) return;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const w = loaderCanvas.clientWidth || window.innerWidth;
    const h = loaderCanvas.clientHeight || window.innerHeight;
    loaderCanvas.width = Math.round(w * dpr);
    loaderCanvas.height = Math.round(h * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }

  function findNearestFrame(targetIdx) {
    if (frameReady[targetIdx]) return targetIdx;
    for (let offset = 1; offset < TOTAL_FRAMES; offset++) {
      if (targetIdx - offset >= 0 && frameReady[targetIdx - offset]) return targetIdx - offset;
      if (targetIdx + offset < TOTAL_FRAMES && frameReady[targetIdx + offset]) return targetIdx + offset;
    }
    return -1;
  }

  function drawFrame(idx) {
    if (!loaderCanvas || !ctx) return;
    const readyIdx = findNearestFrame(idx);
    if (readyIdx < 0) return;
    const img = frameImages[readyIdx];
    const cw = loaderCanvas.clientWidth || window.innerWidth;
    const ch = loaderCanvas.clientHeight || window.innerHeight;
    ctx.clearRect(0, 0, cw, ch);

    // High-DPI cover fit fills 100% of the viewport top-to-bottom on both portrait mobile and widescreen desktop
    const scale = Math.max(cw / img.naturalWidth, ch / img.naturalHeight);
    const drawW = img.naturalWidth * scale;
    const drawH = img.naturalHeight * scale;
    const drawX = (cw - drawW) / 2;
    const drawY = (ch - drawH) / 2;
    ctx.drawImage(img, drawX, drawY, drawW, drawH);
  }

  function finishPreloader() {
    loaderDone = true;
    if (rafId) {
      cancelAnimationFrame(rafId);
      rafId = null;
    }
    if (finishTimeout) {
      clearTimeout(finishTimeout);
      finishTimeout = null;
    }
    if (!preloader) return;
    preloader.classList.add("is-done");
    document.documentElement.classList.remove("preloader-active");
    document.body.classList.remove("preloader-active");
  }

  function stepAnimation(now) {
    if (loaderDone) return;
    if (!startTime) startTime = now;
    const elapsed = now - startTime;
    const idx = Math.min(TOTAL_FRAMES - 1, Math.floor(elapsed / FRAME_DURATION_MS));
    drawFrame(idx);

    const pct = Math.min(100, Math.round(((idx + 1) / TOTAL_FRAMES) * 100));
    if (preloaderBarFill) preloaderBarFill.style.width = pct + "%";
    if (preloaderPercent) preloaderPercent.textContent = pct + "%";

    if (preloaderStatus) {
      if (idx < 38) preloaderStatus.textContent = "Bringing Beds To Go & Billion Brothers Together...";
      else if (idx < 75) preloaderStatus.textContent = "Locking Dual-Brand Architecture...";
      else if (idx < 105) preloaderStatus.textContent = "Entering Welcome Experience...";
      else preloaderStatus.textContent = "Ready · Opening Dual-Brand Proposal";
    }

    if (idx >= TOTAL_FRAMES - 1) {
      finishTimeout = setTimeout(finishPreloader, 260);
      return;
    }
    rafId = requestAnimationFrame(stepAnimation);
  }

  function preloadFrame(idx, mode = activeMode) {
    if (frameImages[idx] && mode === activeMode) return;
    const img = new Image();
    img.decoding = "async";
    img.onload = () => {
      if (mode !== activeMode) return;
      frameReady[idx] = true;
      loadedCount++;
      if (idx === 0 && !loaderStarted) drawFrame(0);
      if (!loaderStarted && loadedCount >= 18) {
        startPlayback();
      }
    };
    img.onerror = () => {
      if (mode !== activeMode) return;
      // Fail gracefully without locking the UI
      loadedCount++;
      if (loadedCount >= TOTAL_FRAMES && !loaderStarted) finishPreloader();
    };
    img.src = frameUrl(idx, mode);
    frameImages[idx] = img;
  }

  function startPlayback() {
    if (loaderStarted || loaderDone) return;
    loaderStarted = true;
    resizeCanvas();
    startTime = 0;
    rafId = requestAnimationFrame(stepAnimation);
  }

  function runPreloader() {
    if (!preloader) return;
    loaderDone = false;
    loaderStarted = false;
    if (rafId) cancelAnimationFrame(rafId);
    if (finishTimeout) clearTimeout(finishTimeout);

    const targetMode = getOrientationMode();
    if (targetMode !== activeMode) {
      resetFrameCache(targetMode);
    }

    preloader.classList.remove("is-done");
    document.documentElement.classList.add("preloader-active");
    document.body.classList.add("preloader-active");
    if (preloaderBarFill) preloaderBarFill.style.width = "0%";
    if (preloaderPercent) preloaderPercent.textContent = "0%";
    if (preloaderStatus) preloaderStatus.textContent = "Loading Dual-Brand Intro...";
    resizeCanvas();

    const prefersReduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (prefersReduced) {
      preloadFrame(TOTAL_FRAMES - 1, targetMode);
      setTimeout(() => {
        drawFrame(TOTAL_FRAMES - 1);
        if (preloaderBarFill) preloaderBarFill.style.width = "100%";
        if (preloaderPercent) preloaderPercent.textContent = "100%";
        finishTimeout = setTimeout(finishPreloader, 450);
      }, 150);
      return;
    }

    if (loadedCount >= TOTAL_FRAMES) {
      startPlayback();
      return;
    }

    // Stage 1: Frame 0 + Final Welcome Frame + Evenly Spaced Keyframes first
    preloadFrame(0, targetMode);
    preloadFrame(TOTAL_FRAMES - 1, targetMode);
    for (let i = 0; i < TOTAL_FRAMES; i += 6) preloadFrame(i, targetMode);
    // Stage 2: Stream remaining frames in order
    for (let i = 0; i < TOTAL_FRAMES; i++) preloadFrame(i, targetMode);

    // Safety start guard so playback starts promptly even on slow connections
    setTimeout(() => {
      if (!loaderStarted && !loaderDone) startPlayback();
    }, 450);
  }

  window.addEventListener("resize", () => {
    if (!loaderDone) {
      const nextMode = getOrientationMode();
      if (nextMode !== activeMode) {
        runPreloader();
        return;
      }
      resizeCanvas();
      const idx = startTime ? Math.min(TOTAL_FRAMES - 1, Math.floor((performance.now() - startTime) / FRAME_DURATION_MS)) : 0;
      drawFrame(idx);
    }
  });

  if (skipPreloader) skipPreloader.addEventListener("click", finishPreloader);
  if (replayIntroBtn) {
    replayIntroBtn.addEventListener("click", () => {
      if (ytPlayer && ytReady && typeof ytPlayer.pauseVideo === "function") {
        ytPlayer.pauseVideo();
      }
      window.scrollTo({ top: 0, behavior: "smooth" });
      runPreloader();
    });
  }
  runPreloader();

  /* ========================================================================
     1b. HERO YOUTUBE PLAYER WITH WELCOME THUMBNAIL (SHOWS ON LOAD & PAUSE)
     ======================================================================== */
  const heroYtIframe = document.getElementById("heroYtIframe");
  const heroVideoOverlay = document.getElementById("heroVideoOverlay");
  const heroVideoPlayText = document.getElementById("heroVideoPlayText");
  let ytPlayer = null;
  let ytReady = false;

  if (heroYtIframe && heroVideoOverlay) {
    const canUseJsApi = window.location.protocol === "http:" || window.location.protocol === "https:";
    let pendingPlay = false;

    if (canUseJsApi) {
      if (!heroYtIframe.src.includes("origin=")) {
        heroYtIframe.src += `&origin=${encodeURIComponent(window.location.origin)}`;
      }

      const initYtPlayer = () => {
        if (ytPlayer || !window.YT || !window.YT.Player) return;
        ytPlayer = new window.YT.Player("heroYtIframe", {
          events: {
            onReady: () => {
              ytReady = true;
              if (pendingPlay && typeof ytPlayer.playVideo === "function") {
                pendingPlay = false;
                ytPlayer.playVideo();
              }
            },
            onStateChange: (event) => {
              const st = event.data;
              if (st === window.YT.PlayerState.PLAYING || st === window.YT.PlayerState.BUFFERING) {
                heroVideoOverlay.classList.add("is-playing");
              } else if (st === window.YT.PlayerState.PAUSED) {
                if (heroVideoPlayText) heroVideoPlayText.textContent = "Resume Briefing";
                heroVideoOverlay.classList.remove("is-playing");
              } else if (st === window.YT.PlayerState.ENDED) {
                if (heroVideoPlayText) heroVideoPlayText.textContent = "Replay Briefing";
                heroVideoOverlay.classList.remove("is-playing");
              }
            },
          },
        });
      };

      if (window.YT && window.YT.Player) {
        initYtPlayer();
      } else {
        const prevReady = window.onYouTubeIframeAPIReady;
        window.onYouTubeIframeAPIReady = () => {
          if (typeof prevReady === "function") prevReady();
          initYtPlayer();
        };
        const ytTag = document.createElement("script");
        ytTag.src = "https://www.youtube.com/iframe_api";
        ytTag.async = true;
        document.head.appendChild(ytTag);
      }
    }

    heroVideoOverlay.addEventListener("click", () => {
      heroVideoOverlay.classList.add("is-playing");
      if (ytPlayer && ytReady && typeof ytPlayer.playVideo === "function") {
        ytPlayer.playVideo();
        return;
      }
      if (canUseJsApi) {
        pendingPlay = true;
        setTimeout(() => {
          if (pendingPlay && !ytReady) {
            pendingPlay = false;
            heroYtIframe.src =
              "https://www.youtube.com/embed/Q0DVSl8FNKU?enablejsapi=1&autoplay=1&rel=0&modestbranding=1&playsinline=1&origin=" +
              encodeURIComponent(window.location.origin);
          }
        }, 900);
      } else {
        heroYtIframe.src =
          "https://www.youtube.com/embed/Q0DVSl8FNKU?enablejsapi=1&autoplay=1&rel=0&modestbranding=1&playsinline=1";
      }
    });
  }

  /* ========================================================================
     2. MOBILE & TABLET BURGER MENU DRAWER (< 1024px)
     ======================================================================== */
  const burgerBtn = document.getElementById("burgerBtn");
  const mobileDrawer = document.getElementById("mobileDrawer");
  const drawerBackdrop = document.getElementById("drawerBackdrop");
  const closeDrawerBtn = document.getElementById("closeDrawerBtn");

  function setDrawerOpen(open) {
    if (!burgerBtn || !mobileDrawer || !drawerBackdrop) return;
    burgerBtn.setAttribute("aria-expanded", String(open));
    mobileDrawer.setAttribute("aria-hidden", String(!open));
    drawerBackdrop.setAttribute("aria-hidden", String(!open));
    mobileDrawer.classList.toggle("is-open", open);
    drawerBackdrop.classList.toggle("is-open", open);
    document.documentElement.classList.toggle("drawer-open", open);
    document.body.classList.toggle("drawer-open", open);
  }

  if (burgerBtn) {
    burgerBtn.addEventListener("click", () => {
      const isOpen = burgerBtn.getAttribute("aria-expanded") === "true";
      setDrawerOpen(!isOpen);
    });
  }
  if (closeDrawerBtn) closeDrawerBtn.addEventListener("click", () => setDrawerOpen(false));
  if (drawerBackdrop) drawerBackdrop.addEventListener("click", () => setDrawerOpen(false));
  document.querySelectorAll(".mobile-drawer__link, .mobile-drawer__cta").forEach((link) => {
    link.addEventListener("click", () => setDrawerOpen(false));
  });
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape") setDrawerOpen(false);
  });

  /* ========================================================================
     3. HEADER SCROLL ELEVATION, REVEAL ANIMATIONS & ACTIVE NAV LINK
     ======================================================================== */
  const siteHeader = document.getElementById("siteHeader");
  window.addEventListener(
    "scroll",
    () => {
      if (siteHeader) siteHeader.classList.toggle("is-scrolled", window.scrollY > 12);
    },
    { passive: true }
  );

  const revealObserver = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add("is-visible");
          revealObserver.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.12 }
  );
  document.querySelectorAll(".reveal").forEach((el) => revealObserver.observe(el));

  const navLinks = Array.from(document.querySelectorAll(".nav-link"));
  const navTargets = navLinks
    .map((a) => document.querySelector(a.getAttribute("href")))
    .filter(Boolean);

  const navObserver = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          const id = "#" + entry.target.id;
          navLinks.forEach((a) => a.classList.toggle("is-active", a.getAttribute("href") === id));
        }
      });
    },
    { rootMargin: "-35% 0px -55% 0px" }
  );
  navTargets.forEach((sec) => navObserver.observe(sec));

  /* ========================================================================
     4. SCROLL-DRIVEN NON-TECH EXPLAINER BOARD
     ======================================================================== */
  const chapterCards = Array.from(document.querySelectorAll(".chapter-card"));
  const scrollDots = Array.from(document.querySelectorAll(".scroll-dot"));
  const boardLabel = document.getElementById("boardLabel");
  const boardTitle = document.getElementById("boardTitle");
  const boardDesc = document.getElementById("boardDesc");
  const boardScopeTag = document.getElementById("boardScopeTag");
  const boardAmount = document.getElementById("boardAmount");
  const segBtg = document.getElementById("segBtg");
  const segBb = document.getElementById("segBb");
  const legBtg = document.getElementById("legBtg");
  const legBb = document.getElementById("legBb");

  function renderScrollBoard(stepIdx) {
    activeScrollStep = stepIdx;
    const t = TIERS[currentTier];
    chapterCards.forEach((c, idx) => c.classList.toggle("is-current", idx === stepIdx));
    scrollDots.forEach((d, idx) => d.classList.toggle("is-active", idx === stepIdx));

    if (!boardLabel) return;

    if (stepIdx === 0) {
      const btg = t.btgSite;
      const bb = t.bbSite;
      const total = btg + bb;
      const btgPct = Math.round((btg / total) * 100);
      boardLabel.textContent = "Step 1 of 3 · Estimate #1 (Pay Once)";
      boardTitle.textContent = "Build & Modernize Both Stores Once";
      boardDesc.textContent =
        "Think of this like renovating your two physical storefronts. Paid once across kickoff, staging review, and live launch—and you own both websites 100%.";
      boardScopeTag.textContent = t.shortName + " · One-Time Websites";
      boardAmount.textContent = fmt(total);
      segBtg.style.width = btgPct + "%";
      segBb.style.width = 100 - btgPct + "%";
      legBtg.textContent = "Beds To Go: " + fmt(btg);
      legBb.textContent = "Billion Brothers: " + fmt(bb);
    } else if (stepIdx === 1) {
      boardLabel.textContent = "Step 2 of 3 · Estimate #2 (Marketing Month 1)";
      boardTitle.textContent = "Month 1 Includes One-Time Google Ads Setup";
      boardDesc.textContent =
        "SEO (" +
        fmt(t.seoPerSiteMo) +
        "/mo per site), Month 1 Google Ads setup & launch (" +
        fmt(t.gadsM1PerSite) +
        "/site), and Reels, AI & paid social (" +
        fmt(t.socialPerSiteMo * 2) +
        "/mo) run cleanly as separate line items.";
      boardScopeTag.textContent = t.shortName + " · Month 1 Ad Setup";
      boardAmount.textContent = fmt(t.gadsM1PerSite) + "/site";
      segBtg.style.width = "50%";
      segBb.style.width = "50%";
      legBtg.textContent = "Beds To Go Ads M1: " + fmt(t.gadsM1PerSite);
      legBb.textContent = "Billion Brothers Ads M1: " + fmt(t.gadsM1PerSite);
    } else {
      const m1Val = t.gadsM1PerSite;
      const m24Val = t.gadsM24PerSiteMo;
      const m1Pct = Math.round((m1Val / (m1Val + m24Val)) * 100);
      boardLabel.textContent = "Step 3 of 3 · Estimate #2 (Months 2, 3 & 4)";
      boardTitle.textContent = "Months 2–4 Drop Once Ads Setup Is Done";
      boardDesc.textContent =
        "With Google Ads setup behind you, Google Ads steps down from " +
        fmt(m1Val) +
        "/site in Month 1 to " +
        fmt(m24Val) +
        "/mo per site across Months 2–4 for weekly optimization.";
      boardScopeTag.textContent = t.shortName + " · M2–4 Ads Rate";
      boardAmount.textContent = fmt(m24Val) + "/mo/site";
      segBtg.style.width = m1Pct + "%";
      segBb.style.width = 100 - m1Pct + "%";
      legBtg.textContent = "M1 Setup: " + fmt(m1Val) + "/site";
      legBb.textContent = "M2–4 Ongoing: " + fmt(m24Val) + "/mo/site";
    }
  }

  const chapterObserver = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          const step = Number(entry.target.dataset.step || 0);
          renderScrollBoard(step);
        }
      });
    },
    { rootMargin: "-32% 0px -45% 0px" }
  );
  chapterCards.forEach((card) => {
    chapterObserver.observe(card);
    card.addEventListener("click", () => renderScrollBoard(Number(card.dataset.step || 0)));
  });

  /* ========================================================================
     5. INTERACTIVE DUAL-ESTIMATE EXPLORER (SEPARATE ESTIMATE #1 & #2)
     ======================================================================== */
  const est1Subtitle = document.getElementById("est1Subtitle");
  const est1Total = document.getElementById("est1Total");
  const est1Lines = document.getElementById("est1Lines");
  const est1Badge = document.getElementById("est1Badge");

  const est2Subtitle = document.getElementById("est2Subtitle");
  const est2Total = document.getElementById("est2Total");
  const est2Lines = document.getElementById("est2Lines");

  const recScopeLabel = document.getElementById("recScopeLabel");
  const recEst1 = document.getElementById("recEst1");
  const recEst2 = document.getElementById("recEst2");
  const recGrandTotal = document.getElementById("recGrandTotal");

  function lineHTML(title, desc, price, subprice) {
    return `
      <div class="est-line">
        <div>
          <div class="est-line__title">${title}</div>
          <div class="est-line__desc">${desc}</div>
        </div>
        <div class="est-line__price">
          ${price}
          ${subprice ? `<span class="est-line__subprice">${subprice}</span>` : ""}
        </div>
      </div>
    `;
  }

  function renderEstimates() {
    const t = TIERS[currentTier];
    const mult = currentBrand === "both" ? 2 : 1;
    const brandName =
      currentBrand === "both"
        ? "Both Websites"
        : currentBrand === "btg"
        ? "Beds To Go Only"
        : "Billion Brothers Only";

    // ESTIMATE #1: ONE-TIME WEBSITES
    let sitesSum = 0;
    let lines1 = "";
    if (currentBrand === "both" || currentBrand === "btg") {
      sitesSum += t.btgSite;
      lines1 += lineHTML(
        "Beds To Go (bedstogo.net) — CRO Redesign",
        t.btgSiteNote,
        fmt(t.btgSite),
        "One-time fee"
      );
    }
    if (currentBrand === "both" || currentBrand === "bb") {
      sitesSum += t.bbSite;
      lines1 += lineHTML(
        "Billion Brothers (billionbrothers.com) — Migration & Rebrand",
        t.bbSiteNote,
        fmt(t.bbSite),
        "One-time fee"
      );
    }
    lines1 += lineHTML(
      "Shared Technical, Tracking & Future-Ready Foundation",
      "3 curated themes/brand, staging build, 6 tracking pixels/tags, SKU/Stripe Express/REST API readiness",
      "Included",
      "Zero extra fee"
    );

    est1Subtitle.textContent = `One-time project fee · ${brandName}`;
    est1Total.textContent = fmt(sitesSum);
    est1Lines.innerHTML = lines1;
    est1Badge.textContent = t.sitesBadge;

    // ESTIMATE #2: PER-SERVICE MONTHLY RATES (NO SUMMED OR 4-MONTH TOTALS)
    const seoRate = t.seoPerSiteMo;
    const gadsM1Rate = t.gadsM1PerSite;
    const gadsM24Rate = t.gadsM24PerSiteMo;
    const socialMo = t.socialPerSiteMo * mult;

    const seoSub =
      currentBrand === "both"
        ? `Separate service per website · Beds To Go (${fmt(seoRate)}/mo) & Billion Brothers (${fmt(seoRate)}/mo)`
        : `${brandName.replace(" Only", "")} · Local York SEO, schema & monthly reporting`;

    const gadsM1Sub =
      currentBrand === "both"
        ? `Per website (${fmt(gadsM1Rate)} BTG / ${fmt(gadsM1Rate)} BB) · Account setup, GMC feeds & launch`
        : `${brandName.replace(" Only", "")} · Account setup, product feed sync & Month 1 launch`;

    const gadsM24Sub =
      currentBrand === "both"
        ? `Per website across Months 2, 3 & 4 · Weekly pruning, bid tuning & A/B testing`
        : `${brandName.replace(" Only", "")} across Months 2, 3 & 4 · Weekly optimization`;

    const socialDesc = currentBrand === "both" ? t.socialDescBoth : t.socialDescSingle;

    est2Subtitle.textContent = `Transparent per-service monthly rates · ${brandName}`;
    est2Total.textContent = `From ${fmt(Math.min(seoRate, socialMo))}/mo`;
    est2Lines.innerHTML =
      lineHTML(
        "1. SEO Program (Months 1–4 / 120 Days)",
        seoSub,
        `${fmt(seoRate)} / mo`,
        currentBrand === "both" ? "Per website" : "Single site"
      ) +
      lineHTML(
        "2a. Google Ads — Month 1 (Setup + Launch)",
        gadsM1Sub,
        fmt(gadsM1Rate),
        currentBrand === "both" ? "Per site · Month 1 only" : "Month 1 setup"
      ) +
      lineHTML(
        "2b. Google Ads — Months 2–4 (Ongoing)",
        gadsM24Sub,
        `${fmt(gadsM24Rate)} / mo`,
        currentBrand === "both" ? "Per site · M2–4 drop" : "Months 2–4"
      ) +
      lineHTML(
        "3. Meta & TikTok Content, Bulk & AI Videos + Ads",
        socialDesc,
        `${fmt(socialMo)} / mo`,
        currentBrand === "both" ? "Ongoing sprint · Paid ads" : "Single-brand sprint"
      );

    // TRANSPARENT RATE SUMMARY STRIP
    recScopeLabel.textContent = `${brandName} · ${t.shortName}`;
    recEst1.textContent = fmt(sitesSum);
    recEst2.textContent =
      currentBrand === "both"
        ? `SEO ${fmt(seoRate)}/mo · Ads ${fmt(gadsM1Rate)}→${fmt(gadsM24Rate)}/site · Social ${fmt(socialMo)}/mo`
        : `SEO ${fmt(seoRate)}/mo · Ads ${fmt(gadsM1Rate)}→${fmt(gadsM24Rate)} · Social ${fmt(socialMo)}/mo`;
    if (recGrandTotal) {
      recGrandTotal.textContent = "0% Markup · Direct Ad Spend";
    }

    renderScrollBoard(activeScrollStep);
  }

  document.querySelectorAll("[data-tier]").forEach((btn) => {
    btn.addEventListener("click", () => {
      currentTier = btn.dataset.tier;
      document.querySelectorAll("[data-tier]").forEach((b) => b.classList.remove("is-active"));
      btn.classList.add("is-active");
      renderEstimates();
    });
  });

  document.querySelectorAll("[data-brand]").forEach((btn) => {
    btn.addEventListener("click", () => {
      currentBrand = btn.dataset.brand;
      document.querySelectorAll("[data-brand]").forEach((b) => b.classList.remove("is-active"));
      btn.classList.add("is-active");
      renderEstimates();
    });
  });

  /* ========================================================================
     6. SCOPE GUARDRAILS ACCORDION
     ======================================================================== */
  document.querySelectorAll(".acc-trigger").forEach((trigger) => {
    trigger.addEventListener("click", () => {
      const item = trigger.closest(".acc-item");
      const panel = item.querySelector(".acc-panel");
      const isOpen = item.classList.contains("is-open");

      document.querySelectorAll(".acc-item").forEach((other) => {
        other.classList.remove("is-open");
        other.querySelector(".acc-trigger").setAttribute("aria-expanded", "false");
        other.querySelector(".acc-panel").style.maxHeight = null;
      });

      if (!isOpen) {
        item.classList.add("is-open");
        trigger.setAttribute("aria-expanded", "true");
        panel.style.maxHeight = panel.scrollHeight + "px";
      }
    });
  });

  // Initial render
  renderEstimates();
})();
