// HR Compensation Analytics Platform — Application Core Controller

// Global Chart Registry to track and destroy active instances
let activeCharts = {};

function safeDestroyChart(chartId) {
  if (activeCharts[chartId]) {
    activeCharts[chartId].destroy();
    delete activeCharts[chartId];
  }
}

// -------------------------------------------------------------
// 1. ROUTING SYSTEM
// -------------------------------------------------------------
function navigateTo(moduleName) {
  // Hide all modules
  document.querySelectorAll(".module").forEach(el => el.classList.remove("active"));
  
  // Show active module
  const targetModule = document.getElementById(`module${moduleName.charAt(0).toUpperCase() + moduleName.slice(1)}`);
  if (targetModule) {
    targetModule.classList.add("active");
  }
  
  // Update sub-navigation tab active state
  document.querySelectorAll(".sub-nav__tab").forEach(tab => {
    tab.classList.toggle("active", tab.dataset.module === moduleName);
  });
  
  // Update breadcrumb
  const breadcrumb = document.getElementById("breadcrumb");
  const moduleTitles = {
    home: "Dashboard Overview",
    market: "Market Benchmarking",
    company: "Internal Equity & Company Roster",
    analytics: "Predictive Analytics Modeling"
  };
  if (breadcrumb) {
    breadcrumb.textContent = moduleTitles[moduleName] || "Dashboard Overview";
  }
  
  // Trigger specific module renders
  if (moduleName === "home") {
    // Render US Map (map.js)
    setTimeout(() => {
      renderUSMap();
      renderHomeCharts();
    }, 50);
  } else if (moduleName === "market") {
    setTimeout(() => {
      filterMarketData();
    }, 50);
  } else if (moduleName === "company") {
    setTimeout(() => {
      filterCompanyData();
    }, 50);
  } else if (moduleName === "analytics") {
    setTimeout(() => {
      runPrediction();
      renderAnalyticsCharts();
    }, 50);
  }
}

// Bind navigation clicks
document.querySelectorAll(".sub-nav__tab").forEach(tab => {
  tab.addEventListener("click", () => {
    navigateTo(tab.dataset.module);
  });
});

// -------------------------------------------------------------
// 2. HOME MODULE CONTROLLERS
// -------------------------------------------------------------

// Card 1: Market Price Search Autocomplete
const jobSearchInput = document.getElementById("jobSearchInput");
const jobSuggestions = document.getElementById("jobSuggestions");
const jobSearchGo = document.getElementById("jobSearchGo");

if (jobSearchInput) {
  jobSearchInput.addEventListener("input", (e) => {
    const query = e.target.value.toLowerCase().trim();
    if (!query) {
      jobSuggestions.classList.remove("visible");
      return;
    }
    
    // Find unique matching job titles
    const uniqueTitles = [...new Set(JOBS.map(j => j.title))]
      .filter(t => t.toLowerCase().includes(query))
      .slice(0, 5);
      
    if (uniqueTitles.length === 0) {
      jobSuggestions.classList.remove("visible");
      return;
    }
    
    jobSuggestions.innerHTML = uniqueTitles.map(title => `
      <div class="search-suggestion" data-title="${title}">${title}</div>
    `).join("");
    
    jobSuggestions.classList.add("visible");
  });
  
  // Handle click on suggestions
  jobSuggestions.addEventListener("click", (e) => {
    const suggestion = e.target.closest(".search-suggestion");
    if (suggestion) {
      jobSearchInput.value = suggestion.dataset.title;
      jobSuggestions.classList.remove("visible");
      triggerMarketSearch(jobSearchInput.value);
    }
  });
  
  // Close suggestions when clicking outside
  document.addEventListener("click", (e) => {
    if (!jobSearchInput.contains(e.target) && !jobSuggestions.contains(e.target)) {
      jobSuggestions.classList.remove("visible");
    }
  });
  
  jobSearchGo.addEventListener("click", () => {
    if (jobSearchInput.value) {
      triggerMarketSearch(jobSearchInput.value);
    }
  });
}

function triggerMarketSearch(title) {
  navigateTo("market");
  const marketFilterTitle = document.getElementById("marketFilterTitle");
  if (marketFilterTitle) {
    marketFilterTitle.value = title;
    filterMarketData();
  }
}

