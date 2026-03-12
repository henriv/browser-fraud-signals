import { useState, useEffect } from "react";

const browserSupport = [
  {
    name: "canvas2dHash",
    chrome: "✓", firefox: "✓", safari: "✓", edge: "✓", brave: "~", samsung: "✓",
    note: "Brave randomiseerib canvas output'i — hash erineb igal laadimisel"
  },
  {
    name: "webglVendor / Renderer",
    chrome: "✓", firefox: "✓", safari: "✓", edge: "✓", brave: "~", samsung: "✓",
    note: "Brave blokeerib UNMASKED_VENDOR extension — tagastab generilise stringe"
  },
  {
    name: "audioHash",
    chrome: "✓", firefox: "✓", safari: "✓", edge: "✓", brave: "~", samsung: "✓",
    note: "Brave lisab audio output'ile müra — hash ebastabiilne"
  },
  {
    name: "navigator.webdriver",
    chrome: "✓", firefox: "✓", safari: "✗", edge: "✓", brave: "✓", samsung: "✗",
    note: "Safari & Samsung ei eksponeeri seda flaggi — kasuta alternatiive"
  },
  {
    name: "deviceMemory",
    chrome: "✓", firefox: "✗", safari: "✗", edge: "✓", brave: "✓", samsung: "✓",
    note: "Firefox & Safari ei toeta — tagastab undefined"
  },
  {
    name: "navigator.connection",
    chrome: "✓", firefox: "✗", safari: "✗", edge: "✓", brave: "✓", samsung: "✓",
    note: "NetworkInformation API — Firefox & Safari ei toeta"
  },
  {
    name: "WebRTC IP leak",
    chrome: "✓", firefox: "✓", safari: "~", edge: "✓", brave: "✗", samsung: "✓",
    note: "Brave blokeerib WebRTC leaki by default. Safari limiteerib ICE candidates"
  },
  {
    name: "fontsDetected",
    chrome: "✓", firefox: "~", safari: "~", edge: "✓", brave: "~", samsung: "✓",
    note: "CSS/canvas font probing töötab, aga Safari & Firefox limiteerivad font loendi"
  },
  {
    name: "Notification.permission",
    chrome: "✓", firefox: "✓", safari: "✓", edge: "✓", brave: "✓", samsung: "✓",
    note: "Täielik tugi kõikjal"
  },
  {
    name: "speechSynthesis voices",
    chrome: "✓", firefox: "✓", safari: "✓", edge: "✓", brave: "~", samsung: "✓",
    note: "Voice list on OS-spetsiifiline — hea fingerprint signal"
  },
  {
    name: "navigator.getBattery()",
    chrome: "✓", firefox: "✗", safari: "✗", edge: "✓", brave: "✗", samsung: "✓",
    note: "Privacy concerns — Firefox, Safari, Brave eemaldanud selle API"
  },
  {
    name: "hardwareConcurrency",
    chrome: "✓", firefox: "✓", safari: "✓", edge: "✓", brave: "~", samsung: "✓",
    note: "Brave võib tagastada rounded/fake väärtuse"
  },
  {
    name: "DeviceMotion / Gyro",
    chrome: "✓", firefox: "✓", safari: "~", edge: "✓", brave: "✓", samsung: "✓",
    note: "Safari nõuab alates iOS 13 kasutaja luba"
  },
  {
    name: "Pointer pressure",
    chrome: "✓", firefox: "✓", safari: "✓", edge: "✓", brave: "✓", samsung: "✓",
    note: "Kõikidel mobiilibrauseritel täielik tugi"
  },
  {
    name: "localStorage / sessionStorage",
    chrome: "✓", firefox: "✓", safari: "~", edge: "✓", brave: "✓", samsung: "✓",
    note: "Safari ITP kustutab localStorage 7 päeva pärast inaktiivsust"
  },
  {
    name: "IndexedDB token",
    chrome: "✓", firefox: "✓", safari: "~", edge: "✓", brave: "✓", samsung: "✓",
    note: "Safari ITP kustutab ka IDB 7 päeva pärast — kasuta server-side tokeneid"
  },
  {
    name: "WebCrypto subtle",
    chrome: "✓", firefox: "✓", safari: "✓", edge: "✓", brave: "✓", samsung: "✓",
    note: "Täielik tugi kõikjal — kasuta crypto.subtle.generateKey fingerprint'iks"
  },
  {
    name: "TLS JA3/JA4 fingerprint",
    chrome: "✓", firefox: "✓", safari: "✓", edge: "✓", brave: "✓", samsung: "✓",
    note: "Server-side signal — ei sõltu browserist, aga TLS lib versioon erineb"
  },
];

