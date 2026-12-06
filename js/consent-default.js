/* Google Consent Mode v2: Vorgabe ist "verweigert".
   Diese Datei wird als ERSTES Script im <head> geladen (blockierend, ohne defer)
   und laeuft damit vor allem anderen. Als Inline-Snippet ginge das hier nicht,
   weil die Content-Security-Policy dieser Seite script-src 'self' erzwingt. */
window.dataLayer = window.dataLayer || [];
function gtag() { window.dataLayer.push(arguments); }
gtag('consent', 'default', {
  ad_storage: 'denied',
  analytics_storage: 'denied',
  ad_user_data: 'denied',
  ad_personalization: 'denied',
  wait_for_update: 500
});