// Card 2: Hot Jobs Carousel
function initHotJobsCarousel() {
  const track = document.getElementById("carouselTrack");
  const nav = document.getElementById("carouselNav");
  if (!track || !nav) return;
  
  track.innerHTML = HOT_JOBS.map((job, idx) => `
    <div class="carousel__slide card-carousel-item" data-title="${job.title}" style="flex: 0 0 100%; padding: 10px;">
      <div class="hot-job-card" style="padding: 16px; border: 1px solid var(--color-hairline); border-radius: var(--radius-md); background: var(--color-surface-pearl);">
        <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:8px;">
          <h4 style="font-size:14px; font-weight:600; color:var(--color-ink);">${job.title}</h4>
          <span style="font-size:11px; font-weight:700; color:var(--color-success); background:var(--color-success-bg); padding:2px 8px; border-radius:var(--radius-pill);">${job.trend} Trend</span>
        </div>
        <div style="font-size:12px; color:var(--color-ink-muted-48); margin-bottom:12px;">Active Openings: <strong>${job.openings}</strong></div>
        <div style="display:flex; justify-content:space-between; align-items:center;">
          <span style="font-size:13px; font-weight:600;">Avg Pay: $${job.avgSalary.toLocaleString()}</span>
          <button class="btn btn-primary btn-sm btn-carousel-go" style="padding:4px 12px; font-size:11px;">Benchmark</button>
        </div>
      </div>
    </div>
  `).join("");
  
  // Carousel dots
  nav.innerHTML = HOT_JOBS.map((_, idx) => `
    <button class="carousel__dot ${idx === 0 ? 'active' : ''}" data-idx="${idx}"></button>
  `).join("");
  
  let currentIndex = 0;
  const slides = track.children;
  
  function updateCarousel(idx) {
    currentIndex = idx;
    track.style.transform = `translateX(-${currentIndex * 100}%)`;
    track.style.transition = "transform var(--transition-base)";
    
    document.querySelectorAll(".carousel__dot").forEach((dot, dIdx) => {
      dot.classList.toggle("active", dIdx === currentIndex);
    });
  }
  
  nav.addEventListener("click", (e) => {
    const dot = e.target.closest(".carousel__dot");
    if (dot) {
      updateCarousel(parseInt(dot.dataset.idx));
    }
  });
  
  track.addEventListener("click", (e) => {
    const btn = e.target.closest(".btn-carousel-go");
    const slide = e.target.closest(".carousel__slide");
    if (btn && slide) {
      triggerMarketSearch(slide.dataset.title);
    }
  });
  
  // Auto-rotation every 5 seconds
  setInterval(() => {
    let nextIdx = (currentIndex + 1) % HOT_JOBS.length;
    updateCarousel(nextIdx);
  }, 5000);
}

// Card 3: Total Compensation Statement (TCS)
const tcsEmployeeSelect = document.getElementById("tcsEmployeeSelect");
const tcsStatement = document.getElementById("tcsStatement");

function initTCS() {
  if (!tcsEmployeeSelect || !tcsStatement) return;
  
  // Populate dropdown with the 5 featured employees
  tcsEmployeeSelect.innerHTML = FEATURED_EMPLOYEES.map(emp => `
    <option value="${emp.name}">${emp.name} — ${emp.jobTitle}</option>
  `).join("");
  
  tcsEmployeeSelect.addEventListener("change", (e) => {
    updateTCSCard(e.target.value);
  });
  
  updateTCSCard(FEATURED_EMPLOYEES[0].name);
}

function updateTCSCard(name) {
  const emp = FEATURED_EMPLOYEES.find(e => e.name === name);
  if (!emp) return;
  
  // Find mapped employee details to get manager, location, performance, tenure
  const fullEmp = EMPLOYEES.find(e => e.name === name) || {};
  
  tcsStatement.innerHTML = `
    <div style="margin-top: 16px; padding-top: 16px; border-top: 1px dashed var(--color-hairline);">
      <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:12px;">
        <div>
          <h4 style="font-size:15px; font-weight:700; color:var(--color-ink);">${emp.name}</h4>
          <div style="font-size:11px; color:var(--color-ink-muted-48);">${emp.jobTitle} • ${emp.department} (${emp.marketPayLevel})</div>
        </div>
        <div style="text-align:right;">
          <div style="font-size:11px; color:var(--color-ink-muted-48);">Performance Rating</div>
          <div style="font-size:13px; font-weight:600; color:var(--color-warning);">★★★★☆ (${emp.performanceRating})</div>
        </div>
      </div>
      
      <div style="display:grid; grid-cols: 2; grid-template-columns: 1fr 1fr; gap:16px; margin-bottom:16px;">
        <div style="background:var(--color-surface-pearl); border:1px solid var(--color-hairline); padding:12px; border-radius:var(--radius-md);">
          <div style="font-size:10px; text-transform:uppercase; color:var(--color-ink-muted-48); font-weight:600; margin-bottom:6px;">Annual Compensation</div>
          <div style="font-size:12px; margin-bottom:4px; display:flex; justify-content:space-between;"><span>Base Salary:</span> <strong>$${emp.baseSalary.toLocaleString()}</strong></div>
          <div style="font-size:12px; margin-bottom:4px; display:flex; justify-content:space-between;"><span>Annual Bonus:</span> <strong>$${emp.annualBonus.toLocaleString()}</strong></div>
          <div style="font-size:13px; font-weight:700; color:var(--color-primary); border-top:1px solid var(--color-hairline); pt:4px; margin-top:4px; display:flex; justify-content:space-between;"><span>Total Direct (TDC):</span> <span>$${emp.tdc.toLocaleString()}</span></div>
        </div>
        
        <div style="background:var(--color-surface-pearl); border:1px solid var(--color-hairline); padding:12px; border-radius:var(--radius-md);">
          <div style="font-size:10px; text-transform:uppercase; color:var(--color-ink-muted-48); font-weight:600; margin-bottom:6px;">Market Benchmarks</div>
          <div style="font-size:12px; margin-bottom:4px; display:flex; justify-content:space-between;"><span>Market Midpoint (MRP):</span> <strong>$${emp.compositeMRP.toLocaleString()}</strong></div>
          <div style="font-size:12px; margin-bottom:4px; display:flex; justify-content:space-between;"><span>Market Pay Index:</span> <strong>${emp.marketIndex}%</strong></div>
          <div style="font-size:12px; border-top:1px solid var(--color-hairline); pt:4px; margin-top:4px; display:flex; justify-content:space-between;">
            <span>Market Positioning:</span>
            <span class="status-badge ${emp.marketIndex >= 90 && emp.marketIndex <= 110 ? 'status-badge--success' : (emp.marketIndex > 110 ? 'status-badge--warning' : 'status-badge--danger')}" style="padding:1px 6px; font-size:10px;">
              ● ${emp.marketIndex >= 90 && emp.marketIndex <= 110 ? 'At Market' : (emp.marketIndex > 110 ? 'Above Market' : 'Below Market')}
            </span>
          </div>
        </div>
      </div>
      
      <!-- Visual positioning bar -->
      <div style="font-size:11px; font-weight:600; margin-bottom:6px; color:var(--color-ink-muted-48);">Salary vs. Market Band (P25 - P75)</div>
      <div style="position:relative; height:6px; background:#e5e5e7; border-radius:3px; margin:20px 0 10px 0;">
        <div style="position:absolute; left:20%; right:20%; height:100%; background:#c8d3ff; border-radius:3px;"></div>
        <!-- P50 marker -->
        <div style="position:absolute; left:50%; width:1px; height:12px; background:#7a7a7a; top:-3px;"></div>
        <!-- Employee Salary Marker -->
        <div style="position:absolute; left:${Math.max(5, Math.min(95, (emp.marketIndex - 70) * 1.6)) }%; width:10px; height:10px; border-radius:50%; background:var(--color-primary); top:-2px; border:2px solid #fff; box-shadow:0 1px 3px rgba(0,0,0,0.2);">
          <div style="position:absolute; top:-16px; left:50%; transform:translateX(-50%); font-size:9px; font-weight:700; white-space:nowrap;">$${Math.round(emp.baseSalary/1000)}k</div>
        </div>
      </div>
      <div style="display:flex; justify-content:space-between; font-size:9px; color:var(--color-ink-muted-48);">
        <span>P25 ($${Math.round(emp.compositeMRP * 0.85).toLocaleString()})</span>
        <span>Market Midpoint ($${emp.compositeMRP.toLocaleString()})</span>
        <span>P75 ($${Math.round(emp.compositeMRP * 1.15).toLocaleString()})</span>
      </div>
    </div>
  `;
}