const categories = [
  {
    id: "device",
    icon: "⬡",
    label: "Device Fingerprint",
    color: "#161718",
    accent: "#003D4D",
    signals: [
      { name: "userAgent", type: "string", risk: "medium", desc: "Identifies browser & OS — mismatch with other signals (e.g. iOS UA but no touch) flags spoofing or emulation", code: "navigator.userAgent" },
      { name: "platform", type: "string", risk: "low", desc: "Cross-check against userAgent — 'Win32' UA claiming to be mobile = bot emulating mobile device", code: "navigator.platform" },
      { name: "hardwareConcurrency", type: "int", risk: "medium", desc: "1–2 cores = headless VM or cheap bot farm server. Unusually high (64+) = server masquerading as desktop", code: "navigator.hardwareConcurrency" },
      { name: "deviceMemory", type: "float", risk: "medium", desc: "Bots often run in low-memory containers (0.25–1 GB). Real users rarely have under 2 GB — use as bot probability feature", code: "navigator.deviceMemory" },
      { name: "maxTouchPoints", type: "int", risk: "high", desc: "0 = no touch screen (desktop/bot). Bots emulating mobile set UA to iPhone but forget maxTouchPoints — stays 0, exposing the lie", code: "navigator.maxTouchPoints" },
      { name: "screenWidth / screenHeight", type: "int", risk: "medium", desc: "Bots use default headless dimensions (1280×720, 800×600). Real users have diverse, irregular screen sizes — outlier detection works well here", code: "screen.width, screen.height" },
      { name: "windowWidth / windowHeight", type: "int", risk: "medium", desc: "Headless browsers often have viewport = full screen with no toolbars. Ratio vs screenWidth reveals automation — real users have smaller windows", code: "window.innerWidth/Height" },
      { name: "devicePixelRatio", type: "float", risk: "medium", desc: "Headless Chrome defaults to 1.0. Real mobile devices are 2.0–3.0. Low DPR on 'mobile' UA = bot", code: "window.devicePixelRatio" },
      { name: "colorDepth", type: "int", risk: "low", desc: "Headless environments often report 24bpp vs standard 32bpp on real displays — minor signal, use in fingerprint composite", code: "screen.colorDepth" },
      { name: "screenOrientation", type: "string", risk: "low", desc: "Bots never rotate — always 'landscape-primary'. Real mobile users switch. Static orientation across sessions = possible automation", code: "screen.orientation.type" },
      { name: "cookiesEnabled", type: "bool", risk: "high", desc: "False = browser in private/restricted mode or scripted client. Legitimate users almost never disable cookies — strong bot/fraud signal", code: "navigator.cookieEnabled" },
      { name: "doNotTrack", type: "string", risk: "medium", desc: "Privacy-conscious users set this — useful for segmenting fraud rings that bulk-configure browsers with identical privacy settings", code: "navigator.doNotTrack" },
      { name: "javaEnabled", type: "bool", risk: "medium", desc: "Java is dead on real browsers. True = outdated system or spoofed UA. Useful for detecting ancient account takeover toolkits", code: "navigator.javaEnabled()" },
      { name: "pdfViewerEnabled", type: "bool", risk: "low", desc: "Headless browsers typically lack PDF viewer — false on 'Chrome' UA is unusual and adds to bot score", code: "navigator.pdfViewerEnabled" },
      { name: "languages", type: "array", risk: "high", desc: "Single-language array ['en'] + IP from Russia = VPN or account farm. Language mismatch with billing address is strong fraud signal", code: "navigator.languages" },
      { name: "vendor", type: "string", risk: "medium", desc: "Empty vendor string on Chrome UA = headless Chromium. Automated tools often forget to spoof this field", code: "navigator.vendor" },
      { name: "product", type: "string", risk: "low", desc: "Should always be 'Gecko' in real browsers. Wrong value or missing = custom automation framework, not a real browser", code: "navigator.product" },
      { name: "oscpu", type: "string", risk: "medium", desc: "Firefox-only — reveals true OS under spoofed UA. Bot claiming macOS Firefox but oscpu says Linux = VM-based fraud tool", code: "navigator.oscpu" },
    ]
  },
  {
    id: "canvas",
    icon: "◈",
    label: "Canvas & GPU Fingerprint",
    color: "#FF6B35",
    accent: "#3D1A0A",
    signals: [
      { name: "canvas2dHash", type: "hash", risk: "high", desc: "Each GPU+driver+font combo renders pixels differently — creates a hardware fingerprint that persists across incognito, VPNs, and cookie clears. Identical hash across many accounts = same physical machine = fraud ring", code: "ctx.getImageData(...)" },
      { name: "webglVendor", type: "string", risk: "high", desc: "Reveals the GPU manufacturer. 'SwiftShader' or 'Google' = software renderer inside headless/VM — no real GPU present, strong bot signal", code: "gl.getParameter(UNMASKED_VENDOR_WEBGL)" },
      { name: "webglRenderer", type: "string", risk: "high", desc: "Exact GPU model string. Bots running in VMs show 'ANGLE (Google, Vulkan 1.3.0)' or 'Mesa'. Real users show e.g. 'NVIDIA GeForce RTX 3080'. Cluster accounts by GPU to find farms", code: "gl.getParameter(UNMASKED_RENDERER_WEBGL)" },
      { name: "webglHash", type: "hash", risk: "high", desc: "Rendered 3D scene hash — even more unique than 2D canvas. Two accounts sharing this hash almost certainly ran on the same physical GPU", code: "gl.readPixels(...)" },
      { name: "webglExtensions", type: "array", risk: "medium", desc: "Extension list varies by GPU driver version. Identical extension sets across accounts adds confidence to device-sharing detection in fraud rings", code: "gl.getSupportedExtensions()" },
      { name: "webglParams", type: "object", risk: "medium", desc: "Hardware limits like MAX_TEXTURE_SIZE differ per GPU. Adds entropy to the device fingerprint — helps disambiguate devices with same UA", code: "gl.getParameter(gl.MAX_TEXTURE_SIZE)" },
      { name: "webgl2Supported", type: "bool", risk: "medium", desc: "False on outdated systems or restricted VMs. Mismatch with modern UA (e.g. Chrome 120 without WebGL2) = tampered environment", code: "!!canvas.getContext('webgl2')" },
    ]
  },
  {
    id: "audio",
    icon: "◎",
    label: "Audio Fingerprint",
    color: "#A855F7",
    accent: "#1E0D35",
    signals: [
      { name: "audioHash", type: "hash", risk: "high", desc: "Audio processing output varies by OS audio stack and hardware DAC — produces a stable device fingerprint. Survives incognito and VPNs. Same hash on 50 accounts = same machine running account farm", code: "AudioContext + OfflineAudioContext" },
      { name: "audioContextState", type: "string", risk: "medium", desc: "'suspended' immediately on load = bot (no user gesture). Real browsers start suspended then switch to 'running' on first interaction. Bots never interact so state never changes", code: "ctx.state" },
      { name: "sampleRate", type: "int", risk: "medium", desc: "44100 Hz = standard. Non-standard rates (22050, 8000) indicate stripped-down VM audio environments common in bot infrastructure", code: "ctx.sampleRate" },
      { name: "audioWorkletSupported", type: "bool", risk: "low", desc: "Missing in older headless Chrome versions — adds one more bit to bot detection composite score", code: "!!ctx.audioWorklet" },
    ]
  },
  {
    id: "network",
    icon: "⬢",
    label: "Network & IP Intelligence",
    color: "#22C55E",
    accent: "#052010",
    signals: [
      { name: "clientIP", type: "string", risk: "high", desc: "Primary fraud signal. One IP making 100 account registrations = automated attack. Rate limiting and velocity checks live here", code: "X-Forwarded-For / req.ip" },
      { name: "ipType", type: "string", risk: "high", desc: "Datacenter IP = almost certainly not a real user (bots, scrapers, fraud tools). Tor = anonymized. VPN = evasion attempt. Residential = harder to block, used in sophisticated fraud", code: "IP intelligence API" },
      { name: "asnNumber", type: "int", risk: "high", desc: "Entire ASNs can be high-risk (e.g. AS16276 OVH, AS14061 DigitalOcean). Block or challenge all traffic from hosting ASNs on registration flows", code: "IP lookup" },
      { name: "asnOrg", type: "string", risk: "high", desc: "Human-readable version of ASN. 'Amazon AWS', 'Hetzner', 'Alibaba Cloud' on a consumer checkout = red flag. Lets you write readable risk rules", code: "IP lookup" },
      { name: "connectionType", type: "string", risk: "medium", desc: "Mobile users on 'wifi' claiming to be in a datacenter IP = contradiction. Ethernet on a 'mobile' UA = desktop bot spoofing mobile", code: "navigator.connection.type" },
      { name: "effectiveType", type: "string", risk: "low", desc: "Bots run on fast server connections — 'slow-2g' on a datacenter IP is impossible, exposing spoofed connection type", code: "navigator.connection.effectiveType" },
      { name: "downlink", type: "float", risk: "low", desc: "Extremely high bandwidth (1000 Mbps) on a 'mobile' device = server, not a phone. Combine with connectionType for consistency scoring", code: "navigator.connection.downlink" },
      { name: "rtt", type: "int", risk: "medium", desc: "Near-zero RTT = localhost or same-datacenter connection. Real users have RTT > 20ms. 0–5ms = strong bot signal", code: "navigator.connection.rtt" },
      { name: "saveData", type: "bool", risk: "low", desc: "Data saver users are real people on limited data plans. Bots never enable this — true value slightly reduces fraud probability", code: "navigator.connection.saveData" },
      { name: "webRTCLeakedIPs", type: "array", risk: "high", desc: "Bypasses VPN to reveal the real local/public IP via WebRTC ICE candidates. A user claiming US IP but leaking a Chinese local IP = VPN fraud attempt", code: "RTCPeerConnection ICE candidates" },
      { name: "dnsLeakTest", type: "array", risk: "high", desc: "DNS resolver location often differs from VPN exit IP — reveals true geographic origin even when IP is masked", code: "Server-side DNS probe" },
      { name: "tlsFingerprint", type: "string", risk: "high", desc: "Each TLS client (real Chrome, Python requests, curl, Selenium) has a unique JA3/JA4 hash. Python bot using Chrome UA has Python TLS fingerprint — unmasks the lie at the transport layer", code: "Server-side TLS inspection" },
    ]
  },
  {
    id: "behavior",
    icon: "◉",
    label: "Behavioral Biometrics",
    color: "#F59E0B",
    accent: "#2D1A00",
    signals: [
      { name: "mousePath", type: "array<point>", risk: "high", desc: "Bots move in straight lines or perfect curves — humans have micro-tremors and irregular paths. ML classifier on path shape alone achieves >95% bot detection accuracy", code: "mousemove event stream" },
      { name: "mouseVelocity", type: "float[]", risk: "high", desc: "Bots move at constant speed. Humans accelerate/decelerate. Flat velocity profile = automation. Use standard deviation of velocity as a feature", code: "Δdistance / Δtime" },
      { name: "mouseAcceleration", type: "float[]", risk: "high", desc: "Human acceleration follows Fitts's Law — increases toward targets, decreases on approach. Zero or uniform acceleration = scripted movement", code: "Δvelocity / Δtime" },
      { name: "clickCoordinates", type: "array<point>", risk: "medium", desc: "Bots click exact element centers. Humans click slightly off-center. Perfect center clicks on every button = bot. Use offset from center as feature", code: "click event x/y" },
      { name: "clickPressure", type: "float", risk: "medium", desc: "Mobile bots simulate clicks with pressure=0 or pressure=1 exactly. Real fingers apply variable pressure (0.3–0.8). Uniform pressure = automation", code: "pointerdown.pressure" },
      { name: "scrollDepth", type: "float", risk: "medium", desc: "Bots go straight to the form — 0% scroll depth on a checkout page. Real users scroll to review items. Low depth + fast submit = bot or fraud script", code: "scrollY / docHeight" },
      { name: "scrollVelocity", type: "float[]", risk: "medium", desc: "Bots scroll in one programmatic jump. Humans scroll in bursts with pauses. Instantaneous scroll to bottom (single event) = scripted page access", code: "scroll event delta / Δtime" },
      { name: "keydownTimings", type: "float[]", risk: "high", desc: "Typing rhythm is a biometric — each person has a unique dwell (key held) and flight (between keys) pattern. Also: <10ms between all keystrokes = automated input, not a human typist", code: "keydown/keyup timing" },
      { name: "pasteDetected", type: "bool", risk: "high", desc: "Card testers paste stolen card numbers directly. Pasting into CVV or card number fields on first session visit = very high fraud probability. Combine with new device fingerprint", code: "paste event listener" },
      { name: "autofillDetected", type: "bool", risk: "medium", desc: "Autofill = returning user with saved credentials — reduces fraud probability. No autofill on a 'returning' account = suspicious, may be credential stuffing", code: "input:-webkit-autofill" },
      { name: "formFillDuration", type: "int", risk: "high", desc: "Under 3 seconds for a full checkout = impossible for a human — bot. Over 30 minutes = account takeover attacker carefully researching. Both extremes are red flags", code: "focus + submit timestamps" },
      { name: "fieldFocusOrder", type: "array<string>", risk: "medium", desc: "Humans fill forms top-to-bottom with occasional backtracking. Bots fill in programmatic order (often alphabetical by field name) or jump directly to target fields", code: "focus event on inputs" },
      { name: "copyDetected", type: "bool", risk: "medium", desc: "Copying account numbers or promo codes may indicate scraping or data theft. Flag copy events on sensitive fields during session review", code: "copy event" },
      { name: "rightClickCount", type: "int", risk: "medium", desc: "Zero right-clicks across entire session = possible bot (bots don't need context menus). Many right-clicks early = user inspecting page structure, possible scraper reconnaissance", code: "contextmenu event" },
      { name: "tabSwitchCount", type: "int", risk: "medium", desc: "High tab switching during card entry = card testing (switching between tabs to try different card numbers). Zero switches ever = possible headless environment with no other tabs", code: "visibilitychange event" },
      { name: "idleTime", type: "int", risk: "medium", desc: "Bots have near-zero idle time — they execute scripts without pausing. Humans pause to read, think, get up. Zero idle across a 10-minute session = automation", code: "mousemove / keydown gaps" },
      { name: "touchGestures", type: "array", risk: "high", desc: "Real mobile users produce varied swipe speeds and multi-touch events. Mobile bots simulate single-touch taps with identical pressure and duration every time", code: "touchstart/touchend" },
      { name: "gyroscope", type: "object", risk: "medium", desc: "Real phones held by humans tilt continuously with micro-movements. Perfectly static gyroscope readings on 'mobile' UA = emulated device or desktop bot pretending to be mobile", code: "DeviceMotionEvent" },
    ]
  },
  {
    id: "session",
    icon: "◇",
    label: "Session & Timing",
    color: "#EC4899",
    accent: "#2D0A1A",
    signals: [
      { name: "sessionId", type: "uuid", risk: "high", desc: "Ties all events in a session together. Multiple session IDs from same fingerprint in one hour = session replay attack or account takeover tooling", code: "crypto.randomUUID()" },
      { name: "visitorId", type: "uuid", risk: "high", desc: "Persists across sessions — links a device to historical behavior. Same visitorId appearing on 20 different accounts = device is shared by fraud ring", code: "localStorage / cookie" },
      { name: "pageLoadTime", type: "int", risk: "medium", desc: "Bots in headless VMs load pages much faster than real users (no rendering, no images). Sub-50ms load + instant form submission = automated pipeline, not a human", code: "performance.timing" },
      { name: "timeOnPage", type: "int", risk: "medium", desc: "Under 2 seconds on a checkout page = bot or script. Over 2 hours = ATO attacker enumerating account details. Both extremes warrant review", code: "Date.now() delta" },
      { name: "sessionDuration", type: "int", risk: "medium", desc: "Fraud scripts complete registration+checkout in under 30 seconds. Real users take 3–15 minutes. Very short sessions on high-value actions = automation", code: "sessionStorage timestamps" },
      { name: "pageViewCount", type: "int", risk: "medium", desc: "Bots go directly to /checkout or /register with 1 page view. Real users browse 3–8 pages. Single-page sessions on conversion flows = bot or scripted attack", code: "sessionStorage counter" },
      { name: "referrer", type: "string", risk: "high", desc: "No referrer + direct URL to checkout = bot or scripted POST. Referrer from phishing domain = ATO attempt redirecting victim. Empty referrer on first visit to deep URL is suspicious", code: "document.referrer" },
      { name: "utmParams", type: "object", risk: "medium", desc: "Fraudsters reuse stolen UTM links from leaked affiliate codes. Identical UTM combinations across many fraud attempts reveals the attack campaign's traffic source", code: "URLSearchParams" },
      { name: "entryPage", type: "string", risk: "medium", desc: "Bots enter directly at /payment or /api/checkout — skipping product pages entirely. Real users start at homepage or product pages. Deep entry = automated flow", code: "sessionStorage" },
      { name: "timezone", type: "string", risk: "high", desc: "Mismatch with IP geolocation = VPN. 'America/New_York' timezone but IP in Ukraine = evasion. Use timezone + IP consistency as a feature in geo-fraud detection", code: "Intl.DateTimeFormat().resolvedOptions()" },
      { name: "timezoneOffset", type: "int", risk: "high", desc: "Raw UTC offset — harder to spoof than timezone name. -480 (UTC+8) with US IP = likely China-based fraud using US proxy. Combine with IP geo for mismatch scoring", code: "new Date().getTimezoneOffset()" },
      { name: "localTime", type: "datetime", risk: "medium", desc: "3 AM transactions in the user's local timezone are statistically higher fraud risk. Combine with account age and transaction value for time-of-day risk scoring", code: "new Date().toISOString()" },
      { name: "performanceEntries", type: "array", risk: "medium", desc: "Resource timing shows which assets loaded — bots in headless mode often skip CSS/images. Missing resource loads for a 'normal Chrome' UA reveals headless environment", code: "performance.getEntries()" },
    ]
  },
  {
    id: "environment",
    icon: "⬡",
    label: "Environment & Bot Detection",
    color: "#06B6D4",
    accent: "#021A20",
    signals: [
      { name: "webdriverPresent", type: "bool", risk: "high", desc: "True = browser is being controlled by Selenium, Playwright, or Puppeteer. Most bots forget to patch this flag. Instant bot identification — block or challenge immediately", code: "navigator.webdriver" },
      { name: "headlessBrowser", type: "bool", risk: "high", desc: "Headless Chrome leaks several tells: missing Chrome plugins, Notification API behaves differently, permissions API returns unexpected values. Detect via multiple checks combined", code: "User-Agent + permissions check" },
      { name: "phantomJS", type: "bool", risk: "high", desc: "window._phantom or window.callPhantom present = PhantomJS automation framework. Legacy but still used in older fraud toolkits — trivial to detect", code: "window._phantom" },
      { name: "nightmareJS", type: "bool", risk: "high", desc: "window.__nightmare present = NightmareJS browser automation. Simple flag check that catches entire category of fraud tools", code: "window.__nightmare" },
      { name: "notificationPermission", type: "string", risk: "medium", desc: "'denied' without ever being asked = privacy browser or hardened bot setup. 'granted' on first visit = pre-configured browser profile, possibly part of fraud tool with saved permissions", code: "Notification.permission" },
      { name: "permissionsAPI", type: "object", risk: "medium", desc: "Headless browsers throw errors or return unexpected states on permissions queries. Inconsistent permission states across camera/mic/geo = automation environment, not a real browser", code: "navigator.permissions.query()" },
      { name: "pluginCount", type: "int", risk: "medium", desc: "Headless Chrome has 0 plugins. Real Chrome has 5 (PDF viewer, etc). Zero plugins on a Chrome UA = headless. Also: identical plugin fingerprint across many accounts = same browser profile", code: "navigator.plugins.length" },
      { name: "mimeTypeCount", type: "int", risk: "medium", desc: "Same as plugins — 0 in headless environments. Use combined with pluginCount: both zero on a 'full Chrome' UA is near-certain automation", code: "navigator.mimeTypes.length" },
      { name: "fontsDetected", type: "array", risk: "high", desc: "Minimal font set (only system fonts, no Office/Adobe fonts) = fresh VM or Docker container. Identical font set across 100 accounts = same VM image used in fraud farm", code: "document.fonts / canvas probing" },
      { name: "storageQuota", type: "int", risk: "medium", desc: "Very small quota = sandboxed environment or private browsing. Used in combination with other signals to detect ephemeral bot sessions that can't be tracked long-term", code: "navigator.storage.estimate()" },
      { name: "indexedDBSupported", type: "bool", risk: "low", desc: "False = restricted browser or private mode. Bots that disable storage to avoid tracking inadvertently signal their automation by breaking standard browser capabilities", code: "!!window.indexedDB" },
      { name: "serviceWorkerSupported", type: "bool", risk: "low", desc: "Missing in some headless/restricted environments. Adds a bit to bot detection composite — real modern browsers always support SW", code: "!!navigator.serviceWorker" },
      { name: "cssMediaFeatures", type: "object", risk: "medium", desc: "Bots never prefer dark mode, never request reduced motion — all defaults. Identical media preferences across thousands of sessions = bot farm with no customization", code: "window.matchMedia(...)" },
      { name: "speechSynthesisVoices", type: "int", risk: "medium", desc: "VMs and Docker containers have 0 voices. Real systems have 10–50+ depending on OS. Zero voices on a desktop UA = headless or containerized environment", code: "speechSynthesis.getVoices().length" },
      { name: "batteryLevel", type: "float", risk: "low", desc: "Desktops/VMs return null (no battery). Mobile bots claiming to be phones should have battery data — missing battery API on 'mobile' UA is a contradiction", code: "navigator.getBattery()" },
      { name: "onlineStatus", type: "bool", risk: "low", desc: "Always true for bots (server connection). Some detection environments set this to false — mismatch with active network requests reveals tampered environment", code: "navigator.onLine" },
    ]
  },
  {
    id: "crypto",
    icon: "◈",
    label: "Crypto & Storage Tokens",
    color: "#84CC16",
    accent: "#0F1A02",
    signals: [
      { name: "fingerprintHash", type: "hash", risk: "high", desc: "Single stable ID combining all device signals — survives cookie clears, VPN changes, incognito. Same hash on 30 accounts = same physical device. Core identity signal for linking fraud accounts", code: "SHA-256 of concatenated signals" },
      { name: "localStorageToken", type: "uuid", risk: "high", desc: "Persists until user manually clears storage. Links visits across sessions. Fraudsters who clear cookies are still tracked here — most don't know to clear localStorage", code: "localStorage.getItem('vid')" },
      { name: "sessionStorageToken", type: "uuid", risk: "medium", desc: "Session-scoped — ties all page events within one tab to a single session. Enables replay analysis: reconstruct the exact sequence of actions taken in a fraud attempt", code: "sessionStorage.getItem('sid')" },
      { name: "cookieToken", type: "uuid", risk: "high", desc: "Server-set HttpOnly cookie — not accessible to JS injection. Most durable tracking mechanism. Fraudsters often clear cookies but miss the HttpOnly ones", code: "document.cookie (partial)" },
      { name: "indexedDBRecord", type: "object", risk: "high", desc: "Survives cookie clears and incognito in some browsers. Store structured visitor data here — harder to clear than cookies, most fraudsters don't know about it", code: "IDBOpenDBRequest" },
      { name: "cacheBustHash", type: "hash", risk: "medium", desc: "Service Worker cache can store tokens that survive all other clearing mechanisms. Last-resort persistent identifier — extremely hard to clear without expert knowledge", code: "Cache API" },
      { name: "cryptoKeyId", type: "string", risk: "high", desc: "WebCrypto key stored in IndexedDB — cryptographically bound to the device. Attempting to use the key from a different device fails. Strongest available client-side device binding", code: "crypto.subtle.generateKey(...)" },
    ]
  }
];

