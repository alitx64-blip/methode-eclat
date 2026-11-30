(() => {
  const analyticsHost = "eclat.dametdesens.com";
  const endpoint = "https://dametdesens.com/api/track";
  const preferenceKey = "dads:stats-opt-out";
  const enabled = location.hostname === analyticsHost;
  const preference = document.querySelector("#statsPreference");
  const allowedEvents = new Set(["eclat_start", "eclat_complete"]);

  function optedOut() {
    try {
      return localStorage.getItem(preferenceKey) === "1";
    } catch {
      return true;
    }
  }

  function send(payload) {
    if (!enabled || optedOut()) return false;
    // Same-site cross-origin request. The main domain sees an existing admin
    // cookie when present. A simple text POST avoids a CORS preflight.
    void fetch(endpoint, {
      method: "POST",
      credentials: "include",
      keepalive: true,
      referrerPolicy: "no-referrer",
      headers: { "Content-Type": "text/plain" },
      body: JSON.stringify(payload),
    }).catch(() => {});
    return true;
  }

  function acquisitionSource() {
    const known = new Map([
      ["google", "Google"], ["instagram", "Instagram"], ["ig", "Instagram"],
      ["facebook", "Facebook"], ["fb", "Facebook"], ["newsletter", "Newsletter"],
      ["bing", "Bing"], ["whatsapp", "WhatsApp"], ["linkedin", "LinkedIn"],
    ]);
    const campaign = new URLSearchParams(location.search).get("utm_source")?.trim().toLowerCase();
    if (campaign) return known.get(campaign) ?? "Campagne UTM autre";
    if (!document.referrer) return "Direct";
    try {
      const host = new URL(document.referrer).hostname;
      if (/(^|\.)dametdesens\.com$/.test(host)) return undefined;
      if (/(^|\.)google\.(com|fr|es|be|ch|ca|co\.uk|com\.au|de|it|nl)$/.test(host)) return "Google";
      if (/(^|\.)instagram\.com$/.test(host)) return "Instagram";
      if (/(^|\.)facebook\.com$|^fb\.com$/.test(host)) return "Facebook";
      if (/(^|\.)bing\.com$/.test(host)) return "Bing";
      if (/(^|\.)linkedin\.com$/.test(host)) return "LinkedIn";
      if (/(^|\.)whatsapp\.com$|^wa\.me$/.test(host)) return "WhatsApp";
    } catch {
      // A malformed referrer is reported with the same generic category.
    }
    return "Autre";
  }

  window.eclatStats = kind => allowedEvents.has(kind) && send({ kind });

  if (enabled) {
    document.querySelector("#statsPrivacy").hidden = false;
    const render = () => {
      preference.textContent = optedOut() ? "Réactiver la mesure d’audience" : "Désactiver la mesure d’audience";
    };
    preference.addEventListener("click", () => {
      try {
        if (optedOut()) localStorage.removeItem(preferenceKey);
        else localStorage.setItem(preferenceKey, "1");
        document.querySelector("#statsPreferenceStatus").textContent = "";
        render();
      } catch {
        document.querySelector("#statsPreferenceStatus").textContent = "Impossible d’enregistrer ce choix dans ce navigateur.";
      }
    });
    render();
    send({ kind: "page_view", path: "/eclat", source: acquisitionSource() });
  }
})();