// -------------------------------------------------------------
// 3. HOME CHART CREATIONS (Chart.js)
// -------------------------------------------------------------
function renderHomeCharts() {
  renderScatterPlot();
  renderCostToBudget();
  initRelocationWizard();
}

// Card 4: Employees Scatter Plot
function renderScatterPlot() {
  const canvas = document.getElementById("employeeScatterChart");
  if (!canvas) return;
  
  safeDestroyChart("scatter");
  
  // Format data points for Chart.js scatter
  const dataPoints = EMPLOYEES.map(emp => {
    // Determine category and color
    let color = "#0066cc"; // At Market
    if (emp.compaRatio < 0.90) color = "#ff9500"; // Underpaid
    else if (emp.compaRatio > 1.10) color = "#ff3b30"; // Overpaid
    
    return {
      x: emp.compositeMRP,
      y: emp.salary,
      color: color,
      employee: emp
    };
  });
  
  const ctx = canvas.getContext("2d");
  activeCharts["scatter"] = new Chart(ctx, {
    type: "scatter",
    data: {
      datasets: [{
        label: "Employees",
        data: dataPoints,
        pointBackgroundColor: dataPoints.map(p => p.color),
        pointBorderColor: "#ffffff",
        pointBorderWidth: 1,
        pointRadius: 6,
        pointHoverRadius: 8
      }]
    },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      plugins: {
        legend: { display: false },
        tooltip: {
          callbacks: {
            label: function(context) {
              const emp = context.raw.employee;
              return `${emp.name} (${emp.jobTitle}): Salary $${emp.salary.toLocaleString()} vs Market $${emp.compositeMRP.toLocaleString()} (Index: ${Math.round(emp.compaRatio * 100)}%)`;
            }
          }
        }
      },
      scales: {
        x: {
          title: { display: true, text: "Market Reference Point (Local P50)", font: { family: "Inter", size: 10, weight: 600 } },
          ticks: { font: { family: "Inter", size: 9 }, callback: val => `$${Math.round(val/1000)}k` }
        },
        y: {
          title: { display: true, text: "Employee Base Salary", font: { family: "Inter", size: 10, weight: 600 } },
          ticks: { font: { family: "Inter", size: 9 }, callback: val => `$${Math.round(val/1000)}k` }
        }
      }
    }
  });
}

// Card 5: Cost to Budget
const budgetDeptSelect = document.getElementById("budgetDeptSelect");
const budgetInput = document.getElementById("budgetInput");

if (budgetDeptSelect && budgetInput) {
  budgetDeptSelect.addEventListener("change", () => renderCostToBudget());
  budgetInput.addEventListener("input", () => renderCostToBudget());
}

