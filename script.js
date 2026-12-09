(() => {
  'use strict';

  /* ========================================================================
     1. Sticky Header Scroll State & Active Nav Highlighting
     ======================================================================== */
  const header = document.getElementById('site-header');
  const navLinks = Array.from(document.querySelectorAll('.nav-link'));
  const observedSections = navLinks
    .map((link) => {
      const id = link.getAttribute('href');
      return id && id.startsWith('#') ? document.querySelector(id) : null;
    })
    .filter(Boolean);

  const updateHeaderOnScroll = () => {
    if (!header) return;
    header.classList.toggle('is-scrolled', window.scrollY > 12);
  };

  window.addEventListener('scroll', updateHeaderOnScroll, { passive: true });
  updateHeaderOnScroll();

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
     2. Mobile Navigation Drawer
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
     3. Hero Interactive Specimen Tabs & Geometry Nodes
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
     4. Project 01 — Hostel Management Dashboard Preview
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
     5. Project 02 — Weather Application GUI & JSON Preview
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
     6. Project 03 — Responsive Portfolio Preview Toggle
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
     7. Copy Email Interaction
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
