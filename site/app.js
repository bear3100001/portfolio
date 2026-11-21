/*
  The homepage is the portfolio. Routing is just the URL hash:
    #                    → hero sentence
    #/schedule-assistant → that project
  so the browser's back button, deep links and refresh all work.
*/
(() => {
  const projects = window.PROJECTS;
  const profile = window.PROFILE;
  const body = document.body;
  const root = document.documentElement;
  const view = document.getElementById("project");
  const strip = document.getElementById("strip");
  const card = document.getElementById("profile");
  const profileGlyph = document.querySelector('[popovertarget="profile"]');
  const glyphs = [...document.querySelectorAll(".glyph[data-project]")];
  const reduceMotion = matchMedia("(prefers-reduced-motion: reduce)");

  const byId = (id) => projects.find((p) => p.id === id);
  const isRoute = (id) => id === "about" || !!byId(id);
  const glyphFor = (id) => (id === "about" ? profileGlyph : glyphs.find((g) => g.dataset.project === id));
  const iconFor = (id) => document.querySelector(`.glyph[data-project="${id}"] img`).getAttribute("src");
  const pad = (n) => String(n).padStart(2, "0");
  const total = pad(projects.length);

  let current = null;

  /* ── Labels and project strip, derived from the data ── */
  projects.forEach((p, i) => {
    const glyph = glyphs.find((g) => g.dataset.project === p.id);
    if (glyph) {
      const label = p.draft ? "Coming soon" : `${pad(i + 1)}  ${p.title}`;
      glyph.dataset.label = label;
      glyph.setAttribute("aria-label", `Project ${i + 1}: ${p.draft ? "coming soon" : p.title}`);
      glyph.addEventListener("click", () => go(p.id));
    }

    const b = document.createElement("button");
    b.type = "button";
    b.dataset.project = p.id;
    b.setAttribute("aria-label", p.draft ? `Project ${i + 1}, coming soon` : p.title);
    b.innerHTML = `<img src="${iconFor(p.id)}" alt="">`;
    b.addEventListener("click", () => go(p.id));
    strip.append(b);
  });

  // The profile drawing leads the strip, so the CV is one click from any project
  const aboutBtn = document.createElement("button");
  aboutBtn.type = "button";
  aboutBtn.dataset.project = "about";
  aboutBtn.setAttribute("aria-label", "About and CV");
  aboutBtn.innerHTML = `<img src="${profileGlyph.querySelector("img").getAttribute("src")}" alt="">`;
  aboutBtn.addEventListener("click", () => go("about"));
  strip.prepend(aboutBtn);

  /* ── Rendering ── */
  const stagger = (i) => `style="--i:${i}"`;

  function template(p) {
    const n = projects.indexOf(p) + 1;
    const head = `
      <div class="p-intro" ${stagger(0)}>
        <img class="emblem" src="${iconFor(p.id)}" alt="">
        <p class="p-index"><em>${pad(n)}</em> / ${total}</p>
        <h2 class="p-title">${p.title}</h2>
        ${p.meta ? `<p class="p-meta">${p.meta}</p>` : ""}
        ${p.summary ? `<p class="p-summary">${p.summary}</p>` : ""}
        ${p.link ? `<a class="p-link" href="${p.link}" target="_blank" rel="noopener">${p.linkLabel || "View the source"} ↗</a>` : ""}
      </div>`;
    if (p.draft) return head;

    const rows = [
      ["The problem", p.problem && `<p>${p.problem}</p>`],
      ["What I made", p.created && `<p>${p.created}</p>${steps(p.steps)}${p.note ? `<p class="note">${p.note}</p>` : ""}`],
      ["Built with", p.tools && p.tools.join(" <i>.</i> ")],
      ["Outcome", p.outcome && `<p>${p.outcome}</p>`],
    ].filter(([, html]) => html);

    return `${head}
      <dl class="p-details">
        ${rows
          .map(([dt, dd], i) => `<div ${stagger(i + 1)}><dt>${dt}</dt><dd${dt === "Built with" ? ' class="tools"' : ""}>${dd}</dd></div>`)
          .join("")}
      </dl>`;
  }

  function aboutTemplate() {
    const dot = " <i>.</i> ";
    return `
      <div class="p-intro" ${stagger(0)}>
        <img class="emblem" src="${profileGlyph.querySelector("img").getAttribute("src")}" alt="">
        <p class="p-index"><em>About</em></p>
        <h2 class="p-title">${profile.title}</h2>
        <p class="p-meta">${profile.meta}</p>
        ${profile.bio.map((t) => `<p class="p-summary">${t}</p>`).join("")}
        <p class="p-skills">${profile.skills.join(dot)}</p>
      </div>
      <dl class="p-details cv">
        ${profile.experience
          .map(
            (x, i) => `<div ${stagger(i + 1)}>
              <dt>${x.dates}</dt>
              <dd><h3>${x.role}</h3><p>${x.text}</p><p class="tags">${x.tags.join(dot)}</p></dd>
            </div>`
          )
          .join("")}
      </dl>`;
  }

  /* ── Folio: portfolio pages, rebuilt as native layouts, that stack as you scroll ──
     Each page is a sticky card. A card taller than the screen scrolls until its
     bottom is in view, then holds while the next card slides up over it. */
  const folioImg = (b) => {
    const mods = ["hero", "fit", "fill", "narrow", "centre"].filter((m) => b[m]).map((m) => ` pg-fig--${m}`).join("");
    const cls = `pg-fig${mods}`;
    const full = b.full ? `assets/folio/${b.full}` : b.vector ? `assets/folio/${b.img}.svg` : `assets/folio/${b.img}-l.jpg`;
    const zoom = b.full || b.vector ? ' data-zoom="vector"' : "";
    const zones = b.zones
      ? `<svg class="pg-zones" viewBox="0 0 ${b.zoneBox.join(" ")}" aria-hidden="true">${b.zones
          .map(([x, y, w, h], i) => `<rect data-i="${i}" x="${x}" y="${y}" width="${w}" height="${h}"/>`)
          .join("")}</svg>`
      : "";
    const mark = (b.mark ? `<span class="pg-mark" aria-hidden="true">${b.mark}</span>` : "") + zones;
    const markAttr = b.mark ? ` data-mark="${b.mark}"` : "";
    if (b.vector)
      return `<figure class="${cls}"><img src="assets/folio/${b.img}.svg" loading="lazy" decoding="async" alt="${b.alt}" data-full="${full}"${zoom}></figure>`;
    return `<figure class="${cls}"><picture>
      <source media="(min-width: 901px)" srcset="assets/folio/${b.img}-l.jpg">
      <img src="assets/folio/${b.img}-s.jpg" loading="lazy" decoding="async" alt="${b.alt}" data-full="${full}"${zoom}${markAttr}>
    </picture>${mark}</figure>`;
  };

  /* Day / night comparison: the night render sits over the day one and is revealed
     up to the divider through a soft-edged mask. */
  const compareFig = (b) => {
    const pic = (name, alt) => `<picture>
      <source media="(min-width: 901px)" srcset="assets/folio/${name}-l.jpg">
      <img src="assets/folio/${name}-s.jpg" decoding="async" alt="${alt}" draggable="false">
    </picture>`;
    const mark = b.mark ? `<span class="pg-mark" aria-hidden="true">${b.mark}</span>` : "";
    const moon = `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M20 14.5A8 8 0 0 1 9.5 4a8 8 0 1 0 10.5 10.5Z"/></svg>`;
    const sun = `<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="4"/><path d="M12 2v2.5M12 19.5V22M2 12h2.5M19.5 12H22M4.9 4.9l1.8 1.8M17.3 17.3l1.8 1.8M4.9 19.1l1.8-1.8M17.3 6.7l1.8-1.8"/></svg>`;
    return `<figure class="pg-fig pg-fig--hero cmp" style="--pos:50%">
      ${pic(b.compare.day, `${b.alt}, daytime render`)}
      <div class="cmp-night">${pic(b.compare.night, `${b.alt}, evening render`)}</div>
      <div class="cmp-strip">
        <span class="cmp-line"></span>
        <span class="cmp-handle" role="slider" tabindex="0" aria-label="Evening and daytime renders: drag to compare"
          aria-valuemin="0" aria-valuemax="100" aria-valuenow="50" aria-valuetext="Half evening, half daytime">
          <span class="cmp-opt cmp-opt--night" data-go="100" title="Show the evening render">${moon}</span>
          <span class="cmp-opt cmp-opt--day" data-go="0" title="Show the daytime render">${sun}</span>
        </span>
      </div>
      ${mark}
    </figure>`;
  };

  function initCompare(fig) {
    const strip = fig.querySelector(".cmp-strip");
    const handle = fig.querySelector(".cmp-handle");
    let pos = 50; // shown position, % from the left
    let target = 50; // where it is heading
    let touched = false; // once the visitor moves it, scrolling no longer does
    let raf = 0;
    const paint = () => {
      fig.style.setProperty("--pos", `${pos.toFixed(2)}%`);
      handle.setAttribute("aria-valuenow", Math.round(pos));
      handle.setAttribute("aria-valuetext", pos > 97 ? "Evening render" : pos < 3 ? "Daytime render" : `${Math.round(pos)}% evening`);
      fig.classList.toggle("is-night", pos > 97);
      fig.classList.toggle("is-day", pos < 3);
      fig.classList.toggle("is-all-night", pos > 99.5);
      fig.classList.toggle("is-all-day", pos < 0.5);
    };
    // Glide towards the target instead of jumping, for a smooth drag and smooth snaps
    const glide = () => {
      raf = 0;
      pos += (target - pos) * (reduceMotion.matches ? 1 : 0.22);
      if (Math.abs(target - pos) < 0.05) pos = target;
      paint();
      if (pos !== target) raf = requestAnimationFrame(glide);
    };
    const goTo = (p) => {
      target = Math.min(100, Math.max(0, p));
      raf || (raf = requestAnimationFrame(glide));
    };
    const fromX = (x) => {
      const r = fig.getBoundingClientRect();
      return ((x - r.left) / r.width) * 100;
    };

    // First time the render comes into view: a small nudge to the left that bounces back to the middle
    let bounced = false;
    const bounce = () => {
      if (bounced || touched || reduceMotion.matches) return;
      bounced = true;
      const t0 = performance.now();
      const step = (now) => {
        if (touched) return;
        const t = (now - t0) / 1000;
        pos = 50 - 13 * Math.exp(-3.2 * t) * Math.sin((2 * Math.PI * t) / 0.85);
        target = pos;
        paint();
        if (t < 1.9) requestAnimationFrame(step);
        else { pos = target = 50; paint(); }
      };
      requestAnimationFrame(step);
    };
    const io = new IntersectionObserver((entries) => entries.forEach((e) => e.isIntersecting && bounce()), { root: view, threshold: 0.45 });
    io.observe(fig);

    // Drag the strip; a click on the moon or sun (without dragging) glides all the way across
    let start = null;
    strip.addEventListener("pointerdown", (e) => {
      touched = true;
      start = { x: e.clientX, go: e.target.closest("[data-go]")?.dataset.go, moved: false };
      strip.setPointerCapture(e.pointerId);
      fig.classList.add("is-dragging");
      e.preventDefault();
    });
    strip.addEventListener("pointermove", (e) => {
      if (!start) return;
      if (Math.abs(e.clientX - start.x) > 4) start.moved = true;
      if (start.moved) goTo(fromX(e.clientX));
    });
    const end = () => {
      if (!start) return;
      if (!start.moved && start.go !== undefined) goTo(Number(start.go));
      start = null;
      fig.classList.remove("is-dragging");
    };
    strip.addEventListener("pointerup", end);
    strip.addEventListener("pointercancel", end);
    handle.addEventListener("keydown", (e) => {
      const keys = { ArrowLeft: target - 5, ArrowRight: target + 5, Home: 0, End: 100 };
      if (!(e.key in keys)) return;
      touched = true;
      e.preventDefault();
      goTo(keys[e.key]);
    });
    // Once the render is scrolled past (covered by the next page or off screen), glide back to the middle
    const sheet = fig.closest(".sheet");
    const onPast = () => {
      const r = fig.getBoundingClientRect();
      const v = view.getBoundingClientRect();
      const covered = (parseFloat(sheet?.style.getPropertyValue("--cover")) || 0) > 0.5;
      const away = r.bottom < v.top || r.top > v.bottom;
      if ((covered || away) && !start && target !== 50) {
        touched = false;
        goTo(50);
      }
    };
    view.addEventListener("scroll", onPast, { passive: true });
    paint();
    return () => { io.disconnect(); view.removeEventListener("scroll", onPast); cancelAnimationFrame(raf); };
  }

  /* Section key: hovering a room highlights its legend line, and hovering a line highlights the room */
  function initZones(svg) {
    let box = svg.parentElement;
    while (box && box !== view && !box.querySelector(".pg-legend")) box = box.parentElement;
    const items = [...(box?.querySelectorAll(".pg-legend li") || [])];
    const rects = [...svg.querySelectorAll("rect")];
    const fig = svg.closest("figure");
    const [W] = svg.viewBox.baseVal ? [svg.viewBox.baseVal.width] : [2000];
    // A hand-lettered note for each room, written onto the drawing with a leader line,
    // in the manner of an annotated section: a dot in the room, a loose curve out to the name.
    const NS = "http://www.w3.org/2000/svg";
    // A slight roughening so the lettering reads as pen on paper rather than a clean font
    const defs = document.createElementNS(NS, "defs");
    defs.innerHTML = `<filter id="pg-ink" x="-5%" y="-30%" width="110%" height="160%">
      <feTurbulence type="fractalNoise" baseFrequency="0.9" numOctaves="2" seed="4" result="n"/>
      <feDisplacementMap in="SourceGraphic" in2="n" scale="3.5" xChannelSelector="R" yChannelSelector="G"/>
    </filter>`;
    svg.prepend(defs);
    const notes = rects.map((r, i) => {
      const x = +r.getAttribute("x"), y = +r.getAttribute("y"), w = +r.getAttribute("width"), h = +r.getAttribute("height");
      const cx = x + w / 2, cy = y + h / 2;
      // Names sit in the open sky above the building; the leader drops to a dot in the room
      const lx = Math.min(Math.max(cx, W * 0.24), W * 0.76);
      const ly = 320;
      const name = items[i] ? items[i].textContent.trim() : "";
      const g = document.createElementNS(NS, "g");
      g.setAttribute("class", "pg-note");
      // Leader runs from the name down into the room and ends in a loose, hand-drawn arrowhead
      const tip = [cx, cy];
      const c2 = [cx + 18, cy - 120]; // last control point sets the direction of arrival
      const len = Math.hypot(tip[0] - c2[0], tip[1] - c2[1]);
      const ux = (tip[0] - c2[0]) / len, uy = (tip[1] - c2[1]) / len;
      const wing = (deg, l) => {
        const a = (deg * Math.PI) / 180;
        const bx = -(ux * Math.cos(a) - uy * Math.sin(a)), by = -(ux * Math.sin(a) + uy * Math.cos(a));
        return `M${tip[0]} ${tip[1]} l ${(bx * l).toFixed(1)} ${(by * l).toFixed(1)}`;
      };
      g.innerHTML = `<path class="pg-note-lead" pathLength="1" d="M${lx} ${ly + 22} C ${lx - 18} ${ly + 110}, ${c2[0]} ${c2[1]}, ${tip[0]} ${tip[1]}"/>
        <path class="pg-note-head" d="${wing(28, 46)} ${wing(-24, 40)}"/>
        <text x="${lx}" y="${ly}" text-anchor="middle" filter="url(#pg-ink)"><tspan class="pg-note-n">${i + 1}</tspan> ${name}</text>`;
      svg.append(g);
      return g;
    });
    // Keep the lettering the same on-screen size as the legend, however wide the drawing is shown
    const legendPx = parseFloat(getComputedStyle(items[0] || svg).fontSize) || 15;
    const fit = () => {
      const scale = svg.clientWidth / W || 1;
      svg.style.setProperty("--note-size", `${(legendPx * 1.05) / scale}px`);
      svg.style.setProperty("--note-halo", `${5 / scale}px`);
    };
    new ResizeObserver(fit).observe(svg);
    fit();
    const light = (i) => {
      notes.forEach((n, k) => n.classList.toggle("is-hot", k === i));
      items.forEach((li, k) => li.classList.toggle("is-hot", k === i));
    };
    rects.forEach((r, i) => {
      r.addEventListener("pointerenter", () => light(i));
      r.addEventListener("pointerleave", () => light(null));
    });
    items.forEach((li, i) => {
      if (!rects[i]) return;
      li.classList.add("is-linked");
      li.addEventListener("pointerenter", () => light(i));
      li.addEventListener("pointerleave", () => light(null));
    });
  }

  function folioBlock(b) {
    if (b.compare) return compareFig(b);
    if (b.row) return `<div class="pg-row" style="grid-template-columns:${b.row}">${b.blocks.map(folioBlock).join("")}</div>`;
    if (b.img) return folioImg(b);
    let html = "";
    if (b.title) html += `<h4 class="pg-title">${b.title}${b.sub ? `<span>${b.sub}</span>` : ""}</h4>`;
    if (b.lead) html += `<p class="pg-lead">${b.lead}</p>`;
    if (b.meta) html += `<p class="pg-meta">${b.meta.join("<br>")}</p>`;
    if (b.date) html += `<p class="pg-date">${b.date}</p>`;
    if (b.body) html += `<div class="pg-body${b.cols === 2 ? " pg-body--2" : ""}${b.wide ? " pg-body--wide" : ""}">${b.body.map((t) => `<p>${t}</p>`).join("")}</div>`;
    if (b.caption) html += `<p class="pg-caption">${b.caption}</p>`;
    if (b.legend) html += `<ol class="pg-legend">${b.legend.map((t) => `<li>${t}</li>`).join("")}</ol>`;
    return html;
  }

  function folioTemplate(p) {
    const n = projects.indexOf(p) + 1;
    const all = p.sections.flatMap((sec, si) => sec.pages.map((pg, pi) => ({ sec, si, pg, first: pi === 0 })));
    const index = p.sections
      .map((sec, i) => `<li><a href="#" data-sec="${i}"><span>${pad(i + 1)}</span>${sec.title}</a></li>`)
      .join("");
    const cards = all
      .map(({ sec, si, pg, first }) => `
        <i class="f-mark" data-sec="${si}"></i>
        <article class="sheet" data-sec="${si}">
          ${first ? `<header class="f-head"><span>${pad(si + 1)}</span><h3>${sec.title}</h3><p>${sec.subtitle || ""}</p></header>` : ""}
          ${pg.rows
            .map(
              (row) => `<div class="pg${row.spread ? " pg--spread" : ""}${row.centreLast ? " pg--centre-last" : ""}" style="--cols:${row.cols || "1fr"}; align-items:${row.align || "start"}">
                ${row.cells.map((cell) => `<div class="pg-col">${cell.map(folioBlock).join("")}</div>`).join("")}
              </div>`
            )
            .join("")}
          ${pg.caption || pg.date ? `<footer class="pg-foot"><span>${pg.caption || ""}</span><em>${pg.date || ""}</em></footer>` : ""}
        </article>`)
      .join("");

    // A slim bar replaces the side column, so the pages get the full width
    return `
      <div class="p-intro f-bar" ${stagger(0)}>
        <img class="emblem" src="${iconFor(p.id)}" alt="">
        <p class="p-index"><em>${pad(n)}</em> / ${total}</p>
        <h2 class="p-title">${p.title}</h2>
        <ol class="f-index">${index}</ol>
      </div>
      <div class="f-pages" ${stagger(1)}>${cards}</div>`;
  }

  let folioCleanup = () => {};
  function initFolio() {
    folioCleanup();
    const sheets = [...view.querySelectorAll(".sheet")];
    const links = [...view.querySelectorAll(".f-index a")];
    if (!sheets.length) return;

    // Screen height, and each card's resting offset (negative when it is taller than the screen)
    const stick = sheets.map(() => 0);
    const bar = view.querySelector(".f-bar");
    const foot = document.querySelector(".foot");
    let barH = 0;
    let footH = 0;
    const measure = () => {
      barH = getComputedStyle(bar).position === "sticky" ? bar.offsetHeight : 0;
      footH = foot.offsetHeight;
      const h = view.clientHeight - barH - footH;
      view.style.setProperty("--ph", `${h}px`);
      view.style.setProperty("--bar", `${barH}px`);
      view.style.setProperty("--foot", `${footH}px`);
      sheets.forEach((s, i) => {
        stick[i] = Math.min(0, h - s.offsetHeight);
        s.style.setProperty("--stick", `${stick[i] + barH}px`);
      });
      onScroll();
    };
    const ro = new ResizeObserver(measure);
    ro.observe(view);
    sheets.forEach((s) => ro.observe(s));

    // Eased depth: each covered page recedes in proportion to how far the next has risen
    const eased = sheets.map(() => 0);
    let raf = 0;
    const tick = () => {
      raf = 0;
      const top = view.getBoundingClientRect().top + barH;
      const h = view.clientHeight - barH - footH;
      let settling = false;
      let currentSec = sheets[0].dataset.sec;
      sheets.forEach((s, i) => {
        const next = sheets[i + 1];
        // Fully covered once the next card's top reaches the top of the screen
        const rest = next ? next.getBoundingClientRect().top - top : h;
        const target = next ? Math.min(1, Math.max(0, 1 - rest / h)) : 0;
        eased[i] += (target - eased[i]) * (reduceMotion.matches ? 1 : 0.2);
        if (Math.abs(target - eased[i]) > 0.001) settling = true;
        else eased[i] = target;
        s.style.setProperty("--cover", eased[i].toFixed(4));
        if (s.getBoundingClientRect().top - top < h * 0.5) currentSec = s.dataset.sec;
      });
      links.forEach((a) => a.classList.toggle("is-current", a.dataset.sec === currentSec));
      if (settling) raf = requestAnimationFrame(tick);
    };
    const onScroll = () => raf || (raf = requestAnimationFrame(tick));
    view.addEventListener("scroll", onScroll, { passive: true });

    // While scrolling, the top row and footer slide away; they return once scrolling pauses
    let rest = 0;
    const onMove = () => {
      body.classList.add("is-scrolling");
      clearTimeout(rest);
      rest = setTimeout(() => body.classList.remove("is-scrolling"), 550);
    };
    view.addEventListener("scroll", onMove, { passive: true });
    measure();
    const compares = [...view.querySelectorAll(".cmp")].map(initCompare);
    view.querySelectorAll(".pg-zones").forEach(initZones);

    links.forEach((a) =>
      a.addEventListener("click", (e) => {
        e.preventDefault();
        const mark = view.querySelector(`.f-mark[data-sec="${a.dataset.sec}"]`);
        const y = view.scrollTop + mark.getBoundingClientRect().top - view.getBoundingClientRect().top - barH;
        view.scrollTo({ top: y, behavior: reduceMotion.matches ? "auto" : "smooth" });
      })
    );

    folioCleanup = () => {
      compares.forEach((stop) => stop());
      ro.disconnect();
      view.removeEventListener("scroll", onScroll);
      view.removeEventListener("scroll", onMove);
      clearTimeout(rest);
      body.classList.remove("is-scrolling");
      cancelAnimationFrame(raf);
      view.style.removeProperty("--ph");
      view.style.removeProperty("--bar");
      view.style.removeProperty("--foot");
      folioCleanup = () => {};
    };
  }

  /* ── Lightbox: one page full-screen; click to zoom into detail ── */
  const lightbox = document.createElement("dialog");
  lightbox.className = "lightbox";
  lightbox.innerHTML = `<img alt=""><span class="pg-mark lightbox-mark" aria-hidden="true"></span><button type="button" class="lightbox-close" aria-label="Close">×</button>`;
  body.append(lightbox);
  const lbImg = lightbox.querySelector("img");
  lightbox.addEventListener("click", (e) => {
    if (e.target === lbImg) return lightbox.classList.toggle("is-zoomed");
    lightbox.close();
  });
  lightbox.addEventListener("close", () => lightbox.classList.remove("is-zoomed"));
  view.addEventListener("click", (e) => {
    const img = e.target.closest("img[data-full]") || (e.target.closest(".pg-zones") && e.target.closest("figure").querySelector("img[data-full]"));
    if (!img) return;
    lbImg.src = img.dataset.full;
    lbImg.alt = img.alt;
    lightbox.querySelector(".lightbox-mark").textContent = img.dataset.mark || "";
    lightbox.classList.toggle("is-vector", img.dataset.zoom === "vector");
    lightbox.showModal();
  });

  const steps = (list) =>
    list?.length
      ? `<ol class="steps">${list.map(([name, text]) => `<li><b>${name}</b><span>${text}</span></li>`).join("")}</ol>`
      : "";

  function render(id) {
    current = id;
    body.dataset.view = id ? "project" : "home";
    body.toggleAttribute("data-folio", Boolean(id && byId(id)?.type === "folio"));

    if (id === "about") {
      folioCleanup();
      view.className = "project is-about";
      view.innerHTML = aboutTemplate();
      document.title = "About · Khushi Arora";
    } else if (id) {
      const p = byId(id);
      const folio = p.type === "folio";
      view.className = `project${p.draft ? " is-draft" : ""}${folio ? " is-folio" : ""}`;
      folioCleanup();
      view.innerHTML = folio ? folioTemplate(p) : template(p);
      view.scrollTop = 0;
      if (folio) initFolio();
      document.title = `${p.draft ? "Coming soon" : p.title} · Khushi Arora`;
    } else {
      folioCleanup();
      view.innerHTML = "";
      document.title = "Khushi Arora";
    }

    strip.querySelectorAll("button").forEach((b) => b.setAttribute("aria-current", String(b.dataset.project === id)));
  }

  /* ── Navigation ── */
  const fromHash = () => {
    const id = decodeURIComponent(location.hash.replace(/^#\/?/, ""));
    return isRoute(id) ? id : null;
  };

  function go(id) {
    const hash = id ? `#/${id}` : "#";
    if (location.hash !== hash && !(hash === "#" && !location.hash)) location.hash = hash;
    else transitionTo(id);
  }

  function transitionTo(id) {
    if (id === current) return;
    card.hidePopover?.();

    // Mark the drawing that travels: the one clicked on the way in, or the one we return to.
    const travelling = glyphFor(id ?? current);
    document.querySelectorAll(".glyph").forEach((g) => g.classList.toggle("is-active", g === travelling));

    const order = (x) => projects.findIndex((p) => p.id === x);
    root.dataset.dir = byId(id) && byId(current) ? (order(id) > order(current) ? "next" : "prev") : "";

    if (!document.startViewTransition || reduceMotion.matches) return render(id);
    const t = document.startViewTransition(() => render(id));
    // A rapid second click skips the running transition; the DOM is already correct.
    t.ready.catch(() => {});
    t.finished.catch(() => {});
  }

  addEventListener("hashchange", () => transitionTo(fromHash()));

  document.querySelector(".card-more").addEventListener("click", (e) => {
    e.preventDefault();
    go("about");
  });

  document.querySelectorAll('.logo, .back').forEach((a) =>
    a.addEventListener("click", (e) => {
      e.preventDefault();
      go(null);
    })
  );

  addEventListener("keydown", (e) => {
    if (!current || lightbox.open || e.metaKey || e.ctrlKey || e.altKey) return;
    const i = projects.findIndex((p) => p.id === current);
    if (e.key === "Escape") go(null);
    if (i < 0) return;
    if (e.key === "ArrowRight") go(projects[(i + 1) % projects.length].id);
    if (e.key === "ArrowLeft") go(projects[(i - 1 + projects.length) % projects.length].id);
  });

  /* ── Profile card: native popover, positioned beside the drawing that opens it ── */
  card.addEventListener("beforetoggle", (e) => {
    const opening = e.newState === "open";
    profileGlyph.classList.toggle("is-open", opening);
    if (!opening) return;

    const r = profileGlyph.getBoundingClientRect();
    const w = Math.min(340, innerWidth - 32);
    const x = Math.min(Math.max(16, r.left + r.width * 0.55), innerWidth - w - 16);
    const y = r.bottom + 4;
    card.style.setProperty("--x", `${x}px`);
    card.style.setProperty("--y", `${y}px`);
    // Grow out of the drawing itself
    card.style.setProperty("--ox", `${r.left + r.width / 2 - x}px`);
    card.style.setProperty("--oy", `${r.top + r.height / 2 - y}px`);
  });

  render(fromHash());
})();