function renderCostToBudget() {
  const canvas = document.getElementById("costBudgetChart");
  if (!canvas) return;
  
  const dept = budgetDeptSelect.value;
  const budgetLimit = parseInt(budgetInput.value) || 0;
  
  // Filter employees in the department
  const deptEmps = EMPLOYEES.filter(emp => emp.department === dept);
  const totalCost = deptEmps.reduce((sum, emp) => sum + emp.salary, 0);
  
  // Update card subtitle with budget details
  const costLabel = `Total Cost: $${totalCost.toLocaleString()} | Budget: $${budgetLimit.toLocaleString()}`;
  const statusColor = totalCost > budgetLimit ? "var(--color-danger)" : "var(--color-success)";
  const statusText = totalCost > budgetLimit ? " [OVER BUDGET]" : " [UNDER BUDGET]";
  
  const cardCostBudget = document.getElementById("cardCostBudget");
  if (cardCostBudget) {
    const subtitle = cardCostBudget.querySelector(".card__subtitle");
    subtitle.innerHTML = `<span style="color:${statusColor}; font-weight:700;">${costLabel}${statusText}</span>`;
  }
  
  // Create salary bins for the histogram
  // $40k-60k, $60k-80k, $80k-100k, $100k-120k, $120k-140k, $140k-160k, $160k-180k, $180k-200k, $200k+
  const bins = ["$40k-60k", "$60k-80k", "$80k-100k", "$100k-120k", "$120k-140k", "$140k-160k", "$160k-180k", "$180k-200k", "$200k+"];
  const counts = new Array(bins.length).fill(0);
  
  deptEmps.forEach(emp => {
    const sal = emp.salary;
    if (sal < 60000) counts[0]++;
    else if (sal < 80000) counts[1]++;
    else if (sal < 100000) counts[2]++;
    else if (sal < 120000) counts[3]++;
    else if (sal < 140000) counts[4]++;
    else if (sal < 160000) counts[5]++;
    else if (sal < 180000) counts[6]++;
    else if (sal < 200000) counts[7]++;
    else counts[8]++;
  });
  
  safeDestroyChart("budget");
  
  const ctx = canvas.getContext("2d");
  activeCharts["budget"] = new Chart(ctx, {
    type: "bar",
    data: {
      labels: bins,
      datasets: [{
        label: "Employee Count",
        data: counts,
        backgroundColor: "rgba(0, 102, 204, 0.7)",
        borderColor: "#0066cc",
        borderWidth: 1,
        borderRadius: 4
      }]
    },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      plugins: {
        legend: { display: false }
      },
      scales: {
        x: {
          ticks: { font: { family: "Inter", size: 8 } }
        },
        y: {
          ticks: { font: { family: "Inter", size: 9 } }
        }
      }
    }
  });
}

// Card 7: Relocation Wizard
const relocJobLevel = document.getElementById("relocJobLevel");
const relocCurrentLoc = document.getElementById("relocCurrentLoc");
const relocNewLoc = document.getElementById("relocNewLoc");
const relocSalary = document.getElementById("relocSalary");

function initRelocationWizard() {
  if (!relocCurrentLoc || !relocNewLoc) return;
  
  // Clean listeners
  relocCurrentLoc.innerHTML = "";
  relocNewLoc.innerHTML = "";
  
  // Renders options for top 50 cities alphabetically
  const uniqueCities = [...new Set(LOCATIONS.map(c => c.city))].sort();
  
  const optionsHTML = uniqueCities.map(city => `
    <option value="${city}">${city}</option>
  `).join("");
  
  relocCurrentLoc.innerHTML = optionsHTML;
  relocNewLoc.innerHTML = optionsHTML;
  
  // Set defaults
  relocCurrentLoc.value = "Austin";
  relocNewLoc.value = "San Francisco";
  
  relocJobLevel.addEventListener("change", runRelocationWizard);
  relocCurrentLoc.addEventListener("change", runRelocationWizard);
  relocNewLoc.addEventListener("change", runRelocationWizard);
  relocSalary.addEventListener("input", runRelocationWizard);
  
  runRelocationWizard();
}

function runRelocationWizard() {
  const originName = relocCurrentLoc.value;
  const destName = relocNewLoc.value;
  const currentSalary = parseInt(relocSalary.value) || 0;
  
  const origin = LOCATIONS.find(c => c.city === originName);
  const dest = LOCATIONS.find(c => c.city === destName);
  
  if (!origin || !dest || !currentSalary) return;
  
  // Adjusted Salary based on geo Multiplier diff
  const adjustedSalary = Math.round(currentSalary * (dest.geoMultiplier / origin.geoMultiplier));
  const changePct = Math.round((dest.geoMultiplier / origin.geoMultiplier - 1) * 100);
  
  // Update subtitle
  const cardRelocation = document.getElementById("cardRelocation");
  if (cardRelocation) {
    const subtitle = cardRelocation.querySelector(".card__subtitle");
    subtitle.innerHTML = `Adjusted Salary: <strong style="color:var(--color-primary); font-size:12.5px;">$${adjustedSalary.toLocaleString()}</strong> (${changePct >= 0 ? '+' : ''}${changePct}% market differential)`;
  }
  
  // Render relocation charts
  renderRelocCharts(origin, dest);
}

function renderRelocCharts(origin, dest) {
  const canvasGeo = document.getElementById("relocGeoChart");
  const canvasCol = document.getElementById("relocColChart");
  
  if (!canvasGeo || !canvasCol) return;
  
  safeDestroyChart("relocGeo");
  safeDestroyChart("relocCol");
  
  // Geo Multipliers Comparison
  const ctxGeo = canvasGeo.getContext("2d");
  activeCharts["relocGeo"] = new Chart(ctxGeo, {
    type: "bar",
    data: {
      labels: [origin.city, dest.city],
      datasets: [{
        data: [origin.geoMultiplier, dest.geoMultiplier],
        backgroundColor: ["#a1a1a6", "#2997ff"],
        borderRadius: 4
      }]
    },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      plugins: { legend: { display: false } },
      scales: {
        x: { ticks: { font: { family: "Inter", size: 9 } } },
        y: { min: 0.8, max: 1.5, ticks: { font: { family: "Inter", size: 9 } } }
      }
    }
  });
  
  // Cost of Living Indexes Comparison
  const ctxCol = canvasCol.getContext("2d");
  activeCharts["relocCol"] = new Chart(ctxCol, {
    type: "bar",
    data: {
      labels: [origin.city, dest.city],
      datasets: [{
        data: [origin.colIndex, dest.colIndex],
        backgroundColor: ["#a1a1a6", "#ff9500"],
        borderRadius: 4
      }]
    },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      plugins: { legend: { display: false } },
      scales: {
        x: { ticks: { font: { family: "Inter", size: 9 } } },
        y: { min: 0.7, max: 2.2, ticks: { font: { family: "Inter", size: 9 } } }
      }
    }
  });
}

