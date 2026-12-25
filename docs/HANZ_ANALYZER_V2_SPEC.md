# HANZ ANALYZER V2.0
## PROJECT SPECIFICATION

Date: 25 December 2026
Status: DESIGN AND WORKSPACE PREPARATION

### 1. PROJECT PURPOSE
HANZ ANALYZER V2.0 is a mobile-first application for descriptive presentation of historical and incoming market data.

### 2. SEVEN-PAGE STRUCTURE
1. Dashboard
2. Archive Overview
3. Historical Visualization
4. Dataset Information
5. Data Quality
6. Reports
7. Settings & About

### 3. CORE FEATURES
- Modern mobile navigation with clear icons.
- Historical OHLC chart using local JSON data.
- Online chart using genuine received market data.
- Explicit Online, Offline, Connecting, and Error states.
- Visible data timestamps and source information.
- Offline access to preserved historical data.
- Safe fallback when network access is unavailable.
- PWA installation and local asset caching.
- Optional interface sound controls.

### 4. ONLINE DATA REQUIREMENTS
- No fabricated or animated market candles.
- Display only data actually received from a documented source.
- Show source identity and last update timestamp.
- Handle stale, missing, delayed, and disconnected data.
- Do not silently replace online data with old cached data.
- Keep online requests separate from static asset caching.

### 5. DATA QUALITY
- Record dataset format and date range.
- Check missing or malformed OHLC values.
- Check timestamp ordering and duplicate timestamps.
- Report findings descriptively without predictive claims.

### 6. EXCLUDED FROM V2.0
- Automatic HANZ AI module.
- Trading signals and recommendations.
- Price predictions.
- Trade execution or broker integration.
- Strategy optimization and profitability claims.

### 7. PRESERVATION
- V1.0, V1.1, and V1.3 are immutable reference versions.
- V2.0 development stays inside HANZ_ANALYZER_V2.0.
- Source files must be copied, not moved or overwritten.

### 8. VALIDATION STATUS
- Workspace created.
- V1.1 technical assets copied.
- Historical JSON SHA-256 verified identical.
- HTML implementation not started.
- Online data source not selected.
- Functional validation not started.
