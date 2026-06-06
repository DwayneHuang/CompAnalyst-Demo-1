# CompSight Compensation Analytics Platform — Component Hierarchy

This document lists the structure and tree layout of the HTML/CSS components in the CompSight single-page dashboard application.

---

## 1. Global Layout Shell

All modules and subviews are contained inside a fixed `1280 × 800` viewport boundary:

```mermaid
graph TD
    App[1280 × 800 Screen Container]
    App --> GlobalNav[Global Header Navigation]
    App --> SubNav[Sub-Navigation / Tabs]
    App --> MainContent[Main Content Module Container]
    MainContent --> M1[Module 1: Home Dashboard]
    MainContent --> M2[Module 2: Market Data]
    MainContent --> M3[Module 3: Our Company]
    MainContent --> M4[Module 4: Analytics]
```

---

## 2. Component Hierarchies by Module

### 2.1 Global Header & Navigation
*   **Global Navigation (`.global-nav`)**
    *   Brand (`.global-nav__brand`)
        *   Logo (Inline SVG)
        *   Platform Title (`CompSight`)
    *   Actions (`.global-nav__actions`)
        *   Notification Trigger (`#notificationBtn` + badge)
        *   User Profile (`.global-nav__user` with avatar + name)
*   **Sub Navigation (`.sub-nav`)**
    *   Tabs Container (`.sub-nav__tabs`)
        *   Home Tab Button (`#tabHome` + SVG)
        *   Market Data Tab Button (`#tabMarket` + SVG)
        *   Our Company Tab Button (`#tabCompany` + SVG)
        *   Analytics Tab Button (`#tabAnalytics` + SVG)
    *   Breadcrumb Display (`#breadcrumb`)

---

### 2.2 Module 1: Home Dashboard (`#moduleHome`)
Layout uses a multi-column CSS Grid (`.dashboard-grid`):

*   **Grid Column 1**
    *   **Card 1: Market Price a Job (`.card--market-price`)**
        *   Card Header (Title + Subtitle)
        *   Search Form Container
            *   Search Input Group (Input box + dynamic autocomplete dropdown `.search-group__suggestions`)
            *   Action Button (`#jobSearchGo`)
    *   **Card 2: Hot Jobs Carousel (`.card--hot-jobs`)**
        *   Card Header (Title + Subtitle + Badge)
        *   Carousel track container (cards for 5 trending jobs loaded via script)
        *   Nav indicators (Prev/Next buttons, bullets)
    *   **Card 3: Total Compensation Statement (`.card--tcs`)**
        *   Card Header (Title + Subtitle)
        *   Dropdown Selector (`#tcsEmployeeSelect`)
        *   TCS Statement Panel (Renders employee details: base, bonus, stock, benefits, MRP, and market alignment indicator)
*   **Grid Column 2**
    *   **Card 4: Pay vs. Market Scatter Plot (`.card--employees`)**
        *   Card Header (Title + Subtitle)
        *   Chart Canvas (`#employeeScatterChart`)
        *   Color-coded alignment legend (Within Range, Overpaid, Underpaid)
    *   **Card 5: Cost to Budget Histogram (`.card--cost-budget`)**
        *   Card Header (Title + Subtitle)
        *   Controls Bar (Department selector + Budget threshold number input)
        *   Chart Canvas (`#costBudgetChart`)
*   **Grid Column 3**
    *   **Card 6: Metro Differentials Map (`.card--metro-map`)**
        *   Card Header (Title + Subtitle)
        *   Map SVG Wrapper (Renders 50 US State paths + ~300 city dots color-coded by pay index)
        *   Legend Bar (Lower to Higher scale)
        *   Interactive Hover Tooltip (`#mapTooltip`)
    *   **Card 7: Relocation Wizard (`.card--relocation`)**
        *   Card Header (Title + Subtitle)
        *   Configuration Form (Job level select, current city, target city, salary input)
        *   Sub-charts container (Geo Differential Bar Chart canvas + Cost of Living Comparison Bar Chart canvas)
        *   Result summary overlay

---

### 2.3 Module 2: Market Data Benchmarking (`#moduleMarket`)
Two-pane layout with a left filter bar and right data panel:

*   **Left Filter Sidebar (`.filter-panel`)**
    *   Title with Reset Button (`#marketClearFilters`)
    *   Form Groups (Title Search Input, Department Select, Function Select, Experience Level Select, Education Level Select, Location Select)
*   **Right Data Grid (`.data-panel`)**
    *   Summary Row (Result count + tabs for Base / Bonus / TDC metric switching)
    *   Sortable Data Table (`#marketDataTable`)
        *   Table Headers (Sort triggers for Title, Dept, Function, Level, Experience, Education, P25, P50, P75, P90)
        *   Table Body (Matching job rows with highlighted midpoints)

---

### 2.4 Module 3: Our Company Directory (`#moduleCompany`)
Similar to the Market Data module but geared toward internal employees:

*   **Left Filter Sidebar (`.filter-panel`)**
    *   Title with Reset Button (`#companyClearFilters`)
    *   Form Groups (Employee Name search input, Department Select, Performance Rating Select, Market Position Index Select)
*   **Right Employee Grid (`.data-panel`)**
    *   Summary Row (Result count display)
    *   Roster Table (`#companyDataTable`)
        *   Table Headers (ID, Name, Job, Department, Manager, Salary, Bonus, Rating, Tenure, Market Index, Compa-ratio)
        *   Table Body (Employee rows showing performance stars and color-coded market status badges: At Market, Underpaid, Overpaid)

---

### 2.5 Module 4: Analytics Tool (`#moduleAnalytics`)
Split layout for modeling:

*   **Prediction Input Panel (`.prediction-form`)**
    *   Header (Title + Subtitle)
    *   Inputs: Job title dropdown, Department, Function, Years of Experience, Education required, Management Scope toggle, Target Location
*   **Outputs & Insights Dashboard (`.prediction-results`)**
    *   Predictive compensation cards (Base, Bonus, and TDC percentiles: P25, P50, P75)
    *   Feature Importance card (Horizontal Bar Chart canvas displaying variable weights)
    *   Reliability Gauge (Confidence score, margin of error metric badges)
