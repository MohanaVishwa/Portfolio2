(() => {
  'use strict';

  const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (!prefersReducedMotion) {
    document.documentElement.classList.add('js-enhanced');
  }

  /* ========================================================================
     1. Sticky Header, Scroll Progress Bar & Ambient Parallax
     ======================================================================== */
  const header = document.getElementById('site-header');
  const progressBar = document.getElementById('scroll-progress-bar');
  const parallaxOrbs = Array.from(document.querySelectorAll('[data-parallax]'));
  const navLinks = Array.from(document.querySelectorAll('.nav-link'));
  const observedSections = navLinks
    .map((link) => {
      const id = link.getAttribute('href');
      return id && id.startsWith('#') ? document.querySelector(id) : null;
    })
    .filter(Boolean);

  let scrollTicking = false;
  const updateScrollEffects = () => {
    const y = window.scrollY;
    if (header) {
      header.classList.toggle('is-scrolled', y > 12);
    }

    if (progressBar) {
      const docHeight = document.documentElement.scrollHeight - window.innerHeight;
      const pct = docHeight > 0 ? Math.min(100, Math.max(0, (y / docHeight) * 100)) : 0;
      progressBar.style.width = `${pct.toFixed(2)}%`;
    }

    if (!prefersReducedMotion) {
      parallaxOrbs.forEach((orb) => {
        const factor = Number(orb.dataset.parallax) || 0;
        orb.style.transform = `translate3d(0, ${(y * factor).toFixed(1)}px, 0)`;
      });
    }
    scrollTicking = false;
  };

  window.addEventListener(
    'scroll',
    () => {
      if (!scrollTicking) {
        window.requestAnimationFrame(updateScrollEffects);
        scrollTicking = true;
      }
    },
    { passive: true }
  );
  updateScrollEffects();

  if ('IntersectionObserver' in window && observedSections.length > 0) {
    const navObserver = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          const activeId = `#${entry.target.id}`;
          navLinks.forEach((link) => {
            link.classList.toggle('is-active', link.getAttribute('href') === activeId);
          });
        });
      },
      { rootMargin: '-35% 0px -55% 0px', threshold: 0 }
    );
    observedSections.forEach((sec) => navObserver.observe(sec));
  }

  /* ========================================================================
     2. Scroll Reveal Choreography for Bento Grid Tiles
     ======================================================================== */
  const revealItems = Array.from(document.querySelectorAll('.reveal-up'));
  if (!prefersReducedMotion && 'IntersectionObserver' in window && revealItems.length > 0) {
    const revealObserver = new IntersectionObserver(
      (entries, observer) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('is-visible');
            observer.unobserve(entry.target);
          }
        });
      },
      { rootMargin: '0px 0px -8% 0px', threshold: 0.08 }
    );

    revealItems.forEach((el) => {
      const rect = el.getBoundingClientRect();
      if (rect.top < window.innerHeight * 0.95) {
        el.classList.add('is-visible');
      } else {
        revealObserver.observe(el);
      }
    });
  } else {
    revealItems.forEach((el) => el.classList.add('is-visible'));
  }

  /* ========================================================================
     3. Interactive 3D Hero Stage (3D Polyhedron Canvas + Perspective Rig)
     ======================================================================== */
  const stageEl = document.getElementById('hero-3d-stage');
  const rigEl = document.getElementById('hero-3d-rig');
  const coordEl = stageEl ? stageEl.querySelector('.stage-coord-tl') : null;
  const canvas3d = document.getElementById('hero-3d-canvas');

  let targetTiltX = 3;
  let targetTiltY = -5;
  let pointerSpinX = 0;
  let pointerSpinY = 0;

  if (stageEl && rigEl && !prefersReducedMotion) {
    stageEl.addEventListener('pointermove', (event) => {
      const rect = stageEl.getBoundingClientRect();
      const nx = ((event.clientX - rect.left) / rect.width - 0.5) * 2;
      const ny = ((event.clientY - rect.top) / rect.height - 0.5) * 2;

      targetTiltX = -ny * 7;
      targetTiltY = nx * 8;
      pointerSpinY = nx * 0.7;
      pointerSpinX = ny * 0.5;

      rigEl.style.setProperty('--rx', `${targetTiltX.toFixed(2)}deg`);
      rigEl.style.setProperty('--ry', `${targetTiltY.toFixed(2)}deg`);

      if (coordEl) {
        coordEl.textContent = `X: ${nx.toFixed(2)} / Y: ${ny.toFixed(2)}`;
      }
    });

    stageEl.addEventListener('pointerleave', () => {
      rigEl.style.setProperty('--rx', '3deg');
      rigEl.style.setProperty('--ry', '-5deg');
      pointerSpinX = 0;
      pointerSpinY = 0;
      if (coordEl) {
        coordEl.textContent = 'X: 0.00 / Y: 0.00';
      }
    });
  }

  if (canvas3d) {
    const ctx = canvas3d.getContext('2d');
    if (ctx) {
      const size = 440;
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas3d.width = size * dpr;
      canvas3d.height = size * dpr;
      ctx.scale(dpr, dpr);

      // 3D Octahedron + Inner Cube Vertices (Strict Palette Colors)
      const phi = (1 + Math.sqrt(5)) / 2;
      const rawVerts = [
        [-1, phi, 0], [1, phi, 0], [-1, -phi, 0], [1, -phi, 0],
        [0, -1, phi], [0, 1, phi], [0, -1, -phi], [0, 1, -phi],
        [phi, 0, -1], [phi, 0, 1], [-phi, 0, -1], [-phi, 0, 1],
      ].map(([x, y, z]) => {
        const len = Math.hypot(x, y, z);
        return [x / len, y / len, z / len];
      });

      const faces = [
        [0, 11, 5], [0, 5, 1], [0, 1, 7], [0, 7, 10], [0, 10, 11],
        [1, 5, 9], [5, 11, 4], [11, 10, 2], [10, 7, 6], [7, 1, 8],
        [3, 9, 4], [3, 4, 2], [3, 2, 6], [3, 6, 8], [3, 8, 9],
        [4, 9, 5], [2, 4, 11], [6, 2, 10], [8, 6, 7], [9, 8, 1],
      ];

      let angleX = 0.45;
      let angleY = 0.65;

      const project = ([x, y, z]) => {
        const cosY = Math.cos(angleY);
        const sinY = Math.sin(angleY);
        const cosX = Math.cos(angleX);
        const sinX = Math.sin(angleX);

        const x1 = x * cosY - z * sinY;
        const z1 = x * sinY + z * cosY;
        const y2 = y * cosX - z1 * sinX;
        const z2 = y * sinX + z1 * cosX;

        const fov = 3.2;
        const scale = (fov / (fov - z2)) * 98;
        return {
          x: size / 2 + x1 * scale,
          y: size / 2 - 42 + y2 * scale,
          z: z2,
        };
      };

      const draw3DScene = () => {
        ctx.clearRect(0, 0, size, size);

        // Subtle orbital ring behind the polyhedron
        ctx.save();
        ctx.translate(size / 2, size / 2 - 42);
        ctx.rotate(angleY * 0.25);
        ctx.beginPath();
        ctx.ellipse(0, 0, 148, 48, 0.28, 0, Math.PI * 2);
        ctx.strokeStyle = 'rgba(41, 37, 51, 0.24)';
        ctx.lineWidth = 1;
        ctx.setLineDash([4, 6]);
        ctx.stroke();
        ctx.restore();

        const projected = rawVerts.map(project);
        const sortedFaces = faces
          .map((face, index) => {
            const pts = face.map((i) => projected[i]);
            const avgZ = (pts[0].z + pts[1].z + pts[2].z) / 3;
            return { pts, avgZ, index };
          })
          .sort((a, b) => a.avgZ - b.avgZ);

        sortedFaces.forEach(({ pts, avgZ, index }) => {
          ctx.beginPath();
          ctx.moveTo(pts[0].x, pts[0].y);
          ctx.lineTo(pts[1].x, pts[1].y);
          ctx.lineTo(pts[2].x, pts[2].y);
          ctx.closePath();

          if (avgZ > 0) {
            ctx.fillStyle = index % 4 === 0
              ? 'rgba(249, 233, 168, 0.78)'
              : index % 2 === 0
                ? 'rgba(232, 223, 255, 0.75)'
                : 'rgba(255, 255, 255, 0.78)';
            ctx.fill();
            ctx.strokeStyle = '#292533';
            ctx.lineWidth = 1.25;
          } else {
            ctx.fillStyle = 'rgba(232, 223, 255, 0.22)';
            ctx.fill();
            ctx.strokeStyle = 'rgba(41, 37, 51, 0.24)';
            ctx.lineWidth = 0.85;
          }
          ctx.stroke();
        });

        // Accent vertex nodes
        projected.forEach((p) => {
          if (p.z > 0.25) {
            ctx.beginPath();
            ctx.arc(p.x, p.y, 3.2, 0, Math.PI * 2);
            ctx.fillStyle = '#F9E9A8';
            ctx.fill();
            ctx.strokeStyle = '#292533';
            ctx.lineWidth = 1;
            ctx.stroke();
          }
        });
      };

      draw3DScene();

      if (!prefersReducedMotion) {
        let lastTime = performance.now();
        const animate3D = (now) => {
          const dt = Math.min(0.05, (now - lastTime) / 1000);
          lastTime = now;
          angleY += dt * (0.45 + pointerSpinY);
          angleX += dt * (0.22 + pointerSpinX);
          draw3DScene();
          window.requestAnimationFrame(animate3D);
        };
        window.requestAnimationFrame(animate3D);
      }
    }
  }

  /* ========================================================================
     4. Glass Bento Specular Sheen & Magnetic Button Micro-Interactions
     ======================================================================== */
  if (!prefersReducedMotion) {
    const bentoCards = Array.from(document.querySelectorAll('.bento-card'));
    bentoCards.forEach((card) => {
      card.addEventListener('pointermove', (event) => {
        const rect = card.getBoundingClientRect();
        const x = event.clientX - rect.left;
        const y = event.clientY - rect.top;
        card.style.setProperty('--mx', `${x.toFixed(1)}px`);
        card.style.setProperty('--my', `${y.toFixed(1)}px`);
      });
    });

    const magneticBtns = Array.from(document.querySelectorAll('.magnetic-btn'));
    magneticBtns.forEach((btn) => {
      btn.addEventListener('pointermove', (event) => {
        const rect = btn.getBoundingClientRect();
        const dx = (event.clientX - (rect.left + rect.width / 2)) * 0.12;
        const dy = (event.clientY - (rect.top + rect.height / 2)) * 0.16;
        btn.style.transform = `translate(${dx.toFixed(1)}px, ${dy.toFixed(1)}px)`;
      });
      btn.addEventListener('pointerleave', () => {
        btn.style.transform = '';
      });
    });
  }

  /* ========================================================================
     5. Kinetic Typography Ribbon Pause/Resume Control
     ======================================================================== */
  const ribbonEl = document.querySelector('.kinetic-ribbon');
  const ribbonToggle = document.getElementById('ribbon-toggle');

  if (ribbonEl && ribbonToggle) {
    ribbonToggle.addEventListener('click', () => {
      const paused = ribbonEl.classList.toggle('is-paused');
      ribbonToggle.textContent = paused ? 'Play' : 'Pause';
      ribbonToggle.setAttribute('aria-pressed', String(paused));
      ribbonToggle.setAttribute(
        'aria-label',
        paused ? 'Resume kinetic typography ticker' : 'Pause kinetic typography ticker'
      );
    });
  }

  /* ========================================================================
     6. Mobile Navigation Drawer
     ======================================================================== */
  const menuToggle = document.getElementById('menu-toggle');
  const mobileDrawer = document.getElementById('mobile-drawer');
  const mobileLinks = Array.from(document.querySelectorAll('.mobile-nav-link'));

  const setDrawerState = (open) => {
    if (!menuToggle || !mobileDrawer) return;
    menuToggle.setAttribute('aria-expanded', String(open));
    menuToggle.setAttribute('aria-label', open ? 'Close navigation menu' : 'Open navigation menu');
    mobileDrawer.hidden = !open;
  };

  if (menuToggle && mobileDrawer) {
    menuToggle.addEventListener('click', () => {
      const isExpanded = menuToggle.getAttribute('aria-expanded') === 'true';
      setDrawerState(!isExpanded);
    });

    mobileLinks.forEach((link) => {
      link.addEventListener('click', () => setDrawerState(false));
    });

    document.addEventListener('keydown', (event) => {
      if (event.key === 'Escape' && menuToggle.getAttribute('aria-expanded') === 'true') {
        setDrawerState(false);
        menuToggle.focus();
      }
    });
  }

  /* ========================================================================
     7. Hero Interactive Specimen Tabs & Geometry Nodes
     ======================================================================== */
  const specimenTabs = Array.from(document.querySelectorAll('.specimen-tab'));
  const specimenPanels = {
    logic: document.getElementById('specimen-logic'),
    schema: document.getElementById('specimen-schema'),
    geometry: document.getElementById('specimen-geometry'),
  };

  specimenTabs.forEach((tab) => {
    tab.addEventListener('click', () => {
      const key = tab.dataset.specimen;
      specimenTabs.forEach((t) => {
        const active = t === tab;
        t.classList.toggle('is-active', active);
        t.setAttribute('aria-selected', String(active));
      });

      Object.entries(specimenPanels).forEach(([panelKey, panelEl]) => {
        if (!panelEl) return;
        const show = panelKey === key;
        panelEl.hidden = !show;
        panelEl.classList.toggle('is-active', show);
      });
    });
  });

  const geoDescriptions = [
    'Breaking down problems with DSA, OOP, and clean Python execution.',
    'Structuring relational tables and reliable CRUD workflows with MySQL & SQL.',
    'Translating backend logic into responsive, readable interfaces with HTML & CSS.',
  ];
  const geoNodes = Array.from(document.querySelectorAll('.geo-node'));
  const geoCaption = document.getElementById('geo-caption');

  geoNodes.forEach((node) => {
    node.addEventListener('click', () => {
      const idx = Number(node.dataset.geoStep);
      geoNodes.forEach((n) => n.classList.toggle('is-selected', n === node));
      if (geoCaption && geoDescriptions[idx]) {
        geoCaption.textContent = geoDescriptions[idx];
      }
    });
  });

  /* ========================================================================
     8. Interactive Skill Token Context Callout
     ======================================================================== */
  const skillTokens = Array.from(document.querySelectorAll('.skill-token'));
  const skillContextText = document.getElementById('skill-context-text');

  skillTokens.forEach((token) => {
    token.addEventListener('click', () => {
      skillTokens.forEach((t) => t.classList.toggle('is-active', t === token));
      if (skillContextText && token.dataset.skillContext) {
        skillContextText.textContent = `${token.textContent.trim()} — ${token.dataset.skillContext}`;
      }
    });
  });

  /* ========================================================================
     9. Project 01 — Hostel Management Dashboard Preview
     ======================================================================== */
  const hostelNavBtns = Array.from(document.querySelectorAll('.hostel-nav-btn'));
  const hostelPanelTitle = document.getElementById('hostel-panel-title');
  const hostelTitles = {
    records: 'Resident Directory',
    rooms: 'Room Allocation Matrix',
    crud: 'PyMySQL Query Console',
  };
  const hostelPanes = {
    records: document.getElementById('hostel-records'),
    rooms: document.getElementById('hostel-rooms'),
    crud: document.getElementById('hostel-crud'),
  };

  hostelNavBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      const view = btn.dataset.hostelView;
      hostelNavBtns.forEach((b) => b.classList.toggle('is-active', b === btn));
      if (hostelPanelTitle && hostelTitles[view]) {
        hostelPanelTitle.textContent = hostelTitles[view];
      }
      Object.entries(hostelPanes).forEach(([paneKey, paneEl]) => {
        if (!paneEl) return;
        const show = paneKey === view;
        paneEl.hidden = !show;
        paneEl.classList.toggle('is-active', show);
      });
    });
  });

  /* ========================================================================
     10. Project 02 — Weather Application GUI & JSON Preview
     ======================================================================== */
  const weatherData = {
    dindigul: {
      city: 'Dindigul, IN',
      temp: 31,
      condition: 'Partly Cloudy',
      humidity: '58%',
      wind: '12 km/h',
    },
    chennai: {
      city: 'Chennai, IN',
      temp: 33,
      condition: 'Coastal Breeze',
      humidity: '71%',
      wind: '18 km/h',
    },
    bengaluru: {
      city: 'Bengaluru, IN',
      temp: 25,
      condition: 'Clear Sky',
      humidity: '49%',
      wind: '10 km/h',
    },
  };

  const cityChips = Array.from(document.querySelectorAll('.city-chip'));
  const weatherModeBtns = Array.from(document.querySelectorAll('[data-weather-mode]'));
  const weatherGuiPane = document.getElementById('weather-gui-pane');
  const weatherJsonPane = document.getElementById('weather-json-pane');
  const weatherCityEl = document.getElementById('weather-city');
  const weatherTempEl = document.getElementById('weather-temp');
  const weatherCondEl = document.getElementById('weather-cond');
  const weatherHumidityEl = document.getElementById('weather-humidity');
  const weatherWindEl = document.getElementById('weather-wind');
  const weatherJsonCodeEl = document.getElementById('weather-json-code');

  const renderWeatherCity = (cityKey) => {
    const info = weatherData[cityKey];
    if (!info) return;

    if (weatherCityEl) weatherCityEl.textContent = info.city;
    if (weatherTempEl) weatherTempEl.innerHTML = `${info.temp}&deg;C`;
    if (weatherCondEl) weatherCondEl.textContent = info.condition;
    if (weatherHumidityEl) weatherHumidityEl.textContent = info.humidity;
    if (weatherWindEl) weatherWindEl.textContent = info.wind;

    if (weatherJsonCodeEl) {
      weatherJsonCodeEl.textContent = JSON.stringify(
        {
          location: info.city,
          temp_c: info.temp,
          condition: info.condition,
          humidity: info.humidity,
          wind: info.wind,
          source: 'REST API',
        },
        null,
        2
      );
    }
  };

  cityChips.forEach((chip) => {
    chip.addEventListener('click', () => {
      cityChips.forEach((c) => c.classList.toggle('is-active', c === chip));
      renderWeatherCity(chip.dataset.city);
    });
  });

  weatherModeBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      const mode = btn.dataset.weatherMode;
      weatherModeBtns.forEach((b) => b.classList.toggle('is-active', b === btn));
      if (weatherGuiPane && weatherJsonPane) {
        const showGui = mode === 'gui';
        weatherGuiPane.hidden = !showGui;
        weatherJsonPane.hidden = showGui;
      }
    });
  });

  /* ========================================================================
     11. Project 03 — Responsive Portfolio Preview Toggle
     ======================================================================== */
  const viewportBtns = Array.from(document.querySelectorAll('[data-viewport]'));
  const wireframeEl = document.getElementById('portfolio-wireframe');

  viewportBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      const mode = btn.dataset.viewport;
      viewportBtns.forEach((b) => b.classList.toggle('is-active', b === btn));
      if (wireframeEl) {
        wireframeEl.classList.toggle('is-mobile', mode === 'mobile');
        wireframeEl.classList.toggle('is-desktop', mode !== 'mobile');
      }
    });
  });

  /* ========================================================================
     12. Copy Email Interaction
     ======================================================================== */
  const copyBtn = document.getElementById('copy-email-btn');
  const copyLabel = document.getElementById('copy-email-label');
  let copyTimer = null;

  const fallbackCopy = (text) => {
    const textarea = document.createElement('textarea');
    textarea.value = text;
    textarea.setAttribute('readonly', '');
    textarea.style.position = 'fixed';
    textarea.style.opacity = '0';
    document.body.appendChild(textarea);
    textarea.select();
    let ok = false;
    try {
      ok = document.execCommand('copy');
    } catch (_) {
      ok = false;
    }
    document.body.removeChild(textarea);
    return ok;
  };

  if (copyBtn && copyLabel) {
    copyBtn.addEventListener('click', async () => {
      const email = copyBtn.dataset.email || 'amohanavishwa@gmail.com';
      let copied = false;

      if (navigator.clipboard && window.isSecureContext) {
        try {
          await navigator.clipboard.writeText(email);
          copied = true;
        } catch (_) {
          copied = fallbackCopy(email);
        }
      } else {
        copied = fallbackCopy(email);
      }

      if (copied) {
        copyBtn.classList.add('is-copied');
        copyLabel.textContent = 'Copied!';
        window.clearTimeout(copyTimer);
        copyTimer = window.setTimeout(() => {
          copyBtn.classList.remove('is-copied');
          copyLabel.textContent = 'Copy email';
        }, 2200);
      }
    });
  }
})();
