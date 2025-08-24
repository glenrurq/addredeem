(() => {
  const $ = (s) => document.querySelector(s);
  const $$ = (s) => Array.from(document.querySelectorAll(s));

  const rows = $("#rows");
  const kpiPlayers = $("#kpi-players");
  const kpiAvg = $("#kpi-avg");
  const kpiMax = $("#kpi-max");
  const kpiMe = $("#kpi-me");
  const search = $("#search");

  const tabRanking = $("#tab-ranking");
  const tabRetos = $("#tab-retos");
  const panelRanking = $("#panel-ranking");
  const panelRetos = $("#panel-retos");

  // Tabs
  tabRanking.addEventListener("click", () => {
    tabRanking.setAttribute("aria-selected", "true");
    tabRetos.setAttribute("aria-selected", "false");
    panelRanking.hidden = false;
    panelRetos.hidden = true;
  });
  tabRetos.addEventListener("click", () => {
    tabRetos.setAttribute("aria-selected", "true");
    tabRanking.setAttribute("aria-selected", "false");
    panelRanking.hidden = true;
    panelRetos.hidden = false;
    if (!panelRetos.dataset.init) {
      renderChallenges();
      panelRetos.dataset.init = "1";
    }
  });

  // Periodos
  let currentPeriod = "today";
  $$(".segmented button").forEach((b) => {
    b.setAttribute(
      "aria-pressed",
      b.classList.contains("active") ? "true" : "false"
    );
    b.addEventListener("click", () => {
      $$(".segmented button").forEach((x) => {
        x.classList.remove("active");
        x.setAttribute("aria-pressed", "false");
      });
      b.classList.add("active");
      b.setAttribute("aria-pressed", "true");
      currentPeriod = b.dataset.period;
      loadRanking(currentPeriod);
    });
  });

  // Búsqueda (debounce)
  let t;
  search.addEventListener("input", () => {
    clearTimeout(t);
    t = setTimeout(applyFilter, 120);
  });
  function applyFilter() {
    const term = search.value.trim().toLowerCase();
    rows.querySelectorAll("tr").forEach((tr) => {
      const name = tr.querySelector(".user")?.textContent.toLowerCase() || "";
      tr.style.display = name.includes(term) ? "" : "none";
    });
  }

  // Data mock (reemplaza con fetch a tu API)
  const countries = [
    "🇪🇸",
    "🇺🇸",
    "🇧🇷",
    "🇲🇽",
    "🇫🇷",
    "🇩🇪",
    "🇮🇹",
    "🇬🇧",
    "🇦🇷",
    "🇨🇱",
    "🇨🇴",
    "🇵🇪",
    "🇵🇹",
    "🇨🇦",
    "🇯🇵",
  ];
  function seedRng(seedStr) {
    let s = 0;
    for (let i = 0; i < seedStr.length; i++)
      s = (s * 31 + seedStr.charCodeAt(i)) >>> 0;
    return function () {
      let t = (s += 0x6d2b79f5);
      t = Math.imul(t ^ (t >>> 15), t | 1);
      t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }
  function mockTop(period = "today") {
    const rng = seedRng(new Date().toISOString().slice(0, 10) + period);
    const data = Array.from({ length: 100 }, (_, i) => {
      const base = Math.floor(300 + rng() * 12000);
      const today = Math.floor(rng() * 50);
      const week = today + Math.floor(rng() * 200);
      const month = week + Math.floor(rng() * 600);
      const all = base + month;
      const metric =
        period === "today"
          ? today
          : period === "week"
          ? week
          : period === "month"
          ? month
          : all;
      return {
        pos: 0, // se calcula tras ordenar
        flag: countries[Math.floor(rng() * countries.length)],
        user: `user_${String(i + 1).padStart(3, "0")}`,
        today,
        total: all,
        week,
        month,
        metric,
        streak: Math.floor(1 + rng() * 45),
        last: `${Math.floor(rng() * 120)} min`,
      };
    })
      .sort((a, b) => b.metric - a.metric)
      .map((x, idx) => ({ ...x, pos: idx + 1 }));
    return data;
  }

  async function loadRanking(period) {
    // Ejemplo con API real:
    // const res = await fetch(`/api/competencias?period=${period}`);
    // const data = await res.json();

    const data = mockTop(period); // quitar cuando uses API
    renderRanking(data);
  }

  function renderRanking(list) {
    rows.innerHTML = "";
    const frag = document.createDocumentFragment();
    list.forEach((item) => {
      const tr = document.createElement("tr");
      tr.innerHTML = `
        <td class="pos">${badge(item.pos)}</td>
        <td class="flag">${item.flag}</td>
        <td class="user">${item.user}</td>
        <td>${item.today}</td>
        <td>${item.total}</td>
        <td>${item.streak} días</td>
        <td>hace ${item.last}</td>
      `;
      frag.appendChild(tr);
    });
    rows.appendChild(frag);
    kpiPlayers.textContent = String(list.length);
    const avg = Math.round(list.reduce((a, b) => a + b.today, 0) / list.length);
    kpiAvg.textContent = isFinite(avg) ? String(avg) : "—";
    kpiMax.textContent = String(Math.max(...list.map((x) => x.today)));
    kpiMe.textContent = `#${
      list.findIndex((x) => x.user === "user_013") + 1 || "—"
    }`;
    applyFilter();
  }

  function badge(pos) {
    if (pos === 1) return '<span class="badge gold">🥇 Oro</span>';
    if (pos === 2) return '<span class="badge silver">🥈 Plata</span>';
    if (pos === 3) return '<span class="badge bronze">🥉 Bronce</span>';
    return `#${pos}`;
  }

  function renderChallenges() {
    const wrap = $("#challenges");
    const retos = [
      {
        id: "daily-25",
        title: "Calienta motores",
        desc: "Mira 25 anuncios hoy",
        target: 25,
        progress: 12,
        reward: "+250 pts",
      },
      {
        id: "daily-50",
        title: "Hoy haz tus 50",
        desc: "Completa los 50 anuncios diarios",
        target: 50,
        progress: 38,
        reward: "+600 pts",
      },
      {
        id: "streak-7",
        title: "Racha x7",
        desc: "Mantén 7 días seguidos",
        target: 7,
        progress: 3,
        reward: "+900 pts",
      },
      {
        id: "pro-week",
        title: "Pro de la semana",
        desc: "300 anuncios esta semana",
        target: 300,
        progress: 120,
        reward: "+1.800 pts",
      },
    ];
    wrap.innerHTML = "";
    const frag = document.createDocumentFragment();
    retos.forEach((c) => {
      const pct = Math.min(100, Math.round((c.progress / c.target) * 100));
      const el = document.createElement("article");
      el.className = "challenge";
      el.innerHTML = `
        <h3>${c.title} <span class="badge">${c.reward}</span></h3>
        <p>${c.desc}</p>
        <div class="progressbar" aria-label="Progreso"><span style="width:${pct}%"></span></div>
        <small>${c.progress}/${c.target}</small>
        <button class="cta" data-id="${c.id}">Ver anuncios</button>
      `;
      frag.appendChild(el);
    });
    wrap.appendChild(frag);
    wrap.addEventListener(
      "click",
      (e) => {
        const btn = e.target.closest(".cta");
        if (!btn) return;
        const id = btn.dataset.id;
        console.log("Abrir reproductor para reto:", id);
      },
      { once: true }
    );
  }

  loadRanking(currentPeriod);
})();