// -------------------------------------------------------------
// 4. MARKET DATA MODULE CONTROLLERS
// -------------------------------------------------------------
let marketFilteredJobs = [];
let selectedMarketJobId = null;
let activeMarketCompTab = "base"; // base, bonus, tcc
let marketSortField = "title";
let marketSortOrder = 1; // 1 = asc, -1 = desc

// Bind Market filters & actions
const marketFilterTitle = document.getElementById("marketFilterTitle");
const marketFilterDept = document.getElementById("marketFilterDept");
const marketFilterFunction = document.getElementById("marketFilterFunction");
const marketFilterExp = document.getElementById("marketFilterExp");
const marketFilterEdu = document.getElementById("marketFilterEdu");
const marketFilterLocation = document.getElementById("marketFilterLocation");
const marketClearFilters = document.getElementById("marketClearFilters");

if (marketFilterTitle) {
  marketFilterTitle.addEventListener("input", filterMarketData);
  marketFilterDept.addEventListener("change", () => {
    populateMarketFunctions();
    filterMarketData();
  });
  marketFilterFunction.addEventListener("change", filterMarketData);
  marketFilterExp.addEventListener("change", filterMarketData);
  marketFilterEdu.addEventListener("change", filterMarketData);
  marketFilterLocation.addEventListener("change", filterMarketData);
  marketClearFilters.addEventListener("click", clearAllMarketFilters);
  
  // Comp Tabs
  document.querySelectorAll("#marketCompTabs button").forEach(btn => {
    btn.addEventListener("click", (e) => {
      document.querySelectorAll("#marketCompTabs button").forEach(b => b.classList.remove("active"));
      e.target.classList.add("active");
      activeMarketCompTab = e.target.dataset.comp;
      renderMarketTable();
    });
  });
  
  // Table headers click sorting
  document.querySelectorAll("#marketDataTable th").forEach(th => {
    th.addEventListener("click", (e) => {
      const field = e.target.dataset.sort;
      if (!field) return;
      
      if (marketSortField === field) {
        marketSortOrder *= -1;
      } else {
        marketSortField = field;
        marketSortOrder = 1;
      }
      
      // Update visual headers
      document.querySelectorAll("#marketDataTable th").forEach(h => {
        h.classList.remove("sorted-asc", "sorted-desc");
      });
      e.target.classList.add(marketSortOrder === 1 ? "sorted-asc" : "sorted-desc");
      
      sortAndRenderMarketTable();
    });
  });
}

function initMarketModule() {
  // Populate location dropdown
  marketFilterLocation.innerHTML = LOCATIONS.slice(0, 100).map(loc => `
    <option value="${loc.city}" data-mult="${loc.geoMultiplier}">${loc.city}, ${loc.state}</option>
  `).join("");
  marketFilterLocation.value = "San Francisco";
  
  // Populate exp / edu dropdowns
  marketFilterExp.innerHTML = `<option value="">All Experience Requirements</option>` + EXPERIENCE_LEVELS.map(exp => `
    <option value="${exp}">${exp}</option>
  `).join("");
  
  marketFilterEdu.innerHTML = `<option value="">All Education Requirements</option>` + EDUCATION_LEVELS.map(edu => `
    <option value="${edu}">${edu}</option>
  `).join("");
  
  populateMarketFunctions();
  clearAllMarketFilters();
}

function populateMarketFunctions() {
  const dept = marketFilterDept.value;
  const functions = [...new Set(JOBS.filter(j => !dept || j.department === dept).map(j => j.function))].sort();
  marketFilterFunction.innerHTML = `<option value="">All Functions</option>` + functions.map(f => `
    <option value="${f}">${f}</option>
  `).join("");
}

function filterMarketData() {
  const query = marketFilterTitle.value.toLowerCase().trim();
  const dept = marketFilterDept.value;
  const func = marketFilterFunction.value;
  const exp = marketFilterExp.value;
  const edu = marketFilterEdu.value;
  
  marketFilteredJobs = JOBS.filter(job => {
    const matchTitle = job.title.toLowerCase().includes(query);
    const matchDept = !dept || job.department === dept;
    const matchFunc = !func || job.function === func;
    const matchExp = !exp || job.experienceReq === exp;
    const matchEdu = !edu || job.educationReq === edu;
    
    return matchTitle && matchDept && matchFunc && matchExp && matchEdu;
  });
  
  document.getElementById("marketResultCount").textContent = marketFilteredJobs.length;
  
  sortAndRenderMarketTable();
}

function clearAllMarketFilters() {
  marketFilterTitle.value = "";
  marketFilterDept.value = "";
  marketFilterFunction.value = "";
  marketFilterExp.value = "";
  marketFilterEdu.value = "";
  marketFilterLocation.value = "San Francisco";
  populateMarketFunctions();
  filterMarketData();
}

