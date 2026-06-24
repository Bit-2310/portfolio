# Google Analytics Setup

This portfolio is already wired for GA4 through `analytics.js`.

## What Is Tracked

- Page views
- Section views for portfolio sections with IDs
- Resume downloads
- Email clicks
- Outbound project/GitHub links
- Internal navigation clicks

## To Enable

1. Create a GA4 web data stream in Google Analytics.
2. Copy the Measurement ID, which looks like `G-XXXXXXXXXX`.
3. Replace the placeholder meta tag value in both `index.html` and `404.html`:

```html
<meta name="ga4-measurement-id" content="G-XXXXXXXXXX">
```

Current placeholder:

```html
<meta name="ga4-measurement-id" content="GA4_MEASUREMENT_ID_PLACEHOLDER">
```

While the placeholder is present, `analytics.js` stays in no-op mode and does not load Google Tag Manager.
