(function () {
  "use strict";
  var $ = function (id) { return document.getElementById(id); };

  /* ---------- Comparison table ---------- */
  var ICON = {
    y: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m5 12 5 5 9-10"/></svg>',
    n: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" aria-hidden="true"><path d="M6 6l12 12M18 6 6 18"/></svg>',
    m: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" aria-hidden="true"><path d="M6 12h12"/></svg>'
  };
  var cell = function (v) { var k = v === "Yes" ? "y" : v === "No" ? "n" : "m"; return '<span class="' + k + '">' + ICON[k] + v + "</span>"; };
  var rows = [
    ["Warns before you pay", "Yes", "No", "If asked"],
    ["Just paste to check", "Yes", "No", "No"],
    ["Vibration + alarm on high risk", "Yes", "No", "No"],
    ["Live SEBI register check", "Yes", "No", "No"],
    ["Alerts the family", "Yes", "No", "No"],
    ["Community reports", "Yes", "Yes", "No"],
    ["Files a police complaint", "No", "Yes", "No"]
  ];
  $("compare-body").innerHTML = rows.map(function (r) {
    return "<tr><td>" + r[0] + '</td><td class="us">' + cell(r[1]) + "</td><td>" + cell(r[2]) + "</td><td>" + cell(r[3]) + "</td></tr>";
  }).join("");

  /* ---------- Sample data (demo only) ---------- */
  var SAMPLES = [
    { id: "vip", label: "VIP trading group", text: "Join our VIP trading group! Guaranteed 20% monthly profit. Pay ₹5,000 registration fee today only. UPI: vipprofits@ybl. Details: https://vip-trade-profits.xyz" },
    { id: "arrest", label: "Fake police / digital arrest", text: "This is an officer from CBI Mumbai. A parcel in your name contains drugs. You are under digital arrest. Transfer ₹50,000 to the verification account immediately or police will come to your house. Call 9876543210." },
    { id: "task", label: "Part-time task job", text: "Part-time job! Earn ₹3,000 daily just by liking YouTube videos. Pay ₹999 processing fee to start. Limited seats, join now: t.me/earnfast_tasks" },
    { id: "kyc", label: "KYC / account blocked", text: "Dear customer, your bank account will be blocked today. Update your KYC now at http://bank-kyc-update.in and share the OTP to verify." },
    { id: "ipo", label: "Stock tip group", text: "SEBI registered advisor Rakesh Capital Pro. Get 5x returns on our pre-IPO allotment. Risk-free. Act now, only 10 slots left. WhatsApp 9123456780." },
    { id: "lottery", label: "Lottery / prize", text: "Congratulations! You have won ₹25,00,000 in the KBC lucky draw. To claim your prize money pay ₹4,500 processing fee today. Call 9988776655 now." },
    { id: "parcel", label: "Courier fee", text: "Your parcel is held at customs. Pay delivery fee ₹49 within 24 hours at http://india-post-redelivery.top or it will be returned." },
    { id: "safe", label: "Normal message", safe: true, text: "Hey, are we still meeting at 5 for the project? Bring the laptop charger. Ma says dinner is at 9." }
  ];
  // Sample SEBI register (demo). Real build: download the official intermediaries list as CSV.
  var SEBI_REGISTERED = ["zerodha", "groww", "hdfc securities", "icici securities", "angel one", "kotak securities"];
  // Sample community reports (demo). Real build: SQLite / Google Sheets.
  var COMMUNITY = { "vipprofits@ybl": 37, "9876543210": 112, "vip-trade-profits.xyz": 21, "t.me/earnfast_tasks": 64, "bank-kyc-update.in": 48 };
  var OLD_DOMAINS = { "sebi.gov.in": 9000, "cybercrime.gov.in": 2300, "zerodha.com": 5200, "groww.in": 3300, "youtube.com": 7000, "google.com": 10000 };

  /* ---------- Rules: weight + reason in English and Bengali ---------- */
  var RULES = [
    { k: "guarantee", w: 25, re: /guarantee|assured|risk[- ]?free|fixed return|no risk|100% safe/i,
      en: "Promises “guaranteed” or risk-free profit. Real investments never do.", bn: "“গ্যারান্টি” বা ঝুঁকিহীন লাভের প্রতিশ্রুতি। আসল বিনিয়োগে এমন হয় না।" },
    { k: "highreturn", w: 15, re: /(\d+\s*%|\d+\s*x)\s*(monthly|daily|weekly|per (day|week|month)|returns?|profit)|double your money|earn ₹?\s?[\d,]+\s*(daily|per day|a day)/i,
      en: "Unrealistic returns or earnings.", bn: "অবাস্তব লাভ বা আয়ের কথা বলা হয়েছে।" },
    { k: "upfront", w: 20, re: /registration fee|processing fee|joining fee|pay ₹|transfer ₹|deposit|advance (fee|payment)|verification account/i,
      en: "Asks for money upfront.", bn: "আগে থেকে টাকা চাওয়া হচ্ছে।" },
    { k: "urgency", w: 12, re: /today only|urgent|act now|immediately|limited (seats|slots|offer)|only \d+ (slots|seats)|last chance|join now|within 24 hours/i,
      en: "Pressure to act fast (“today only”, “act now”).", bn: "তাড়াহুড়ো করার চাপ (“আজই”, “এখনই”)।" },
    { k: "threat", w: 28, re: /\b(cbi|police|court|arrest|narcotics|customs|ed officer|cyber cell)\b|digital arrest/i,
      en: "Threatens you using police, CBI or courts. Officials never ask for money on chat.", bn: "পুলিশ, CBI বা আদালতের ভয় দেখানো হচ্ছে। সরকারি অফিসার কখনো চ্যাটে টাকা চায় না।" },
    { k: "otp", w: 22, re: /\botp\b|\bpin\b|\bkyc\b|account (will be )?blocked|cvv/i,
      en: "Asks for OTP or KYC details, or says your account will be blocked.", bn: "OTP বা KYC চাইছে, বা অ্যাকাউন্ট বন্ধ হওয়ার ভয় দেখাচ্ছে।" },
    { k: "task", w: 18, re: /liking (youtube )?videos|like videos|rate (hotels|products)|part[- ]time job|work from home.*earn|task/i,
      en: "Looks like a paid “task job” scam.", bn: "এটি টাকার বিনিময়ে “টাস্ক জব” প্রতারণার মতো দেখাচ্ছে।" },
    { k: "group", w: 8, re: /vip (trading )?group|telegram|t\.me\/|whatsapp group/i,
      en: "Pushes you into a private group.", bn: "প্রাইভেট গ্রুপে যোগ দিতে বলছে।" },
    { k: "prize", w: 24, re: /lottery|you(?:'ve| have) won|lucky draw|prize money|\bkbc\b|congratulations.{0,40}(won|winner)/i,
      en: "Says you won a lottery or prize you never entered. Real prizes never need a fee.", bn: "লটারি বা পুরস্কার জেতার দাবি, যেখানে আপনি অংশই নেননি। আসল পুরস্কারে ফি লাগে না।" },
    { k: "parcel", w: 16, re: /(parcel|courier|package).{0,60}(held|stuck|customs|fee|address)|delivery fee|redelivery/i,
      en: "Claims a parcel is stuck and asks for a small fee. A common card-theft trick.", bn: "পার্সেল আটকে আছে বলে অল্প ফি চাইছে। এটি কার্ড চুরির পরিচিত কৌশল।" },
    { k: "loan", w: 16, re: /instant loan|loan approved|pre-approved loan|no cibil|loan app/i,
      en: "Instant-loan bait. Such apps often steal contacts and harass borrowers.", bn: "তাৎক্ষণিক লোনের টোপ। এসব অ্যাপ প্রায়ই কন্ট্যাক্ট চুরি করে হয়রানি করে।" },
    { k: "utility", w: 20, re: /(electricity|power|gas)\b.{0,50}(disconnect|cut|tonight)|will be disconnected/i,
      en: "Threatens to cut your electricity or gas unless you pay or call now.", bn: "এখনই টাকা না দিলে বিদ্যুৎ বা গ্যাস কেটে দেওয়ার ভয় দেখাচ্ছে।" },
    { k: "collect", w: 22, re: /collect request|scan (the |this )?qr|enter (your )?upi pin|accept (the )?(payment )?request/i,
      en: "Asks you to scan a QR or accept a request to “receive” money. Receiving money never needs a PIN.", bn: "টাকা “পেতে” QR স্ক্যান বা রিকোয়েস্ট অ্যাকসেপ্ট করতে বলছে। টাকা পেতে কখনো PIN লাগে না।" }
  ];
  var INVEST_RE = /trading|stock|share market|ipo|crypto|forex|invest|advisor|adviser|returns/i;

  /* ---------- Analyzer ---------- */
  function analyze(text) {
    var reasons = [], score = 0, hit = {};
    RULES.forEach(function (r) { if (r.re.test(text)) { score += r.w; hit[r.k] = true; reasons.push({ en: r.en, bn: r.bn }); } });

    // Links + website age (sample WHOIS)
    var links = text.match(/(https?:\/\/[^\s]+|t\.me\/[^\s]+|\b[a-z0-9-]+\.(xyz|in|com|top|online|site|club|live|info|net)\b[^\s]*)/gi) || [];
    var whois = { status: "none", text: "No links" };
    if (links.length) {
      var host = links[0].replace(/^https?:\/\//i, "").split(/[\/?#]/)[0].toLowerCase().replace(/[.,]$/, "");
      if (host === "t.me") { whois = { status: "flag", text: "Telegram link" }; score += 6; }
      else {
        var age = OLD_DOMAINS[host];
        if (age === undefined) { var h = 0; for (var i = 0; i < host.length; i++) h = (h * 31 + host.charCodeAt(i)) % 997; age = 3 + (h % 40); }
        if (age < 180) {
          score += 14; whois = { status: "flag", text: host + ": " + age + " days old" };
          reasons.push({ en: "Link to a new website (" + host + ", registered " + age + " days ago).", bn: "নতুন ওয়েবসাইটের লিঙ্ক (" + host + ", মাত্র " + age + " দিন আগে তৈরি)।" });
        } else { whois = { status: "ok", text: host + ": " + Math.round(age / 365) + "+ years old" }; }
      }
    }

    // SEBI check (sample register)
    var sebi = { status: "none", text: "Not an investment offer" };
    if (INVEST_RE.test(text)) {
      var lower = text.toLowerCase();
      var found = SEBI_REGISTERED.filter(function (n) { return lower.indexOf(n) !== -1; })[0];
      if (found) sebi = { status: "ok", text: "“" + found + "” is registered" };
      else {
        var claims = /sebi registered/i.test(text);
        score += claims ? 25 : 15;
        sebi = { status: "flag", text: claims ? "Claims SEBI, not found" : "Not on the register" };
        reasons.push(claims
          ? { en: "Claims to be SEBI-registered, but the name isn't on the SEBI register.", bn: "SEBI-নথিভুক্ত বলে দাবি করছে, কিন্তু SEBI তালিকায় নাম নেই।" }
          : { en: "Investment offer from someone not on the SEBI register.", bn: "SEBI তালিকায় নেই এমন কারও কাছ থেকে বিনিয়োগের প্রস্তাব।" });
      }
    }

    // Community reports (sample database + reports made in this session)
    var community = { status: "ok", text: "No reports" }, reportKeys = [];
    var ids = (text.match(/[\w.-]+@[a-z]{2,}|\b\d{10}\b|t\.me\/[\w_]+|[a-z0-9-]+\.(xyz|in|com|top|online|site)\b/gi) || []).map(function (s) { return s.toLowerCase(); });
    ids.forEach(function (id) { reportKeys.push(id); });
    var reported = ids.filter(function (id) { return COMMUNITY[id]; });
    if (reported.length) {
      var n = reported.reduce(function (a, id) { return a + COMMUNITY[id]; }, 0);
      score += 20; community = { status: "flag", text: "Reported " + n + " times" };
      reasons.push({ en: "This number, UPI ID or link was reported " + n + " times by other users.", bn: "এই নম্বর, UPI ID বা লিঙ্কটি অন্য ব্যবহারকারীরা " + n + " বার রিপোর্ট করেছেন।" });
    }

    var pattern = Object.keys(hit).length;
    score = Math.max(3, Math.min(99, score));
    var level = score >= 70 ? "high" : score >= 40 ? "med" : "low";
    return {
      score: score, level: level, reasons: reasons, reportKeys: reportKeys,
      checks: {
        pattern: pattern ? { status: "flag", text: pattern + " red flag" + (pattern > 1 ? "s" : "") } : { status: "ok", text: "None found" },
        ai: level === "low" ? { status: "ok", text: "Looks normal" } : { status: "flag", text: level === "high" ? "Likely scam" : "Suspicious" },
        sebi: sebi, whois: whois, community: community
      }
    };
  }

  /* ---------- UI state ---------- */
  var lang = "en", running = false, last = null;
  var msg = $("msg"), chat = $("chat"), phone = $("phone");

  var samplesEl = $("samples");
  samplesEl.innerHTML = SAMPLES.map(function (s, i) {
    return '<button type="button" class="chip' + (s.safe ? " safe" : "") + '" data-i="' + i + '" aria-pressed="' + (i === 0) + '">' + s.label + "</button>";
  }).join("");
  msg.value = SAMPLES[0].text;
  samplesEl.addEventListener("click", function (e) {
    var b = e.target.closest(".chip"); if (!b) return;
    samplesEl.querySelectorAll(".chip").forEach(function (c) { c.setAttribute("aria-pressed", c === b ? "true" : "false"); });
    msg.value = SAMPLES[+b.dataset.i].text;
  });
  msg.addEventListener("input", function () { samplesEl.querySelectorAll(".chip").forEach(function (c) { c.setAttribute("aria-pressed", "false"); }); });

  function setLang(l) {
    lang = l;
    $("lang-en").setAttribute("aria-pressed", l === "en"); $("lang-bn").setAttribute("aria-pressed", l === "bn");
    if (last && !running) renderResult(last, true);
  }
  $("lang-en").addEventListener("click", function () { setLang("en"); });
  $("lang-bn").addEventListener("click", function () { setLang("bn"); });

  var famName = function () { return ($("fam-name").value.trim() || "Family"); };
  $("fam-name").addEventListener("input", function () { $("fam-label").textContent = famName() + "'s phone"; });

  // Clock on family phone
  function clock() {
    var d = new Date();
    $("clock").textContent = String(d.getHours()).padStart(2, "0") + ":" + String(d.getMinutes()).padStart(2, "0");
    $("date").textContent = d.toLocaleDateString("en-IN", { weekday: "long", day: "numeric", month: "long" });
  }
  clock(); setInterval(clock, 20000);

  function esc(s) { return s.replace(/[&<>"]/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]; }); }
  function wait(ms) { return new Promise(function (r) { setTimeout(r, ms); }); }
  function addBubble(html, cls) { var d = document.createElement("div"); d.className = cls; d.innerHTML = html; chat.appendChild(d); chat.scrollTop = chat.scrollHeight; return d; }
  function track(n) { $("tracker").querySelectorAll("div").forEach(function (d, i) { d.classList.toggle("on", i < n); }); }
  function setCheck(k, state, text) {
    var li = document.querySelector('.check[data-k="' + k + '"]');
    li.className = "check " + state;
    li.querySelector(".st").innerHTML = state === "ok" ? '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3.5" stroke-linecap="round" stroke-linejoin="round"><path d="m5 12 5 5 9-10"/></svg>' : state === "flag" ? '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3.5" stroke-linecap="round"><path d="M12 6v8M12 18v.5"/></svg>' : "";
    li.querySelector(".res").textContent = text;
  }
  function toast(t) { var el = $("toast"); el.textContent = t; el.classList.add("show"); clearTimeout(toast.t); toast.t = setTimeout(function () { el.classList.remove("show"); }, 2600); }

  /* ---------- Alarm: Web Audio siren + Vibration API ---------- */
  var audio = null, alarmTimer = null;
  function startAlarm() {
    try {
      var Ctx = window.AudioContext || window.webkitAudioContext;
      if (Ctx) {
        var ctx = new Ctx(), osc = ctx.createOscillator(), gain = ctx.createGain();
        osc.type = "square"; gain.gain.value = 0.06;
        osc.connect(gain); gain.connect(ctx.destination);
        var t = ctx.currentTime;
        for (var i = 0; i < 16; i++) { osc.frequency.setValueAtTime(i % 2 ? 660 : 960, t + i * 0.35); }
        osc.start(); osc.stop(t + 5.6);
        audio = ctx;
      }
    } catch (e) {}
    try { if (navigator.vibrate) navigator.vibrate([500, 150, 500, 150, 900, 200, 500, 150, 500]); } catch (e) {}
    phone.classList.add("alarm");
    alarmTimer = setTimeout(stopAlarm, 5600);
  }
  function stopAlarm() {
    clearTimeout(alarmTimer);
    phone.classList.remove("alarm");
    try { if (audio) audio.close(); } catch (e) {} audio = null;
    try { if (navigator.vibrate) navigator.vibrate(0); } catch (e) {}
  }
  $("stop").addEventListener("click", stopAlarm);

  /* ---------- Render result card in chat ---------- */
  var resultEl = null;
  function ring(score, level) {
    var c = level === "high" ? "#EF4444" : level === "med" ? "#F59E0B" : "#22C55E";
    var len = 2 * Math.PI * 26, off = len * (1 - score / 100);
    return '<svg viewBox="0 0 62 62" aria-hidden="true"><circle cx="31" cy="31" r="26" fill="none" stroke="#1F2937" stroke-width="6"/><circle cx="31" cy="31" r="26" fill="none" stroke="' + c + '" stroke-width="6" stroke-linecap="round" stroke-dasharray="' + len.toFixed(1) + '" stroke-dashoffset="' + off.toFixed(1) + '" transform="rotate(-90 31 31)"/><text x="31" y="36" text-anchor="middle" font-size="16" font-weight="800" fill="#F1F5F9" font-family="Inter, sans-serif">' + score + "</text></svg>";
  }
  var T = {
    en: { high: "HIGH RISK · Vibrating · alarm playing", med: "MEDIUM RISK · Be careful", low: "LOW RISK · Looks safe", risk: "Risk", why: "Why:",
      adviceHigh: '<b>Don\'t pay.</b> Wait 24 hours, or call <span class="n">1930</span>.', adviceMed: "<b>Don't pay yet.</b> Check with someone you trust first.", adviceLow: "No scam signs found. Still, never share your OTP or PIN.",
      fam: function (n) { return "✓ " + n + " has been alerted"; }, none: "No scam patterns found." },
    bn: { high: "উচ্চ ঝুঁকি · ভাইব্রেট · অ্যালার্ম বাজছে", med: "মাঝারি ঝুঁকি · সাবধান থাকুন", low: "কম ঝুঁকি · নিরাপদ মনে হচ্ছে", risk: "ঝুঁকি", why: "কারণ:",
      adviceHigh: '<b>টাকা দেবেন না।</b> ২৪ ঘণ্টা অপেক্ষা করুন, বা <span class="n">1930</span>-এ ফোন করুন।', adviceMed: "<b>এখনই টাকা দেবেন না।</b> আগে বিশ্বস্ত কারও সঙ্গে কথা বলুন।", adviceLow: "প্রতারণার কোনো লক্ষণ পাওয়া যায়নি। তবুও কখনো OTP বা PIN কাউকে দেবেন না।",
      fam: function (n) { return "✓ " + n + "-কে জানানো হয়েছে"; }, none: "কোনো প্রতারণার লক্ষণ পাওয়া যায়নি।" }
  };
  function renderResult(r, replace) {
    var t = T[lang], bnAttr = lang === "bn" ? ' lang="bn"' : "";
    var vib = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><rect x="8" y="3" width="8" height="18" rx="2"/><path d="M4.5 8v8M1.5 10v4M19.5 8v8M22.5 10v4"/></svg>';
    var levelLabel = { high: "High", med: "Medium", low: "Low" }[r.level];
    var html =
      '<div class="banner ' + r.level + '"' + bnAttr + ">" + vib + t[r.level] + "</div>" +
      '<div class="result"' + bnAttr + '><div class="gauge">' + ring(r.score, r.level) + "<div><b>" + t.risk + ": " + r.score + "/100</b><span>" + levelLabel + " risk</span></div></div>" +
      (r.reasons.length ? "<div><b style=\"font-size:12.5px\">" + t.why + "</b><ul class=\"reasons\">" + r.reasons.map(function (x) { return "<li>" + esc(x[lang]) + "</li>"; }).join("") + "</ul></div>"
                        : '<ul class="reasons good"><li>' + t.none + "</li></ul>") +
      "</div>" +
      '<div class="result advice"' + bnAttr + "><p>" + (r.level === "high" ? t.adviceHigh : r.level === "med" ? t.adviceMed : t.adviceLow) + "</p>" +
      (r.level === "high" ? '<p class="fam-ok">' + esc(t.fam(famName())) + "</p>" : "") + "</div>";
    if (replace && resultEl) { resultEl.innerHTML = html; }
    else { resultEl = document.createElement("div"); resultEl.style.display = "grid"; resultEl.style.gap = "10px"; resultEl.innerHTML = html; chat.appendChild(resultEl); }
    chat.scrollTop = chat.scrollHeight;
  }

  function familyAlert(r) {
    var n = $("notif");
    n.innerHTML = '<div class="top"><img src="data:image/jpeg;base64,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" alt="">SATARK · now</div><b>⚠ Scam alert: your family member just checked a high-risk message</b>' +
      "<span>Risk " + r.score + "/100. They've been told not to pay. Call them now.</span>";
    n.classList.add("show"); $("notif-empty").hidden = true;
  }

  /* ---------- Run ---------- */
  $("run").addEventListener("click", async function () {
    var text = msg.value.trim();
    if (!text) { toast("Paste or pick a message to check."); msg.focus(); return; }
    if (running) return;
    running = true; this.disabled = true; stopAlarm();
    $("actions").hidden = true; $("notif").classList.remove("show"); $("notif-empty").hidden = false;
    document.querySelectorAll(".check").forEach(function (li) { setCheck(li.dataset.k, "", "Waiting"); });
    var r = analyze(text); last = r;

    track(1);
    addBubble('<span class="fwd"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="6" y="4" width="12" height="17" rx="2"/><path d="M9 4V3h6v1M9 10h6M9 14h4"/></svg>You pasted</span>' + esc(text), "msg-out");
    await wait(400);
    var typing = addBubble("<i></i><i></i><i></i>", "typing");

    track(2);
    var order = ["pattern", "ai", "sebi", "whois", "community"];
    for (var i = 0; i < order.length; i++) {
      setCheck(order[i], "run", "Checking…");
      await wait(450);
      var c = r.checks[order[i]];
      setCheck(order[i], c.status === "flag" ? "flag" : "ok", c.text);
    }
    typing.remove();

    track(3); renderResult(r, false);
    await wait(300);
    if (r.level === "high") {
      track(4); startAlarm();
      await wait(900);
      track(5); familyAlert(r);
    } else { track(3); }

    saveHistory(text, r);
    $("actions").hidden = false;
    $("stop").hidden = r.level !== "high";
    $("report").hidden = r.level === "low";
    running = false; this.disabled = false;
  });

  $("report").addEventListener("click", function () {
    if (!last) return;
    var keys = last.reportKeys.length ? last.reportKeys : ["message"];
    keys.forEach(function (k) { COMMUNITY[k] = (COMMUNITY[k] || 0) + 1; });
    toast("Reported. Others who get this message will now be warned.");
    this.hidden = true;
  });

  $("reset").addEventListener("click", function () {
    stopAlarm(); if (window.speechSynthesis) speechSynthesis.cancel(); track(0); last = null; resultEl = null;
    chat.innerHTML = '<div class="msg-in">Paste any message, link or offer you\'re unsure about. Satark will tell you if it\'s a scam, and why.</div>';
    document.querySelectorAll(".check").forEach(function (li) { setCheck(li.dataset.k, "", "Waiting"); });
    $("notif").classList.remove("show"); $("notif-empty").hidden = false; $("actions").hidden = true;
    msg.focus();
  });
  /* ---------- Recent checks (kept only in this browser) ---------- */
  var HKEY = "satark_history";
  function loadHistory() { try { return JSON.parse(localStorage.getItem(HKEY) || "[]") || []; } catch (e) { return []; } }
  function storeHistory(h) { try { localStorage.setItem(HKEY, JSON.stringify(h)); } catch (e) {} }
  var memHist = null;
  function getHist() { if (memHist === null) memHist = loadHistory(); return memHist; }
  function saveHistory(text, r) {
    var h = getHist();
    h.unshift({ text: text.slice(0, 600), score: r.score, level: r.level });
    memHist = h.slice(0, 8); storeHistory(memHist); renderHistory();
  }
  function renderHistory() {
    var h = getHist(), el = $("hist");
    el.innerHTML = h.length ? h.map(function (x, i) {
      return '<li data-i="' + i + '" tabindex="0" title="Tap to check again"><span class="dot ' + x.level + '"></span><span class="tx">' + esc(x.text) + '</span><span class="sc">' + x.score + "</span></li>";
    }).join("") : '<p class="hist-empty">Nothing yet. Your checks will show up here.</p>';
    $("hist-clear").hidden = !h.length;
  }
  function loadFromHistory(li) {
    if (!li) return; var x = getHist()[+li.dataset.i]; if (!x) return;
    msg.value = x.text; samplesEl.querySelectorAll(".chip").forEach(function (c) { c.setAttribute("aria-pressed", "false"); });
    msg.scrollIntoView({ behavior: "smooth", block: "center" }); toast("Message loaded. Tap Check with Satark.");
  }
  $("hist").addEventListener("click", function (e) { loadFromHistory(e.target.closest("li")); });
  $("hist").addEventListener("keydown", function (e) { if (e.key === "Enter") loadFromHistory(e.target.closest("li")); });
  $("hist-clear").addEventListener("click", function () { memHist = []; storeHistory([]); renderHistory(); });
  renderHistory();

  /* ---------- Read aloud + copy warning ---------- */
  function summary() {
    if (!last) return "";
    var head = { high: "Satark warning: HIGH risk, likely a scam. Do not pay.", med: "Satark warning: this looks suspicious. Verify before you pay.", low: "Satark check: no major red flags found." };
    var bnHead = { high: "সতর্কতা: উচ্চ ঝুঁকি, সম্ভবত প্রতারণা। টাকা দেবেন না।", med: "সতর্কতা: সন্দেহজনক। টাকা দেওয়ার আগে যাচাই করুন।", low: "Satark: বড় কোনো সন্দেহজনক লক্ষণ পাওয়া যায়নি।" };
    var parts = [(lang === "bn" ? bnHead : head)[last.level]];
    last.reasons.forEach(function (x) { parts.push(x[lang]); });
    return parts.join(" ");
  }
  var speaking = false;
  $("speak").addEventListener("click", function () {
    if (!("speechSynthesis" in window)) { toast("Read aloud isn't supported on this browser."); return; }
    if (speaking) { speechSynthesis.cancel(); speaking = false; this.textContent = "Read aloud"; return; }
    var u = new SpeechSynthesisUtterance(summary()), btn = this;
    u.lang = lang === "bn" ? "bn-IN" : "en-IN"; u.rate = 0.9;
    u.onend = u.onerror = function () { speaking = false; btn.textContent = "Read aloud"; };
    speaking = true; btn.textContent = "Stop reading"; speechSynthesis.speak(u);
  });
  $("copy").addEventListener("click", function () {
    var t = summary() + (last && last.level !== "low" ? "\nCyber crime helpline: 1930" : "");
    function ok() { toast("Warning copied. Paste it into WhatsApp to warn others."); }
    function fallback() { var a = document.createElement("textarea"); a.value = t; document.body.appendChild(a); a.select(); try { document.execCommand("copy"); ok(); } catch (e) { toast("Couldn't copy."); } a.remove(); }
    if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(t).then(ok, fallback); else fallback();
  });
  /* ---------- Panic mode ---------- */
  var PF = [["Says they are police, CBI, customs or a bank officer", 1], ["Says “digital arrest” or keeps me on a video call", 3], ["Tells me to keep this secret or not tell my family", 3], ["Asks me to move money to a “safe” or “verification” account", 3], ["Asks for an OTP, PIN, card details, screen share or app install", 3], ["Threatens arrest or a blocked account within hours", 2], ["Says a relative is in an accident or jail and needs money now", 2], ["Wants gift cards, crypto or cash handed to someone", 2]];
  var pl = $("pl"), pAlarm = false;
  pl.innerHTML = PF.map(function (f, i) { return '<li><label><input type="checkbox" data-i="' + i + '"><span>' + f[0] + "</span></label></li>"; }).join("");
  pl.addEventListener("change", function () {
    var s = 0, n = 0;
    pl.querySelectorAll("input").forEach(function (c) { c.parentNode.classList.toggle("on", c.checked); if (c.checked) { s += PF[+c.dataset.i][1]; n++; } });
    var st = $("pstate"), hang = s >= 3 || n >= 2, warn = !hang && n === 1;
    st.className = "pstate" + (hang ? " high" : warn ? " med" : "");
    st.textContent = hang ? "Danger: this matches a known scam call." : warn ? "Be careful. Keep listening, and don't share or pay anything." : "Nothing ticked yet.";
    $("hangup").classList.toggle("show", hang); $("p-idle").hidden = hang;
    if (hang && !pAlarm) { pAlarm = true; try { startAlarm(); } catch (e) {} try { navigator.vibrate && navigator.vibrate([300, 150, 300]); } catch (e) {} $("hangup-wrap").scrollIntoView({ behavior: "smooth", block: "nearest" }); }
    if (!hang) { pAlarm = false; try { stopAlarm(); } catch (e) {} }
  });
  $("p-stop").addEventListener("click", function () { try { stopAlarm(); } catch (e) {} });
  function cp(t, m) {
    function ok() { toast(m); }
    function fb() { var a = document.createElement("textarea"); a.value = t; document.body.appendChild(a); a.select(); try { document.execCommand("copy"); ok(); } catch (e) { toast("Couldn't copy."); } a.remove(); }
    if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(t).then(ok, fb); else fb();
  }
  $("p-copy").addEventListener("click", function () { cp("I think a scammer is calling me right now. Please call me. I am NOT sending any money. (Sent from Satark)", "Copied. Paste it to a family member."); });

  /* ---------- Family safe-word ---------- */
  var SKEY = "satark_safeword", swHash = null, WEAK = ["1234", "12345", "password", "family", "papa", "mummy", "maa", "baba", "love", "india"];
  try { swHash = localStorage.getItem(SKEY); } catch (e) {}
  function norm(s) { return s.trim().toLowerCase().replace(/\s+/g, " "); }
  function sha(s) {
    if (window.crypto && crypto.subtle && window.TextEncoder) return crypto.subtle.digest("SHA-256", new TextEncoder().encode("satark:" + s)).then(function (b) { return Array.from(new Uint8Array(b)).map(function (x) { return ("0" + x.toString(16)).slice(-2); }).join(""); });
    return Promise.resolve("p:" + s);
  }
  function swStatus() { $("sw-status").textContent = swHash ? "A safe-word is set on this device." : "No safe-word yet."; $("sw-clear").hidden = !swHash; }
  swStatus();
  $("sw-save").addEventListener("click", function () {
    var v = norm($("sw-set").value);
    if (v.length < 4) { toast("Use at least 4 characters."); return; }
    if (WEAK.indexOf(v) !== -1) { toast("Too easy to guess. Pick something unusual."); return; }
    sha(v).then(function (h) { swHash = h; try { localStorage.setItem(SKEY, h); } catch (e) {} $("sw-set").value = ""; swStatus(); toast("Safe-word saved. Tell your family in person."); });
  });
  $("sw-clear").addEventListener("click", function () { swHash = null; try { localStorage.removeItem(SKEY); } catch (e) {} $("sw-verdict").className = "verdict"; swStatus(); });
  $("sw-check").addEventListener("click", function () {
    var v = norm($("sw-try").value), box = $("sw-verdict");
    if (!swHash) { toast("Set a safe-word first."); return; }
    if (!v) { toast("Type the word the caller said."); return; }
    sha(v).then(function (h) {
      var ok = h === swHash;
      box.className = "verdict show " + (ok ? "ok" : "bad");
      box.innerHTML = ok ? "<b>Word matches.</b> Still hang up and call them back on the number saved in your phone before you send anything."
        : "<b>Wrong word. Treat this as a scam or a cloned voice.</b> Hang up, call your relative on their saved number, and do not send money. Helpline: <a href=\"tel:1930\"><b>1930</b></a>.";
      if (!ok) { try { navigator.vibrate && navigator.vibrate([300, 150, 300]); } catch (e) {} }
    });
  });
  $("sw-share").addEventListener("click", function () { cp("Family safe-word rule: if anyone calls or messages saying they're one of us and need money or help urgently, ask for our safe-word first. No word, no money. Then call back on their saved number. Helpline for scams: 1930.", "Copied. Share it, but tell the word itself in person."); });
  /* ---------- Roadmap previews ---------- */
  var VT = { high: "High risk, likely a scam", med: "Suspicious, verify first", low: "Looks OK" };
  $("wa-send").addEventListener("click", function () {
    var t = $("wa-in").value.trim(), o = $("wa-out");
    if (!t) { toast("Paste a message to forward."); return; }
    var r = analyze(t), why = r.reasons.slice(0, 3).map(function (x) { return "• " + x.en; }).join("\n");
    o.textContent = "Satark: " + VT[r.level] + " (" + r.score + "/100)" + (why ? "\n" + why : "") + (r.level === "high" ? "\nDon't pay. Call 1930 if you already did." : "");
    o.className = "wa-bubble show";
  });

  var SMSDEMO = ["Dear customer, your bank account will be blocked today. Update your KYC now at http://bank-kyc-update.in and share the OTP.",
    "Part-time job! Earn ₹3,000 daily just by liking YouTube videos. Pay ₹999 processing fee to start. Join now: t.me/earnfast_tasks",
    "Hey, are we still meeting at 5? Ma says dinner is at 9.",
    "Your order has shipped and will arrive tomorrow."];
  $("sms-allow").addEventListener("click", function () {
    var ul = $("sms-list");
    ul.innerHTML = SMSDEMO.map(function (t) {
      var r = analyze(t);
      return '<li><span class="dot ' + r.level + '"></span><span><b>' + VT[r.level] + " · " + r.score + "/100</b>" + esc(t.length > 110 ? t.slice(0, 110) + "…" : t) + "</span></li>";
    }).join("");
    ul.hidden = false; $("sms-off").hidden = false; this.hidden = true; toast("Permission granted (demo). Scanned 4 sample SMS.");
  });
  $("sms-off").addEventListener("click", function () { $("sms-list").hidden = true; this.hidden = true; $("sms-allow").hidden = false; toast("Permission revoked. Satark no longer scans SMS."); });

  function upiShow(id, amt, paid) {
    var n = COMMUNITY[id], o = $("up-out"), a = "₹" + Number(amt).toLocaleString("en-IN");
    if (n && !paid) {
      o.innerHTML = '<div class="warnbox"><b>Wait. This UPI ID was reported ' + n + " times.</b><span>Paying " + a + " to " + esc(id) + ' could be a scam. We suggest you cancel.</span><div class="actions" style="justify-content:flex-start"><button class="btn btn-red" type="button" data-a="cancel">Cancel payment</button><button class="btn btn-ghost" type="button" data-a="go">Pay anyway</button></div></div>';
      try { navigator.vibrate && navigator.vibrate([300, 150, 300]); } catch (e) {}
    } else if (paid === "cancel") { o.innerHTML = '<div class="okbox">Payment cancelled. Your money is safe.</div>'; }
    else { o.innerHTML = '<div class="okbox">' + (n ? "Payment of " + a + " sent (demo). If this was a scam, call 1930 now." : "No reports found for " + esc(id) + ". Payment of " + a + " would go through (demo).") + "</div>"; }
  }
  $("up-pay").addEventListener("click", function () {
    var id = $("up-id").value.trim().toLowerCase(), amt = +$("up-amt").value;
    if (id.indexOf("@") < 1) { toast("Enter a UPI ID like name@bank."); return; }
    if (!(amt > 0)) { toast("Enter an amount."); return; }
    upiShow(id, amt);
  });
  $("up-out").addEventListener("click", function (e) {
    var b = e.target.closest("button"); if (!b) return;
    upiShow($("up-id").value.trim().toLowerCase(), +$("up-amt").value, b.dataset.a);
  });
})();