function sortAndRenderMarketTable() {
  const locCity = marketFilterLocation.value;
  const locationObj = LOCATIONS.find(c => c.city === locCity) || { geoMultiplier: 1.0 };
  const geoMult = locationObj.geoMultiplier;
  
  // Sorting algorithm
  marketFilteredJobs.sort((a, b) => {
    let valA = a[marketSortField];
    let valB = b[marketSortField];
    
    // Percentile sorting relies on active comp tabs
    if (["p25", "p50", "p75", "p90"].includes(marketSortField)) {
      const percentileMap = { p25: "P25", p50: "P50", p75: "P75", p90: "P90" };
      const prefix = activeMarketCompTab; // base, bonus, tcc
      const fieldName = `${prefix}${percentileMap[marketSortField]}`;
      valA = a[fieldName];
      valB = b[fieldName];
    }
    
    if (typeof valA === "string") {
      return valA.localeCompare(valB) * marketSortOrder;
    }
    return (valA - valB) * marketSortOrder;
  });
  
  renderMarketTable();
}

function renderMarketTable() {
  const tbody = document.getElementById("marketDataBody");
  if (!tbody) return;
  
  const locCity = marketFilterLocation.value;
  const locationObj = LOCATIONS.find(c => c.city === locCity) || { geoMultiplier: 1.0 };
  const geoMult = locationObj.geoMultiplier;
  
  tbody.innerHTML = marketFilteredJobs.map(job => {
    // Calculate adjusted percentiles
    const percentileMap = { p25: "P25", p50: "P50", p75: "P75", p90: "P90" };
    const prefix = activeMarketCompTab;
    
    const p25 = Math.round(job[`${prefix}P25`] * geoMult);
    const p50 = Math.round(job[`${prefix}P50`] * geoMult);
    const p75 = Math.round(job[`${prefix}P75`] * geoMult);
    const p90 = Math.round(job[`${prefix}P90`] * geoMult);
    
    return `
      <tr class="market-row" data-id="${job.id}">
        <td><strong style="color:var(--color-ink);">${job.title}</strong><div style="font-size:10px; color:var(--color-ink-muted-48); white-space:normal;">${job.description}</div></td>
        <td>${job.department}</td>
        <td>${job.function}</td>
        <td><span class="status-badge" style="background:#e5e5e7; color:#333; font-weight:700;">${job.marketLevel}</span></td>
        <td>${job.experienceReq}</td>
        <td>${job.educationReq}</td>
        <td class="cell-number">$${p25.toLocaleString()}</td>
        <td class="cell-number font-bold" style="color:var(--color-primary); background:var(--color-primary-lighter); border-left:1px solid rgba(0,102,204,0.1); border-right:1px solid rgba(0,102,204,0.1);">$${p50.toLocaleString()}</td>
        <td class="cell-number">$${p75.toLocaleString()}</td>
        <td class="cell-number">$${p90.toLocaleString()}</td>
      </tr>
    `;
  }).join("");
}

// -------------------------------------------------------------
// 5. OUR COMPANY MODULE CONTROLLERS
// -------------------------------------------------------------
let companyFilteredEmps = [];
let companySortField = "id";
let companySortOrder = 1;

const companyFilterName = document.getElementById("companyFilterName");
const companyFilterDept = document.getElementById("companyFilterDept");
const companyFilterRating = document.getElementById("companyFilterRating");
const companyFilterPosition = document.getElementById("companyFilterPosition");
const companyClearFilters = document.getElementById("companyClearFilters");

if (companyFilterName) {
  companyFilterName.addEventListener("input", filterCompanyData);
  companyFilterDept.addEventListener("change", filterCompanyData);
  companyFilterRating.addEventListener("change", filterCompanyData);
  companyFilterPosition.addEventListener("change", filterCompanyData);
  companyClearFilters.addEventListener("click", clearAllCompanyFilters);
  
  // Headers sorting
  document.querySelectorAll("#companyDataTable th").forEach(th => {
    th.addEventListener("click", (e) => {
      const field = e.target.dataset.sort;
      if (!field) return;
      
      if (companySortField === field) {
        companySortOrder *= -1;
      } else {
        companySortField = field;
        companySortOrder = 1;
      }
      
      // Update visual headers
      document.querySelectorAll("#companyDataTable th").forEach(h => {
        h.classList.remove("sorted-asc", "sorted-desc");
      });
      e.target.classList.add(companySortOrder === 1 ? "sorted-asc" : "sorted-desc");
      
      sortAndRenderCompanyTable();
    });
  });
}

function initCompanyModule() {
  clearAllCompanyFilters();
}

function filterCompanyData() {
  const query = companyFilterName.value.toLowerCase().trim();
  const dept = companyFilterDept.value;
  const rating = companyFilterRating.value;
  const position = companyFilterPosition.value;
  
  companyFilteredEmps = EMPLOYEES.filter(emp => {
    const matchName = emp.name.toLowerCase().includes(query);
    const matchDept = !dept || emp.department === dept;
    const matchRating = !rating || emp.performanceRating === parseInt(rating);
    
    let matchPos = true;
    if (position === "above") matchPos = emp.marketIndex > 110;
    else if (position === "at") matchPos = emp.marketIndex >= 90 && emp.marketIndex <= 110;
    else if (position === "below") matchPos = emp.marketIndex < 90;
    
    return matchName && matchDept && matchRating && matchPos;
  });
  
  document.getElementById("companyResultCount").textContent = companyFilteredEmps.length;
  
  sortAndRenderCompanyTable();
}

