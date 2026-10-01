# Google Analytics

The homepage retains the existing GA4 measurement ID `G-EK911H0RT5` in its `ga4-measurement-id` meta tag. `analytics.js` tracks page and section views, CV downloads (`download_resume`), email clicks, outbound links, and internal navigation.

Localhost, loopback, and file previews do not load Google Analytics or send events. The self-contained 404 page does not load analytics.

To change the production data stream, update the meta tag in `index.html`. Invalid or missing IDs leave tracking disabled. The existing analytics account and data-stream configuration have not been changed by this overhaul.