const riskColors = {
  high: { bg: "#FF000022", border: "#FF4444", text: "#FF6666", label: "HIGH" },
  medium: { bg: "#FFA50015", border: "#FFA500", text: "#FFC040", label: "MED" },
  low: { bg: "#00FF0010", border: "#22C55E", text: "#4ADE80", label: "LOW" },
};

const riskColorsLight = {
  high: { bg: "#FF000012", border: "#CC2222", text: "#CC2222", label: "HIGH" },
  medium: { bg: "#FF8C0018", border: "#B86000", text: "#B86000", label: "MED" },
  low: { bg: "#00800018", border: "#1A7A3A", text: "#1A7A3A", label: "LOW" },
};

const typeColors = {
  string: "#60A5FA",
  int: "#A78BFA",
  float: "#F472B6",
  bool: "#34D399",
  hash: "#FB923C",
  array: "#FBBF24",
  "array<point>": "#FBBF24",
  "float[]": "#F472B6",
  "array<string>": "#FBBF24",
  object: "#818CF8",
  uuid: "#2DD4BF",
  datetime: "#E879F9",
};

const typeColorsLight = {
  string: "#1D4ED8",
  int: "#6D28D9",
  float: "#BE185D",
  bool: "#065F46",
  hash: "#C2410C",
  array: "#92400E",
  "array<point>": "#92400E",
  "float[]": "#BE185D",
  "array<string>": "#92400E",
  object: "#3730A3",
  uuid: "#0E7490",
  datetime: "#7E22CE",
};