function clearAllCompanyFilters() {
  companyFilterName.value = "";
  companyFilterDept.value = "";
  companyFilterRating.value = "";
  companyFilterPosition.value = "";
  filterCompanyData();
}

function sortAndRenderCompanyTable() {
  companyFilteredEmps.sort((a, b) => {
    let valA = a[companySortField];
    let valB = b[companySortField];
    
    if (typeof valA === "string") {
      return valA.localeCompare(valB) * companySortOrder;
    }
    return (valA - valB) * companySortOrder;
  });
  
  renderCompanyTable();
}

function renderCompanyTable() {
  const tbody = document.getElementById("companyDataBody");
  if (!tbody) return;
  
  tbody.innerHTML = companyFilteredEmps.map(emp => {
    let badgeClass = "status-badge--success";
    let statusText = "At Market";
    
    if (emp.marketIndex > 110) {
      badgeClass = "status-badge--warning";
      statusText = "Above Market";
    } else if (emp.marketIndex < 90) {
      badgeClass = "status-badge--danger";
      statusText = "Below Market";
    }
    
    return `
      <tr>
        <td><strong>${emp.id}</strong></td>
        <td><strong>${emp.name}</strong></td>
        <td>${emp.jobTitle}</td>
        <td>${emp.department}</td>
        <td>${emp.manager}</td>
        <td class="cell-currency">$${emp.salary.toLocaleString()}</td>
        <td class="cell-currency">$${emp.bonus.toLocaleString()}</td>
        <td>
          <div style="color:var(--color-warning); font-size:12px; font-weight:600;">
            ${"★" * emp.performanceRating}${emp.performanceRating}
          </div>
        </td>
        <td class="cell-number">${emp.tenure} yrs</td>
        <td class="cell-number">${emp.marketIndex}%</td>
        <td class="cell-number">${emp.compaRatio}</td>
        <td><span class="status-badge ${badgeClass}">● ${statusText}</span></td>
      </tr>
    `;
  }).join("");
}

// -------------------------------------------------------------
// 6. ANALYTICS MODULE CONTROLLERS
// -------------------------------------------------------------
const predJobTitle = document.getElementById("predJobTitle");
const predDepartment = document.getElementById("predDepartment");
const predFunction = document.getElementById("predFunction");
const predExperience = document.getElementById("predExperience");
const predEducation = document.getElementById("predEducation");
const predManagement = document.getElementById("predManagement");
const predLocation = document.getElementById("predLocation");
const runPredictionBtn = document.getElementById("runPrediction");

if (runPredictionBtn) {
  runPredictionBtn.addEventListener("click", () => {
    runPrediction();
    renderAnalyticsCharts();
  });
}

function initAnalyticsModule() {
  if (!predLocation) return;
  predLocation.innerHTML = LOCATIONS.slice(0, 50).map(loc => `
    <option value="${loc.city}">${loc.city}, ${loc.state}</option>
  `).join("");
  predLocation.value = "San Francisco";
}

