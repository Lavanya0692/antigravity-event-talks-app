# BigQuery Release Notes Explorer

A modern, responsive web application built with **Python Flask** and vanilla **HTML, JavaScript, and CSS** to browse, search, filter, and share Google Cloud BigQuery release notes.

## Features
- **Live Sync**: Pulls real-time release notes directly from the official Google Cloud feed.
- **Micro-Categorization**: Splits daily release note entries into individual, granular updates (e.g. Features, Changes, Issues, Announcements) for focused reading.
- **Fuzzy Search & Filters**: Search content and filter by type (Features, Changes, etc.) using interactive chips.
- **Tweet Composer**: Select any update, and the app will automatically draft a formatted Tweet (under 280 characters, including the source link) for Twitter/𝕏 Web Intent.
- **Premium Tech Aesthetic**: Dark theme, smooth transitions, glowing selected states, and dynamic spinners.

## Files Created
- [app.py](file:///C:/Users/srila/agy-cli-projects/bq-releases-notes/app.py): Flask server that fetches, parses, and serves the RSS feed as JSON.
- [templates/index.html](file:///C:/Users/srila/agy-cli-projects/bq-releases-notes/templates/index.html): Semantic HTML layout.
- [static/css/style.css](file:///C:/Users/srila/agy-cli-projects/bq-releases-notes/static/css/style.css): Custom CSS styles with dark-theme aesthetics.
- [static/js/app.js](file:///C:/Users/srila/agy-cli-projects/bq-releases-notes/static/js/app.js): Frontend controller for filtering, searching, selecting, and tweeting.
- [requirements.txt](file:///C:/Users/srila/agy-cli-projects/bq-releases-notes/requirements.txt): Python dependency lists.

## How to Run

1. **Install Python**: Make sure Python 3.x is installed. You can download it from [python.org](https://www.python.org/downloads/).
2. **Install Dependencies**:
   ```bash
   pip install -r requirements.txt
   ```
3. **Run the App**:
   ```bash
   python app.py
   ```
4. **Open in Browser**: Open your browser and navigate to `http://127.0.0.1:5000`.