const darkTheme = {
  bg: "#080B10",
  bgHeader: "linear-gradient(180deg, #0D1520 0%, #080B10 100%)",
  bgSidebar: "#060910",
  bgCard: "#090D14",
  bgCardHover: "#0D1824",
  bgInput: "#0D1520",
  bgPipeline: "#0D1520",
  bgCode: "#060910",
  bgNote: "#0A1018",
  bgWarning: "#090D14",
  border: "#1E2A3A",
  borderCard: "#1A2332",
  borderCode: "#111A24",
  borderNote: "#1A2A3A",
  text: "#E2E8F0",
  textTitle: "#F1F5F9",
  textMuted: "#4A6080",
  textSub: "#64748B",
  textDim: "#2A3A50",
  textCode: "#3A5070",
  pipelineArrow: "#2A3A50",
  pipelineText: "#64748B",
  sidebarDivider: "#1A2332",
};

const lightTheme = {
  bg: "#F8FAFC",
  bgHeader: "linear-gradient(180deg, #FFFFFF 0%, #F8FAFC 100%)",
  bgSidebar: "#F1F5F9",
  bgCard: "#FFFFFF",
  bgCardHover: "#F0F7FF",
  bgInput: "#FFFFFF",
  bgPipeline: "#FFFFFF",
  bgCode: "#F1F5F9",
  bgNote: "#F8FAFC",
  bgWarning: "#FFFFFF",
  border: "#CBD5E1",
  borderCard: "#E2E8F0",
  borderCode: "#E2E8F0",
  borderNote: "#CBD5E1",
  text: "#1E293B",
  textTitle: "#0F172A",
  textMuted: "#64748B",
  textSub: "#475569",
  textDim: "#94A3B8",
  textCode: "#64748B",
  pipelineArrow: "#94A3B8",
  pipelineText: "#475569",
  sidebarDivider: "#E2E8F0",
};