function runPrediction() {
  const dept = predDepartment.value;
  const func = predFunction.value;
  const exp = parseInt(predExperience.value) || 0;
  const edu = predEducation.value;
  const management = predManagement.value;
  const cityId = predLocation.value;
  
  const city = LOCATIONS.find(c => c.city === cityId) || LOCATIONS[0];
  const geoMultiplier = city.geoMultiplier;
  
  // Base midpoint based on department
  let baseMid = 78000;
  if (dept === 'Engineering') baseMid = 112000;
  else if (dept === 'Product') baseMid = 102000;
  else if (dept === 'Sales') baseMid = 88000;
  else if (dept === 'Finance') baseMid = 92000;
  
  // Experience modifier: +4.8% per year
  const expMod = 1 + (exp * 0.048);
  
  // Education modifier
  let eduMod = 1.0;
  if (edu === 'Master') eduMod = 1.12;
  else if (edu === 'PhD') eduMod = 1.20;
  else if (edu === 'Associate') eduMod = 0.92;
  else if (edu === 'High School') eduMod = 0.82;
  
  // Management modifier
  let mgmtMod = 1.0;
  let bonusRatio = 0.12;
  if (management === 'small') { mgmtMod = 1.12; bonusRatio = 0.16; }
  else if (management === 'medium') { mgmtMod = 1.22; bonusRatio = 0.22; }
  else if (management === 'large') { mgmtMod = 1.32; bonusRatio = 0.28; }
  else if (management === 'department') { mgmtMod = 1.48; bonusRatio = 0.38; }
  
  // Calculate P50 base
  const p50_base = Math.round(baseMid * expMod * eduMod * mgmtMod * geoMultiplier);
  const p25_base = Math.round(p50_base * 0.85);
  const p75_base = Math.round(p50_base * 1.15);
  
  // Calculate bonus
  const p50_bonus = Math.round(p50_base * bonusRatio);
  const p25_bonus = Math.round(p50_bonus * 0.80);
  const p75_bonus = Math.round(p50_bonus * 1.20);
  
  // Calculate TCC
  const p50_tcc = p50_base + p50_bonus;
  const p25_tcc = p25_base + p25_bonus;
  const p75_tcc = p75_base + p75_bonus;
  
  // Update DOM
  document.getElementById("predBaseP50").innerHTML = `$${p50_base.toLocaleString()} <span style="font-size:10px; font-weight:400; color:var(--color-ink-muted-48)">/ yr</span>`;
  document.getElementById("predBaseP25").textContent = `$${(p25_base/1000).toFixed(0)}k`;
  document.getElementById("predBaseP75").textContent = `$${(p75_base/1000).toFixed(0)}k`;
  
  document.getElementById("predBonusP50").innerHTML = `$${p50_bonus.toLocaleString()} <span style="font-size:10px; font-weight:400; color:var(--color-ink-muted-48)">/ yr</span>`;
  document.getElementById("predBonusP25").textContent = `$${(p25_bonus/1000).toFixed(0)}k`;
  document.getElementById("predBonusP75").textContent = `$${(p75_bonus/1000).toFixed(0)}k`;
  
  document.getElementById("predTotalP50").innerHTML = `$${p50_tcc.toLocaleString()} <span style="font-size:10px; font-weight:400; color:var(--color-ink-muted-48)">/ yr</span>`;
  document.getElementById("predTotalP25").textContent = `$${(p25_tcc/1000).toFixed(0)}k`;
  document.getElementById("predTotalP75").textContent = `$${(p75_tcc/1000).toFixed(0)}k`;
  
  // Update Range Fill Bars
  document.getElementById("predBaseFill").style.left = "15%";
  document.getElementById("predBaseFill").style.width = "70%";
  document.getElementById("predBaseMarker").style.left = "50%";
  
  document.getElementById("predBonusFill").style.left = "20%";
  document.getElementById("predBonusFill").style.width = "60%";
  document.getElementById("predBonusMarker").style.left = "50%";
  
  document.getElementById("predTotalFill").style.left = "15%";
  document.getElementById("predTotalFill").style.width = "70%";
  document.getElementById("predTotalMarker").style.left = "50%";
  
  // Confidence Details
  const confidence = 88 + Math.round(exp % 5) + (geoMultiplier >= 1.2 ? 3 : 1);
  document.getElementById("confidenceValue").textContent = `${confidence}%`;
  document.getElementById("confidenceRange").textContent = `$${(p25_base/1000).toFixed(0)}k — $${(p75_base/1000).toFixed(0)}k`;
  
  const matches = Math.round(180 + exp * 12 + geoMultiplier * 45);
  document.getElementById("confidenceSample").textContent = `${matches} comparable roles`;
  
  const statusBadge = document.querySelector("#moduleAnalytics .confidence-detail .status-badge");
  if (statusBadge) {
    if (geoMultiplier >= 1.25) {
      statusBadge.textContent = "● Above Market";
      statusBadge.className = "status-badge status-badge--warning";
    } else if (geoMultiplier <= 0.90) {
      statusBadge.textContent = "● Below Market";
      statusBadge.className = "status-badge status-badge--danger";
    } else {
      statusBadge.textContent = "● At Market";
      statusBadge.className = "status-badge status-badge--success";
    }
  }
}

function renderAnalyticsCharts() {
  const canvas = document.getElementById("featureImportanceChart");
  if (!canvas) return;
  
  safeDestroyChart("importance");
  
  const ctx = canvas.getContext("2d");
  activeCharts["importance"] = new Chart(ctx, {
    type: "bar",
    data: {
      labels: ["Experience", "Education", "Job Function", "Department", "Location", "Management Scope"],
      datasets: [{
        data: [
          PREDICTION_WEIGHTS.experience * 100,
          PREDICTION_WEIGHTS.education * 100,
          PREDICTION_WEIGHTS.function * 100,
          PREDICTION_WEIGHTS.department * 100,
          PREDICTION_WEIGHTS.location * 100,
          PREDICTION_WEIGHTS.managementScope * 100
        ],
        backgroundColor: "rgba(0, 102, 204, 0.75)",
        borderColor: "#0066cc",
        borderWidth: 1,
        borderRadius: 4
      }]
    },
    options: {
      indexAxis: "y",
      responsive: true,
      maintainAspectRatio: false,
      plugins: { legend: { display: false } },
      scales: {
        x: { ticks: { font: { family: "Inter", size: 8 } } },
        y: { ticks: { font: { family: "Inter", size: 9 } } }
      }
    }
  });
}

// -------------------------------------------------------------
// 7. INITIALIZATION RUNNERS
// -------------------------------------------------------------
window.onload = () => {
  // Setup default view
  navigateTo("home");
  
  // Fill all inputs & sliders
  initHotJobsCarousel();
  initTCS();
  
  // Market Module Fill
  initMarketModule();
  
  // Company Module Fill
  initCompanyModule();
  
  // Analytics Module Fill
  initAnalyticsModule();
  
  // Renders US Map initially
  renderUSMap();
  
  // Populate Employee Dropdown inside Card 3 TCS
  const select = document.getElementById("tcsEmployeeSelect");
  if (select) {
    select.addEventListener("change", (e) => {
      updateTCSCard(e.target.value);
    });
  }
  
  // Populate Department Dropdown for Scatter plot selection
  const scatterDeptSelect = document.getElementById("scatter-dept-select");
  if (scatterDeptSelect) {
    scatterDeptSelect.addEventListener("change", renderScatterPlot);
  }
};

// Expose routing globally for navigation
window.navigateTo = navigateTo;
window.changeCompanyPage = (dir) => {
  // Not used anymore due to single scroll table
};
window.toggleMarketTab = (tab) => {
  activeMarketCompTab = tab;
  renderMarketTable();
};
