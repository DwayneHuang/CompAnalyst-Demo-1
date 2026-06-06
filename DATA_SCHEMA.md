# CompSight Compensation Analytics Platform — Data Schema Documentation

This document describes the structure, types, and metadata of the static mock datasets used by the CompSight platform. All data is declared in [data.js](file:///Users/huangdengwei/Downloads/antigravity-demo/demo6/data.js) and loaded globally as read-only constants.

---

## 1. Global Categorical Metadata Arrays

These arrays define the standard lists of dimensions used throughout the application for filtering and selection.

### 1.1 `DEPARTMENTS`
Lists all functional business departments represented in the company.
- **Type**: `string[]`
- **Values**: `["Engineering", "Product", "HR", "Finance", "Sales"]`

### 1.2 `JOB_FAMILIES`
Groupings of jobs with similar characteristics.
- **Type**: `string[]`
- **Values**: `["Technology", "Business", "Operations", "Creative", "Leadership"]`

### 1.3 `EDUCATION_LEVELS`
Required or achieved levels of education.
- **Type**: `string[]`
- **Values**: `["High School", "Associate", "Bachelor", "Master", "PhD"]`

### 1.4 `EXPERIENCE_LEVELS`
Standard years-of-experience ranges.
- **Type**: `string[]`
- **Values**: `["Entry (0-2)", "Junior (2-5)", "Mid (5-8)", "Senior (8-12)", "Lead (12-15)", "Principal (15+)"]`

---

## 2. Table Schemas

### 2.1 Locations Database (`LOCATIONS`)
Contains geographical and economic metrics for 300 US metropolitan areas. This table fuels the interactive US Map and the relocation cost index calculations.

| Property | Type | Description | Range / Example |
| :--- | :--- | :--- | :--- |
| `city` | `string` | The metropolitan area name | `"San Francisco"` |
| `state` | `string` | Two-letter state abbreviation | `"CA"` |
| `lat` | `number` | Latitude for map plot coordinate mapping | `37.7749` |
| `lng` | `number` | Longitude for map plot coordinate mapping | `-122.4194` |
| `colIndex` | `number` | Cost of Living Index relative to national average (1.0) | `0.80 - 2.50` (SF = `1.82`) |
| `geoMultiplier` | `number` | Geographic salary adjustment factor relative to baseline (1.0) | `0.85 - 1.45` (SF = `1.40`) |
| `avgBase` | `number` | Calculated average base salary for the city | `$55,000 - $175,000` |
| `avgTCC` | `number` | Calculated average Total Cash Compensation for the city | `$65,000 - $230,000` |

### 2.2 Jobs Benchmarking Database (`JOBS`)
A list of 500 job codes representing standard roles, description, requirements, and national compensation percentiles.

| Property | Type | Description | Example |
| :--- | :--- | :--- | :--- |
| `id` | `number` | Unique sequential identifier | `1` |
| `title` | `string` | Official job title | `"Senior Software Engineer"` |
| `description` | `string` | Brief description of job responsibilities | `"Responsible for executing key responsibilities..."` |
| `department` | `string` | Primary department | `"Engineering"` |
| `function` | `string` | Specific role function | `"Software Development"` |
| `educationReq` | `string` | Minimum education required | `"Bachelor"` |
| `experienceReq` | `string` | Minimum experience range required | `"Senior (8-12)"` |
| `jobFamily` | `string` | Category of job family | `"Technology"` |
| `marketLevel` | `string` | Standardized job level classification (M1-M7) | `"M4"` |
| `baseP25` | `number` | 25th percentile national baseline base salary | `$120,000` |
| `baseP50` | `number` | 50th percentile national baseline base salary (Midpoint) | `$140,000` |
| `baseP75` | `number` | 75th percentile national baseline base salary | `$160,000` |
| `baseP90` | `number` | 90th percentile national baseline base salary | `$180,000` |
| `bonusP25` | `number` | 25th percentile national baseline annual bonus | `$12,000` |
| `bonusP50` | `number` | 50th percentile national baseline annual bonus | `$18,000` |
| `bonusP75` | `number` | 75th percentile national baseline annual bonus | `$25,000` |
| `bonusP90` | `number` | 90th percentile national baseline annual bonus | `$32,000` |
| `tccP25` | `number` | 25th percentile national baseline Total Cash Compensation | `$132,000` |
| `tccP50` | `number` | 50th percentile national baseline Total Cash Compensation | `$158,000` |
| `tccP75` | `number` | 75th percentile national baseline Total Cash Compensation | `$185,000` |
| `tccP90` | `number` | 90th percentile national baseline Total Cash Compensation | `$212,000` |

### 2.3 Employees Database (`EMPLOYEES`)
A collection of 100 internal employee records for tracking compensation index, tenure, rating, and market alignment.

| Property | Type | Description | Example |
| :--- | :--- | :--- | :--- |
| `id` | `string` | Unique alphanumeric identifier | `"E001"` |
| `name` | `string` | First and last name of the employee | `"Alex Rivera"` |
| `jobTitle` | `string` | Current job title | `"Senior Software Engineer"` |
| `department` | `string` | Current department | `"Engineering"` |
| `manager` | `string` | Name of the employee's direct manager | `"Sarah Kim"` |
| `salary` | `number` | Current annual base salary | `$155,000` |
| `bonus` | `number` | Current annual variable bonus | `$22,000` |
| `performanceRating` | `number` | Latest performance evaluation rating (1 to 5 stars) | `4` |
| `tenure` | `number` | Number of years employed at the company | `5.2` |
| `marketIndex` | `number` | Employee's base salary divided by target market reference point (expressed as %) | `102` |
| `compaRatio` | `number` | Employee's salary divided by national baseline midpoint | `0.98` |
| `compositeMRP` | `number` | The localized market reference point (P50) for the job and city | `$158,000` |
| `location` | `string` | Local city office | `"San Francisco"` |

---

## 3. Dynamic Widgets & Prediction Data

### 3.1 Featured Employees (`FEATURED_EMPLOYEES`)
A subset of 5 employees pre-compiled with high fidelity to populate the **Total Compensation Statement** generator.
- Includes: John Smith, Sarah Johnson, David Lee, Emily Brown, Michael Chen.

### 3.2 Hot Jobs (`HOT_JOBS`)
Trending positions for the homepage carousel.
- Includes properties: `title`, `trend`, `avgSalary`, `openings`.

### 3.3 Prediction Weights (`PREDICTION_WEIGHTS`)
Coefficients used by the Analytics model simulation to forecast target base and bonus amounts.
- `experience`: `0.28`
- `education`: `0.15`
- `function`: `0.20`
- `department`: `0.12`
- `location`: `0.18`
- `managementScope`: `0.07`