export default function FraudSignals() {
  const [dark, setDark] = useState(true);
  const [active, setActive] = useState("device");
  const [browserTab, setBrowserTab] = useState(false);
  const [search, setSearch] = useState("");
  const [riskFilter, setRiskFilter] = useState("all");
  const [hoveredSignal, setHoveredSignal] = useState(null);
  const [liveValues, setLiveValues] = useState({});

  const t = dark ? darkTheme : lightTheme;
  const rc = dark ? riskColors : riskColorsLight;
  const tc = dark ? typeColors : typeColorsLight;

  const resolveValue = async (signal) => {
    try {
      switch (signal.name) {
        case "userAgent": return navigator.userAgent;
        case "platform": return navigator.platform;
        case "hardwareConcurrency": return navigator.hardwareConcurrency;
        case "deviceMemory": return navigator.deviceMemory ?? "not supported";
        case "maxTouchPoints": return navigator.maxTouchPoints;
        case "screenWidth / screenHeight": return `${screen.width} x ${screen.height}`;
        case "windowWidth / windowHeight": return `${window.innerWidth} x ${window.innerHeight}`;
        case "devicePixelRatio": return window.devicePixelRatio;
        case "colorDepth": return screen.colorDepth;
        case "screenOrientation": return screen.orientation?.type ?? "not supported";
        case "cookiesEnabled": return navigator.cookieEnabled;
        case "doNotTrack": return navigator.doNotTrack ?? "not set";
        case "javaEnabled": return typeof navigator.javaEnabled === "function" ? navigator.javaEnabled() : "not supported";
        case "pdfViewerEnabled": return navigator.pdfViewerEnabled ?? "not supported";
        case "languages": return navigator.languages.join(", ");
        case "vendor": return navigator.vendor || "(empty)";
        case "product": return navigator.product;
        case "oscpu": return navigator.oscpu ?? "not supported (non-Firefox)";
        case "canvas2dHash": {
          const c = document.createElement("canvas");
          const ctx = c.getContext("2d");
          ctx.textBaseline = "top"; ctx.font = "14px Arial";
          ctx.fillStyle = "#f60"; ctx.fillRect(125, 1, 62, 20);
          ctx.fillStyle = "#069"; ctx.fillText("FraudDetect 🔍", 2, 15);
          return c.toDataURL().slice(0, 60) + "…";
        }
        case "webglVendor": {
          const gl = document.createElement("canvas").getContext("webgl");
          const ext = gl?.getExtension("WEBGL_debug_renderer_info");
          return ext ? gl.getParameter(ext.UNMASKED_VENDOR_WEBGL) : "extension blocked";
        }
        case "webglRenderer": {
          const gl = document.createElement("canvas").getContext("webgl");
          const ext = gl?.getExtension("WEBGL_debug_renderer_info");
          return ext ? gl.getParameter(ext.UNMASKED_RENDERER_WEBGL) : "extension blocked";
        }
        case "webgl2Supported": return !!document.createElement("canvas").getContext("webgl2");
        case "audioContextState": { const ctx = new (window.AudioContext || window.webkitAudioContext)(); const s = ctx.state; ctx.close(); return s; }
        case "sampleRate": { const ctx = new (window.AudioContext || window.webkitAudioContext)(); const r = ctx.sampleRate + " Hz"; ctx.close(); return r; }
        case "audioWorkletSupported": { const ctx = new (window.AudioContext || window.webkitAudioContext)(); const s = !!ctx.audioWorklet; ctx.close(); return s; }
        case "connectionType": return navigator.connection?.type ?? "not supported";
        case "effectiveType": return navigator.connection?.effectiveType ?? "not supported";
        case "downlink": return navigator.connection?.downlink != null ? navigator.connection.downlink + " Mbps" : "not supported";
        case "rtt": return navigator.connection?.rtt != null ? navigator.connection.rtt + " ms" : "not supported";
        case "saveData": return navigator.connection?.saveData ?? "not supported";
        case "timezone": return Intl.DateTimeFormat().resolvedOptions().timeZone;
        case "timezoneOffset": return new Date().getTimezoneOffset() + " min (UTC offset)";
        case "localTime": return new Date().toISOString();
        case "referrer": return document.referrer || "(direct — no referrer)";
        case "utmParams": { const p = Object.fromEntries(new URLSearchParams(window.location.search)); return Object.keys(p).length ? JSON.stringify(p) : "(none)"; }
        case "pageLoadTime": return Math.round(performance.timing?.domInteractive - performance.timing?.navigationStart) + " ms";
        case "notificationPermission": return Notification.permission;
        case "webdriverPresent": return navigator.webdriver ?? false;
        case "pluginCount": return navigator.plugins.length + " plugins";
        case "mimeTypeCount": return navigator.mimeTypes.length + " MIME types";
        case "onlineStatus": return navigator.onLine;
        case "storageQuota": {
          if (navigator.storage?.estimate) {
            const est = await navigator.storage.estimate();
            return `${Math.round(est.usage / 1024)} KB used / ${Math.round(est.quota / 1024 / 1024)} MB quota`;
          }
          return "not supported";
        }
        case "indexedDBSupported": return !!window.indexedDB;
        case "serviceWorkerSupported": return !!navigator.serviceWorker;
        case "speechSynthesisVoices": return window.speechSynthesis ? window.speechSynthesis.getVoices().length + " voices" : "not supported";
        case "localStorageToken": {
          let vid = localStorage.getItem("fraud_vid");
          if (!vid) { vid = crypto.randomUUID(); localStorage.setItem("fraud_vid", vid); }
          return vid;
        }
        case "sessionStorageToken": {
          let sid = sessionStorage.getItem("fraud_sid");
          if (!sid) { sid = crypto.randomUUID(); sessionStorage.setItem("fraud_sid", sid); }
          return sid;
        }
        case "fingerprintHash": {
          const raw = [navigator.userAgent, navigator.language, screen.width, screen.height, navigator.hardwareConcurrency, new Date().getTimezoneOffset()].join("|");
          const buf = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(raw));
          return Array.from(new Uint8Array(buf)).map(b => b.toString(16).padStart(2, "0")).join("").slice(0, 32) + "…";
        }
        case "cssMediaFeatures": return `dark:${window.matchMedia("(prefers-color-scheme: dark)").matches} reducedMotion:${window.matchMedia("(prefers-reduced-motion: reduce)").matches}`;
        case "fontsDetected": {
          const testFonts = ["Arial", "Helvetica", "Times New Roman", "Courier New", "Georgia", "Verdana", "Comic Sans MS", "Impact", "Tahoma", "Trebuchet MS"];
          const canvas = document.createElement("canvas");
          const ctx = canvas.getContext("2d");
          const ref = (() => { ctx.font = `12px monospace`; return ctx.measureText("mmmmmmmmlli").width; })();
          const found = testFonts.filter(f => { ctx.font = `12px ${f}, monospace`; return ctx.measureText("mmmmmmmmlli").width !== ref; });
          return found.length ? found.join(", ") : "none detected";
        }
        default: return `→ ${signal.code}`;
      }
    } catch (e) {
      return `error: ${e.message}`;
    }
  };

  // Collect all live values on mount
  useEffect(() => {
    const collect = async () => {
      const allSigs = categories.flatMap(c => c.signals);
      const results = {};
      for (const sig of allSigs) {
        results[sig.name] = await resolveValue(sig);
      }
      setLiveValues(results);
    };
    collect();
  }, []);

  const collectSignal = async (signal) => {
    const value = await resolveValue(signal);
    setLiveValues(prev => ({ ...prev, [signal.name]: value }));
    console.group(`🔍 [FraudSignal] ${signal.name}`);
    console.log("Value:", value);
    console.log("Risk:", signal.risk.toUpperCase());
    console.log("Type:", signal.type);
    console.log("Desc:", signal.desc);
    console.log("Code:", signal.code);
    console.groupEnd();
  };

  const cat = categories.find(c => c.id === active);
  const allSignals = cat.signals.filter(s => {
    const q = search.toLowerCase();
    const matchSearch = !q || s.name.toLowerCase().includes(q) || s.desc.toLowerCase().includes(q);
    const matchRisk = riskFilter === "all" || s.risk === riskFilter;
    return matchSearch && matchRisk;
  });

  const exportMd = () => {
    const viewTitle = browserTab ? "Browser Compatibility Matrix" : cat.label;
    const timestamp = new Date().toISOString().slice(0, 19).replace("T", " ");
    const filterLabel = browserTab ? "all" : riskFilter;

    let md = `# Fraud Detection — ${viewTitle}\n`;
    md += `> Exported: ${timestamp} | Filter: ${filterLabel}\n\n`;

    if (browserTab) {
      md += `| Signal | Chrome | Firefox | Safari | Edge | Brave | Samsung | Notes |\n`;
      md += `|--------|--------|---------|--------|------|-------|---------|-------|\n`;
      browserSupport.forEach(row => {
        md += `| ${row.name} | ${row.chrome} | ${row.firefox} | ${row.safari} | ${row.edge} | ${row.brave} | ${row.samsung} | ${row.note} |\n`;
      });
    } else {
      md += `| Signal | Risk | Type | Code | Live Value | Description |\n`;
      md += `|--------|------|------|------|------------|-------------|\n`;
      allSignals.forEach(s => {
        const val = liveValues[s.name] !== undefined ? String(liveValues[s.name]).replace(/\|/g, "\\|") : "—";
        const desc = s.desc.replace(/\|/g, "\\|");
        md += `| \`${s.name}\` | ${s.risk.toUpperCase()} | ${s.type} | \`${s.code}\` | ${val} | ${desc} |\n`;
      });
    }

    const blob = new Blob([md], { type: "text/markdown" });
    const a = document.createElement("a");
    a.href = URL.createObjectURL(blob);
    a.download = `fraud-signals-${viewTitle.toLowerCase().replace(/\s+/g, "-")}.md`;
    a.click();
  };

  const exportPdf = () => {
    const viewTitle = browserTab ? "Browser Compatibility Matrix" : cat.label;
    const timestamp = new Date().toISOString().slice(0, 19).replace("T", " ");
    const filterLabel = browserTab ? "all" : riskFilter;

    const riskColor = { high: "#FF4444", medium: "#F59E0B", low: "#22C55E" };

    let rows = "";
    if (browserTab) {
      const cellC = (v) => v === "✓" ? "#22C55E" : v === "~" ? "#F59E0B" : "#FF4444";
      rows = browserSupport.map(row => {
        const cells = [row.chrome, row.firefox, row.safari, row.edge, row.brave, row.samsung]
          .map(v => `<td style="text-align:center;color:${cellC(v)};font-weight:700">${v}</td>`).join("");
        return `<tr><td><strong>${row.name}</strong></td>${cells}<td style="color:#555;font-size:11px">${row.note}</td></tr>`;
      }).join("");
    } else {
      rows = allSignals.map(s => {
        const val = liveValues[s.name] !== undefined ? String(liveValues[s.name]) : "—";
        return `<tr>
          <td><code style="color:#0284C7">${s.name}</code></td>
          <td><span style="color:${riskColor[s.risk]};font-weight:700">${s.risk.toUpperCase()}</span></td>
          <td><code>${s.type}</code></td>
          <td><code style="color:#555">${s.code}</code></td>
          <td><code style="color:#166534">${val}</code></td>
          <td style="font-size:11px;color:#444">${s.desc}</td>
        </tr>`;
      }).join("");
    }

    const headers = browserTab
      ? `<th>Signal</th><th>Chrome</th><th>Firefox</th><th>Safari</th><th>Edge</th><th>Brave</th><th>Samsung</th><th>Notes</th>`
      : `<th>Signal</th><th>Risk</th><th>Type</th><th>Code</th><th>Live Value</th><th>Description</th>`;

    const html = `<!DOCTYPE html><html><head><meta charset="utf-8">
    <title>Fraud Signals — ${viewTitle}</title>
    <style>
      body { font-family: 'Courier New', monospace; font-size: 12px; color: #111; padding: 24px; }
      h1 { font-size: 18px; margin-bottom: 4px; }
      .meta { color: #777; font-size: 11px; margin-bottom: 16px; }
      table { width: 100%; border-collapse: collapse; }
      th { background: #1E293B; color: #fff; padding: 7px 10px; text-align: left; font-size: 11px; }
      td { padding: 6px 10px; border-bottom: 1px solid #E2E8F0; vertical-align: top; }
      tr:nth-child(even) td { background: #F8FAFC; }
      code { background: #F1F5F9; padding: 1px 4px; border-radius: 3px; }
      @media print { body { padding: 0; } }
    </style></head><body>
    <h1>Fraud Detection — ${viewTitle}</h1>
    <div class="meta">Exported: ${timestamp} &nbsp;|&nbsp; Filter: ${filterLabel} &nbsp;|&nbsp; ${allSignals.length} signals</div>
    <table><thead><tr>${headers}</tr></thead><tbody>${rows}</tbody></table>
    </body></html>`;

    const win = window.open("", "_blank");
    win.document.write(html);
    win.document.close();
    win.onload = () => win.print();
  };

  const totalSignals = categories.reduce((a, c) => a + c.signals.length, 0);
  const highRiskCount = categories.reduce((a, c) => a + c.signals.filter(s => s.risk === "high").length, 0);

  return (
    <div style={{
      height: "100vh",
      background: t.bg,
      fontFamily: "'DM Mono', 'Fira Code', monospace",
      color: t.text,
      transition: "background 0.2s, color 0.2s",
      overflow: "hidden",
    }}>
    <div style={{ width: "100%", maxWidth: 1200, margin: "0 auto", height: "100%", display: "flex", flexDirection: "column" }}>
      {/* Header */}
      <div style={{
        borderBottom: `1px solid ${t.border}`,
        padding: "24px 32px 20px",
        background: t.bgHeader,
        position: "sticky",
        top: 0,
        zIndex: 50,
      }}>
        <div style={{ display: "flex", alignItems: "flex-start", justifyContent: "space-between", flexWrap: "wrap", gap: 16 }}>
          <div>
            <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 4 }}>
              <span style={{ fontSize: 9, letterSpacing: "0.25em", color: t.textMuted, textTransform: "uppercase" }}>
                FRAUD DETECTION ENGINEERING
              </span>
            </div>
            <h1 style={{ fontSize: 22, fontWeight: 700, margin: 0, letterSpacing: "-0.02em", color: t.textTitle }}>
              Frontend Signal Catalog
            </h1>
            <p style={{ margin: "4px 0 0", fontSize: 12, color: t.textMuted }}>
              Kõik atribuudid ML mudeli ehitamiseks & feature engineering tiimile
            </p>
          </div>
          <div style={{ display: "flex", alignItems: "center", gap: 24 }}>
            {[
              { label: "Total Signals", value: totalSignals, color: dark ? "#00E5FF" : "#0284C7" },
              { label: "HIGH Risk", value: highRiskCount, color: "#FF4444" },
              { label: "Categories", value: categories.length, color: dark ? "#A855F7" : "#7C3AED" },
            ].map(stat => (
              <div key={stat.label} style={{ textAlign: "right" }}>
                <div style={{ fontSize: 24, fontWeight: 700, color: stat.color, lineHeight: 1 }}>{stat.value}</div>
                <div style={{ fontSize: 10, color: t.textMuted, marginTop: 2, letterSpacing: "0.1em" }}>{stat.label}</div>
              </div>
            ))}
            {/* Dark/Light toggle */}
            <button
              onClick={() => setDark(d => !d)}
              title={dark ? "Switch to light mode" : "Switch to dark mode"}
              style={{
                marginLeft: 8,
                width: 40,
                height: 22,
                borderRadius: 11,
                border: `1px solid ${t.border}`,
                background: dark ? "#1E2A3A" : "#CBD5E1",
                cursor: "pointer",
                position: "relative",
                transition: "background 0.2s",
                flexShrink: 0,
              }}
            >
              <div style={{
                position: "absolute",
                top: 2,
                left: dark ? 20 : 2,
                width: 16,
                height: 16,
                borderRadius: "50%",
                background: dark ? "#00E5FF" : "#F59E0B",
                transition: "left 0.2s, background 0.2s",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                fontSize: 9,
              }}>
                {dark ? "🌙" : "☀"}
              </div>
            </button>
          </div>
        </div>

        {/* Risk pipeline viz */}
        <div style={{ marginTop: 16, display: "flex", alignItems: "center", gap: 6, overflowX: "auto" }}>
          {["Raw Browser APIs", "→", "Signal Collector", "→", "Fingerprint Hash", "→", "Feature Store", "→", "ML Model", "→", "Risk Score"].map((step, i) => (
            <div key={i} style={{
              padding: step === "→" ? "0 2px" : "4px 10px",
              background: step === "→" ? "transparent" : t.bgPipeline,
              border: step === "→" ? "none" : `1px solid ${t.border}`,
              borderRadius: 4,
              fontSize: 10,
              color: step === "→" ? t.pipelineArrow : t.pipelineText,
              whiteSpace: "nowrap",
              flexShrink: 0,
            }}>{step}</div>
          ))}
        </div>
      </div>

      <div style={{ display: "flex", flex: 1, overflow: "hidden" }}>
        {/* Sidebar */}
        <div style={{
          width: 220,
          minWidth: 220,
          maxWidth: 220,
          flexShrink: 0,
          borderRight: `1px solid ${t.border}`,
          overflowY: "auto",
          overflowX: "hidden",
          padding: "12px 0",
          background: t.bgSidebar,
        }}>
          {categories.map(c => (
            <button
              key={c.id}
              onClick={() => { setActive(c.id); setBrowserTab(false); }}
              style={{
                width: "100%",
                padding: "10px 16px",
                background: active === c.id && !browserTab ? (dark ? `${c.accent}99` : `${c.color}18`) : "transparent",
                border: "none",
                borderLeft: active === c.id && !browserTab ? `3px solid ${c.color}` : "3px solid transparent",
                cursor: "pointer",
                textAlign: "left",
                display: "flex",
                alignItems: "center",
                gap: 8,
                transition: "all 0.15s",
              }}
            >
              <span style={{ fontSize: 14, color: c.color }}>{c.icon}</span>
              <div>
                <div style={{ fontSize: 11, color: active === c.id && !browserTab ? t.textTitle : t.textSub, fontWeight: active === c.id && !browserTab ? 600 : 400, lineHeight: 1.3 }}>
                  {c.label}
                </div>
                <div style={{ fontSize: 10, color: active === c.id && !browserTab ? c.color : t.textDim, marginTop: 1 }}>
                  {c.signals.length} signals · {c.signals.filter(s => s.risk === "high").length} high
                </div>
              </div>
            </button>
          ))}
          <div style={{ borderTop: `1px solid ${t.sidebarDivider}`, margin: "8px 0" }} />
          <button
            onClick={() => setBrowserTab(true)}
            style={{
              width: "100%",
              padding: "10px 16px",
              background: browserTab ? (dark ? "#1A0D2E99" : "#EDE9FE") : "transparent",
              border: "none",
              borderLeft: browserTab ? "3px solid #A855F7" : "3px solid transparent",
              cursor: "pointer",
              textAlign: "left",
              display: "flex",
              alignItems: "center",
              gap: 8,
              transition: "all 0.15s",
            }}
          >
            <span style={{ fontSize: 14, color: "#A855F7" }}>⬡</span>
            <div>
              <div style={{ fontSize: 11, color: browserTab ? t.textTitle : t.textSub, fontWeight: browserTab ? 600 : 400, lineHeight: 1.3 }}>
                Browser Support
              </div>
              <div style={{ fontSize: 10, color: browserTab ? "#A855F7" : t.textDim, marginTop: 1 }}>
                {browserSupport.length} signals · compatibility
              </div>
            </div>
          </button>
        </div>

        {/* Main content */}
        <div style={{ flex: 1, overflowY: "auto", padding: "20px 24px", background: t.bg, minWidth: 0 }}>
          {browserTab ? (
            // ── Browser Support View ──────────────────────────────────────
            <div>
              <div style={{ display: "flex", alignItems: "center", gap: 12, marginBottom: 20, paddingBottom: 16, borderBottom: `1px solid ${t.border}` }}>
                <span style={{ fontSize: 28, color: "#A855F7" }}>⬡</span>
                <div>
                  <h2 style={{ margin: 0, fontSize: 18, fontWeight: 700, color: t.textTitle }}>Browser Compatibility Matrix</h2>
                  <p style={{ margin: "2px 0 0", fontSize: 11, color: t.textMuted }}>
                    Millised signaalid töötavad millistel brauseritel — kriitilised erandid toodud esile
                  </p>
                </div>
                <div style={{ marginLeft: "auto", display: "flex", gap: 16, fontSize: 11, alignItems: "center" }}>
                  {[["✓", "#22C55E", "Töötab"], ["~", "#F59E0B", "Osaliselt / piiratud"], ["✗", "#FF4444", "Ei tööta"]].map(([sym, col, lbl]) => (
                    <div key={sym} style={{ display: "flex", alignItems: "center", gap: 5 }}>
                      <span style={{ color: col, fontWeight: 700, fontSize: 14 }}>{sym}</span>
                      <span style={{ color: t.textMuted }}>{lbl}</span>
                    </div>
                  ))}
                  <div style={{ width: 1, height: 20, background: t.border, margin: "0 4px" }} />
                  {[
                    { label: "↓ .md", fn: exportMd },
                    { label: "⎙ .pdf", fn: exportPdf },
                  ].map(btn => (
                    <button key={btn.label} onClick={btn.fn} style={{ padding: "5px 11px", border: `1px solid ${t.border}`, borderRadius: 5, background: "transparent", color: t.textSub, fontSize: 10, cursor: "pointer", fontFamily: "inherit" }}
                      onMouseEnter={e => { e.currentTarget.style.background = dark ? "#1E2A3A" : "#E2E8F0"; }}
                      onMouseLeave={e => { e.currentTarget.style.background = "transparent"; }}>
                      {btn.label}
                    </button>
                  ))}
                </div>
              </div>

              {/* Browser header row */}
              <div style={{
                display: "grid",
                gridTemplateColumns: "220px 70px 70px 70px 70px 70px 70px 1fr",
                gap: 8,
                padding: "8px 14px",
                marginBottom: 6,
                fontSize: 10,
                color: t.textMuted,
                letterSpacing: "0.08em",
                textTransform: "uppercase",
                borderBottom: `1px solid ${t.borderCard}`,
              }}>
                <div>Signal</div>
                {["Chrome", "Firefox", "Safari", "Edge", "Brave", "Samsung"].map(b => (
                  <div key={b} style={{ textAlign: "center" }}>{b}</div>
                ))}
                <div>Märkused</div>
              </div>

              {browserSupport.map((row, i) => {
                const cells = [row.chrome, row.firefox, row.safari, row.edge, row.brave, row.samsung];
                const hasPartial = cells.includes("~");
                const hasBlocked = cells.includes("✗");
                const rowBg = hasBlocked
                  ? (dark ? "#1A040488" : "#FEE2E2")
                  : hasPartial
                  ? (dark ? "#1A100088" : "#FFFBEB")
                  : t.bgCard;
                const rowBorder = hasBlocked ? "#FF444433" : hasPartial ? "#F59E0B33" : t.borderCard;

                const cellColor = (v) => v === "✓" ? "#22C55E" : v === "~" ? "#F59E0B" : "#FF4444";

                return (
                  <div key={i} style={{
                    display: "grid",
                    gridTemplateColumns: "220px 70px 70px 70px 70px 70px 70px 1fr",
                    gap: 8,
                    padding: "10px 14px",
                    background: rowBg,
                    border: `1px solid ${rowBorder}`,
                    borderRadius: 7,
                    marginBottom: 4,
                    alignItems: "center",
                    transition: "all 0.1s",
                  }}>
                    <div style={{ fontSize: 11, fontWeight: 600, color: "#A855F7" }}>{row.name}</div>
                    {cells.map((v, ci) => (
                      <div key={ci} style={{ textAlign: "center", fontSize: 16, color: cellColor(v), fontWeight: 700 }}>{v}</div>
                    ))}
                    <div style={{ fontSize: 10, color: "#4A6080", lineHeight: 1.4 }}>{row.note}</div>
                  </div>
                );
              })}

              {/* Summary callout */}
              <div style={{ marginTop: 24, display: "grid", gridTemplateColumns: "1fr 1fr 1fr", gap: 12 }}>
                {[
                  { title: "🛡️ Brave — Privacy Browser", color: "#F59E0B", items: ["Canvas & audio fingerprinti randomiseerib", "WebRTC leak blokeeritud by default", "hardwareConcurrency võib olla fake", "Kasuta server-side TLS fingerprinti alternatiivina"] },
                  { title: "🍎 Safari & iOS — ITP piirangud", color: "#06B6D4", items: ["localStorage tühjendatakse 7 päeva pärast", "IndexedDB sama ITP reeglid", "deviceMemory pole toetatud", "NetworkInformation API puudub", "DeviceMotion vajab luba alates iOS 13"] },
                  { title: "🦊 Firefox — Kesk-tee", color: "#FF6B35", items: ["deviceMemory pole toetatud", "NetworkInformation API puudub", "Battery API eemaldatud privaatsuse tõttu", "Enhanced Tracking Protection võib blokeerida"] }
                ].map(card => (
                  <div key={card.title} style={{
                    background: t.bgCard,
                    border: `1px solid ${card.color}33`,
                    borderRadius: 8,
                    padding: "14px 16px",
                  }}>
                    <div style={{ fontSize: 12, fontWeight: 700, color: card.color, marginBottom: 10 }}>{card.title}</div>
                    {card.items.map((item, i) => (
                      <div key={i} style={{ fontSize: 10, color: t.textMuted, marginBottom: 5, display: "flex", gap: 6 }}>
                        <span style={{ color: card.color, flexShrink: 0 }}>→</span>
                        <span>{item}</span>
                      </div>
                    ))}
                  </div>
                ))}
              </div>
            </div>
          ) : (
            // ── Normal Signal View ────────────────────────────────────────
            <div>
          {/* Category header */}
          <div style={{
            display: "flex",
            alignItems: "center",
            gap: 12,
            marginBottom: 16,
            paddingBottom: 16,
            borderBottom: `1px solid ${cat.color}22`,
          }}>
            <span style={{ fontSize: 28, color: cat.color }}>{cat.icon}</span>
            <div>
              <h2 style={{ margin: 0, fontSize: 18, fontWeight: 700, color: t.textTitle }}>{cat.label}</h2>
              <p style={{ margin: "2px 0 0", fontSize: 11, color: t.textMuted }}>
                {cat.signals.length} signals · {cat.signals.filter(s => s.risk === "high").length} high-risk · {cat.signals.filter(s => s.risk === "medium").length} medium
              </p>
            </div>

            {/* Filters */}
            <div style={{ marginLeft: "auto", display: "flex", gap: 8 }}>
              <input
                placeholder="Search signals..."
                value={search}
                onChange={e => setSearch(e.target.value)}
                style={{
                  background: t.bgInput,
                  border: `1px solid ${t.border}`,
                  borderRadius: 6,
                  padding: "6px 12px",
                  color: t.textSub,
                  fontSize: 11,
                  width: 160,
                  outline: "none",
                }}
              />
              {["all", "high", "medium", "low"].map(r => (
                <button
                  key={r}
                  onClick={() => setRiskFilter(r)}
                  style={{
                    padding: "5px 10px",
                    border: riskFilter === r ? `1px solid ${r === "all" ? t.textMuted : rc[r]?.border || t.textMuted}` : `1px solid ${t.border}`,
                    borderRadius: 5,
                    background: riskFilter === r ? (r === "all" ? (dark ? "#1E2A3A" : "#E2E8F0") : rc[r]?.bg || t.bgCard) : "transparent",
                    color: riskFilter === r ? (r === "all" ? t.textSub : rc[r]?.text || t.textSub) : t.textDim,
                    fontSize: 10,
                    cursor: "pointer",
                    textTransform: "uppercase",
                    letterSpacing: "0.05em",
                  }}
                >
                  {r}
                </button>
              ))}
              <div style={{ width: 1, height: 20, background: t.border, margin: "0 4px" }} />
              {[
                { label: "↓ .md", fn: exportMd, title: "Export to Markdown" },
                { label: "⎙ .pdf", fn: exportPdf, title: "Print / Export to PDF" },
              ].map(btn => (
                <button
                  key={btn.label}
                  onClick={btn.fn}
                  title={btn.title}
                  style={{
                    padding: "5px 11px",
                    border: `1px solid ${t.border}`,
                    borderRadius: 5,
                    background: "transparent",
                    color: t.textSub,
                    fontSize: 10,
                    cursor: "pointer",
                    letterSpacing: "0.03em",
                    fontFamily: "inherit",
                    transition: "all 0.12s",
                  }}
                  onMouseEnter={e => { e.currentTarget.style.background = dark ? "#1E2A3A" : "#E2E8F0"; e.currentTarget.style.color = t.textTitle; }}
                  onMouseLeave={e => { e.currentTarget.style.background = "transparent"; e.currentTarget.style.color = t.textSub; }}
                >
                  {btn.label}
                </button>
              ))}
            </div>
          </div>

          {/* Signal grid */}
          <div style={{ display: "flex", flexDirection: "column", gap: 6 }}>
            {allSignals.map((signal, i) => {
              const risk = rc[signal.risk];
              const typeColor = tc[signal.type] || (dark ? "#94A3B8" : "#475569");
              const isHovered = hoveredSignal === `${active}-${i}`;
              const liveVal = liveValues[signal.name];

              return (
                <div
                  key={i}
                  onMouseEnter={() => setHoveredSignal(`${active}-${i}`)}
                  onMouseLeave={() => setHoveredSignal(null)}
                  onClick={() => collectSignal(signal)}
                  style={{
                    background: isHovered ? t.bgCardHover : t.bgCard,
                    border: `1px solid ${isHovered ? cat.color + "44" : t.borderCard}`,
                    borderRadius: 8,
                    padding: "12px 16px",
                    display: "grid",
                    gridTemplateColumns: "200px 56px 90px 1fr",
                    alignItems: "start",
                    gap: 14,
                    transition: "all 0.12s",
                    cursor: "pointer",
                  }}
                >
                  {/* Signal name + desc */}
                  <div>
                    <div style={{ fontSize: 12, fontWeight: 600, color: cat.color, letterSpacing: "0.02em" }}>
                      {signal.name}
                    </div>
                    <div style={{ fontSize: 10, color: t.textMuted, marginTop: 2, lineHeight: 1.4 }}>
                      {signal.desc}
                    </div>
                  </div>

                  {/* Risk badge */}
                  <div style={{
                    display: "inline-flex",
                    alignItems: "center",
                    justifyContent: "center",
                    padding: "3px 8px",
                    background: risk.bg,
                    border: `1px solid ${risk.border}`,
                    borderRadius: 4,
                    fontSize: 9,
                    color: risk.text,
                    fontWeight: 700,
                    letterSpacing: "0.1em",
                    marginTop: 2,
                  }}>
                    {risk.label}
                  </div>

                  {/* Type */}
                  <div style={{ display: "flex", alignItems: "flex-start", gap: 4, marginTop: 2, flexWrap: "wrap" }}>
                    <span style={{
                      fontSize: 11,
                      color: dark ? typeColor : (typeColor === "#60A5FA" ? "#1D4ED8" : typeColor),
                      background: (dark ? typeColor : (typeColor === "#60A5FA" ? "#1D4ED8" : typeColor)) + "18",
                      padding: "2px 7px",
                      borderRadius: 3,
                      border: `1px solid ${(dark ? typeColor : (typeColor === "#60A5FA" ? "#1D4ED8" : typeColor))}33`,
                    }}>{signal.type}</span>
                  </div>

                  {/* Code + live value */}
                  <div style={{
                    fontSize: 10,
                    background: t.bgCode,
                    padding: "4px 10px",
                    borderRadius: 4,
                    border: `1px solid ${t.borderCode}`,
                    fontFamily: "monospace",
                    display: "flex",
                    alignItems: "center",
                    gap: 0,
                    overflow: "auto",
                    scrollbarWidth: "none",
                  }}>
                    <span style={{ color: t.textCode, whiteSpace: "nowrap", flexShrink: 0 }}>
                      {signal.code}
                    </span>
                    {liveVal !== undefined && (
                      <>
                        <span style={{ color: t.textDim, margin: "0 6px", flexShrink: 0 }}>=</span>
                        <span style={{ color: dark ? "#4ADE80" : "#166534", whiteSpace: "nowrap" }}>
                          {String(liveVal)}
                        </span>
                      </>
                    )}
                  </div>
                </div>
              );
            })}
          </div>

          {/* Legend */}
          {active === "behavior" && (
            <div style={{
              marginTop: 24,
              padding: 16,
              background: t.bgNote,
              border: `1px solid ${t.borderNote}`,
              borderRadius: 8,
            }}>
              <div style={{ fontSize: 10, color: t.textMuted, marginBottom: 10, letterSpacing: "0.1em" }}>
                ◈ ML FEATURE ENGINEERING NOTES
              </div>
              {[
                ["Mouse path", "Bezier smoothness → bot vs human. Angular velocity spikes = automation"],
                ["Keystroke dynamics", "Inter-key timing creates unique user biometric signature"],
                ["Form fill speed", "< 3s total = likely bot/paste. > 10min = ATO attempt researching account"],
                ["Tab switching", "High count during checkout = card testing multiple tabs"],
                ["Paste detection", "Pasting card number = high fraud signal, especially on first visit"],
              ].map(([feat, note]) => (
                <div key={feat} style={{ display: "flex", gap: 12, marginBottom: 6, fontSize: 11 }}>
                  <span style={{ color: "#F59E0B", flexShrink: 0, width: 130 }}>{feat}</span>
                  <span style={{ color: t.textMuted }}>{note}</span>
                </div>
              ))}
            </div>
          )}
            </div>
          )}
        </div>
      </div>
    </div>
    </div>
  );
}