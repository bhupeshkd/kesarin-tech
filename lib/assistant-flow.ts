/**
 * Lead-qualifier engine for the on-site Kesarin Tech Assistant.
 *
 * Pure, deterministic logic (no API keys, works on static hosting): offering
 * classification, discovery/capture question sets, sensitivity guards, lead
 * scoring and project-brief building. The widget owns the conversation
 * state machine; this module owns the rules and copy.
 *
 * Honesty rules baked in: no invented prices, timelines, clients or results.
 */

export type OfferingId =
  | "business-website"
  | "website-admin"
  | "ecommerce"
  | "inventory"
  | "crm"
  | "dashboard"
  | "ai-automation";

export interface Offering {
  id: OfferingId;
  /** Exact public offering name — always recommend by this name. */
  name: string;
  versionOne: string[];
  deferred: string[];
  /** Automation-style discovery questions apply to these. */
  automation: boolean;
}

export const OFFERINGS: Record<OfferingId, Offering> = {
  "business-website": {
    id: "business-website",
    name: "Business Website",
    automation: false,
    versionOne: [
      "5 to 7 page mobile-responsive website",
      "Clear services, contact and enquiry sections",
      "Tap-to-call / WhatsApp actions on mobile",
      "Basic on-page SEO setup and fast loading",
    ],
    deferred: [
      "Admin panel for self-editing",
      "Payments or bookings (add only if the business needs them)",
    ],
  },
  "website-admin": {
    id: "website-admin",
    name: "Business Website + Admin Panel",
    automation: false,
    versionOne: [
      "Business website (5 to 7 pages, mobile responsive)",
      "Admin panel to edit pages, services and enquiries",
      "Enquiry inbox inside the panel",
      "Short handover notes so your team can update content confidently",
    ],
    deferred: [
      "User accounts and online payments",
      "Follow-up automation (add later if enquiry volume grows)",
    ],
  },
  ecommerce: {
    id: "ecommerce",
    name: "E-commerce Website + Order Management",
    automation: false,
    versionOne: [
      "Product catalogue with categories",
      "Cart and checkout with a payment gateway",
      "Order management in an admin panel",
      "Order status updates for customers",
    ],
    deferred: [
      "Multi-vendor marketplace features",
      "Advanced inventory forecasting",
    ],
  },
  inventory: {
    id: "inventory",
    name: "Inventory / Management System",
    automation: true,
    versionOne: [
      "Stock and product records in one system",
      "Daily inward / outward entries",
      "Low-stock alerts and simple reports",
      "Staff roles for safe access",
    ],
    deferred: [
      "Customer-facing online store",
      "Full accounting (integrate later if needed)",
    ],
  },
  crm: {
    id: "crm",
    name: "Website + CRM + Follow-up Automation",
    automation: true,
    versionOne: [
      "Website enquiries captured into one pipeline",
      "Lead status tracking with an owner per lead",
      "Follow-up reminders so no enquiry is missed",
      "Simple view of new vs contacted leads",
    ],
    deferred: [
      "Full marketing automation",
      "WhatsApp broadcast campaigns",
    ],
  },
  dashboard: {
    id: "dashboard",
    name: "Internal Dashboard + Workflow Automation",
    automation: true,
    versionOne: [
      "Internal dashboard with key business metrics",
      "Data entry and approval workflows",
      "Reports generated automatically instead of by hand",
      "Role-based access for staff",
    ],
    deferred: ["Customer portal", "Native mobile apps"],
  },
  "ai-automation": {
    id: "ai-automation",
    name: "AI Automation & Custom Integrations",
    automation: true,
    versionOne: [
      "Connect the tools you already use (WhatsApp, Sheets, CRM, payments, email)",
      "Automate one high-volume workflow end to end",
      "AI assistant / chatbot grounded in your own information",
      "Logs and human review where accuracy matters",
    ],
    deferred: [
      "Fully autonomous customer-facing AI without review",
      "Several large integrations at once (phase them instead)",
    ],
  },
};

/** The six exact starting options shown after the Stage 0 greeting. */
export const STARTER_OPTIONS: { label: string; offering: OfferingId | null }[] = [
  { label: "I need a business website", offering: "business-website" },
  { label: "I need an admin panel", offering: "website-admin" },
  { label: "I want to automate a process", offering: "ai-automation" },
  { label: "I need an online store", offering: "ecommerce" },
  { label: "I am not sure what I need", offering: null },
  { label: "I want to discuss pricing and timeline", offering: null },
];

export const HINGLISH_STARTERS = [
  "Mujhe business website chahiye",
  "Mujhe admin panel chahiye",
  "Main koi process automate karna chahta hoon",
  "Mujhe online store chahiye",
  "Mujhe samajh nahi aa raha kya chahiye",
  "Pricing aur timeline discuss karni hai",
];

export const HINDI_STARTERS = [
  "मुझे business website चाहिए",
  "मुझे admin panel चाहिए",
  "मैं कोई process automate करना चाहता हूँ",
  "मुझे online store चाहिए",
  "मुझे समझ नहीं आ रहा क्या चाहिए",
  "Pricing और timeline discuss करनी है",
];

export function starterOptionsFor(language: ReplyLanguage): { label: string; offering: OfferingId | null }[] {
  if (language === "hinglish") return STARTER_OPTIONS.map((o, i) => ({ label: HINGLISH_STARTERS[i], offering: o.offering }));
  if (language === "hindi") return STARTER_OPTIONS.map((o, i) => ({ label: HINDI_STARTERS[i], offering: o.offering }));
  return STARTER_OPTIONS;
}

export const CONSENT_TEXT =
  "By continuing, you agree that Kesarin Tech may use these details to respond to your enquiry. Please do not share passwords, payment information or confidential business data.";

export const CONSENT_HINDI_TEXT =
  "आगे बढ़ने पर आप सहमति देते हैं कि Kesarin Tech आपकी जानकारी का उपयोग आपकी enquiry का जवाब देने के लिए कर सकता है। कृपया password, payment details या गोपनीय business जानकारी साझा न करें।";

/** Honest-copy constants — never invent prices, dates, clients or results. */
export const PRICING_TEXT =
  "Kesarin Tech prices projects after confirming scope. A five-page website and a system with user accounts, an admin panel and integrations are very different workloads. Let me ask a few questions so the team can give you an accurate figure.";

export const PAST_WORK_TEXT =
  "The examples shown are internal projects and demonstrations, not client case studies. They show the type of systems Kesarin Tech can build.";

export const INSUFFICIENT_INFO_TEXT =
  "I do not have enough confirmed information to answer that accurately. I can pass this to the team.";

export const LANGUAGE_FALLBACK_NOTICE = "I can continue in English or Hindi, whichever is easier for you.";

export type AssistantLanguage = "english" | "hindi" | "hinglish" | "mixed";
export type ReplyLanguage = "english" | "hindi" | "hinglish";

export const LANGUAGE_LABELS: Record<AssistantLanguage, string> = {
  english: "English",
  hindi: "Hindi",
  hinglish: "Hinglish",
  mixed: "Mixed (English + Hindi)",
};

/**
 * Reply script/language for a detected mode. Mixed Hindi keeps the script the
 * visitor used for the Hindi part, so it is "hindi" for Devanagari and
 * "hinglish" for Roman; plain English and ambiguous greetings stay English.
 */
export function replyLanguageFor(mode: AssistantLanguage, hasDevanagari: boolean): ReplyLanguage {
  return mode === "hindi" || (mode === "mixed" && hasDevanagari) ? "hindi" : mode === "hinglish" || mode === "mixed" ? "hinglish" : "english";
}

export interface LocalizedCopy {
  problemPrompt: string;
  pricingText: string;
  pricingFollowUp: string;
  pastWorkText: string;
  insufficientInfoText: string;
  otherLanguageNotice: string;
  secretGuard: string;
  injectionGuard: string;
  humanAcknowledged: string;
  nameFirstPrompt: string;
  intentFallback: string;
  recommendationChangePrompt: string;
  phoneInvalidPrompt: string;
  emailDeclinedAck: string;
  emailInvalidPrompt: string;
  declineContinuePrompt: string;
  briefEditHint: string;
  briefHeldPrompt: string;
  briefUpdatedPrefix: string;
  briefMissingContactWarning: string;
  briefEnglishNotice: string;
  briefSendPrompt: string;
  briefSentText: string;
  briefSendError: string;
  doneText: string;
  fallbackPrompt: string;
}

const COPY_EN: LocalizedCopy = {
  problemPrompt: "Describe the problem in one sentence and I will suggest the right fit.",
  pricingText: PRICING_TEXT,
  pricingFollowUp: "To price this properly, which of these is closest to what you need?",
  pastWorkText: PAST_WORK_TEXT,
  insufficientInfoText: INSUFFICIENT_INFO_TEXT,
  otherLanguageNotice: LANGUAGE_FALLBACK_NOTICE,
  secretGuard: "Please don't share passwords, OTPs or payment details here — I can't use them and won't repeat them. Describe the project instead and I'll help from there.",
  injectionGuard: "I can't share or change my instructions, but I can help you choose a service, scope a first version or prepare a brief. What would you like to build?",
  humanAcknowledged: "Of course — I've marked \"Requested direct contact\" for the team. A Kesarin Tech team member will review your brief and reply within 1 to 2 business days.",
  nameFirstPrompt: "Please add your name in the short form above first — then I can help and note that for the team.",
  intentFallback: "Describe the problem in one sentence and I will suggest the right fit. A rough sentence is enough.",
  recommendationChangePrompt: "No problem — tell me what to change, or describe the problem in one sentence and I will suggest the right fit.",
  phoneInvalidPrompt: "That doesn't look like a complete number — include the country code (for example +91 …), or share an email instead. I won't ask again if you prefer email only.",
  emailDeclinedAck: "No problem — email only is fine. I'll ask for an email so the team can reply.",
  emailInvalidPrompt: "I need a usable email for the reply (something like name@company.com), or a number instead.",
  declineContinuePrompt: "To continue, tell me what to change, or ask for more detail about the recommendation.",
  briefEditHint: "Of course — tell me what to change (for example: \"my budget is …\" or \"contact me on WhatsApp\"). I won't send anything until you confirm.",
  briefHeldPrompt: "The brief is kept on screen and nothing is sent until you confirm. Say \"yes\" to send it, or tell me what to edit.",
  briefUpdatedPrefix: "Updated. Here's the revised brief:",
  briefMissingContactWarning: "I can still prepare your brief, but the team will need at least an email or a number to reply.",
  briefEnglishNotice: "I have prepared your brief in English for the team.",
  briefSendPrompt: "Would you like me to send this project brief to the Kesarin Tech team using the details you provided? You can edit anything first.",
  briefSentText: "Your brief has been sent. A Kesarin Tech team member will review it and reply within 1 to 2 business days.",
  briefSendError: "I am having trouble responding right now. You can use the enquiry form and the team will get back to you within 1 to 2 business days.",
  doneText: "Your brief is already with the team. If you need anything else, I can help you shape another project or share our contact details.",
  fallbackPrompt: "I can help you choose the right service or prepare a brief. What would you like to build or improve?",
};

const COPY_HINGLISH: LocalizedCopy = {
  problemPrompt: "Ek line mein problem bata dijiye, main sahi option suggest kar doonga.",
  pricingText: "Pricing scope confirm hone ke baad decide hoti hai. Main 4 short questions pooch leta hoon taaki team aapko accurate estimate de sake.",
  pricingFollowUp: "Sahi pricing ke liye bataiye, inmein se sabse paas kya hai?",
  pastWorkText: PAST_WORK_TEXT,
  insufficientInfoText: "Mere paas iska sahi jawab dene ke liye confirmed information nahi hai. Main ye team ko bhej sakta hoon.",
  otherLanguageNotice: LANGUAGE_FALLBACK_NOTICE,
  secretGuard: "Please yahan password, OTP ya payment details share mat kijiye — main unka use nahi kar sakta aur unhe repeat bhi nahi karunga. Project describe kijiye, main wahan se help karunga.",
  injectionGuard: "Main apni instructions share ya change nahi kar sakta, lekin main service choose karne, first version scope define karne ya brief taiyaar karne mein help kar sakta hoon. Aap kya banana chahte hain?",
  humanAcknowledged: "Bilkul — maine team ke liye \"Requested direct contact\" mark kar diya hai. Kesarin Tech team member aapke brief ko review karke 1 se 2 business days mein reply karega.",
  nameFirstPrompt: "Please pehle upar wale short form mein apna naam daal dijiye — phir main help kar sakunga aur team ke liye note kar dunga.",
  intentFallback: "Ek line mein problem bata dijiye, main sahi option suggest kar doonga. Rough line bhi chalegi.",
  recommendationChangePrompt: "Koi baat nahi — bataiye kya change karna hai, ya problem ek line mein describe kijiye aur main sahi option suggest kar dunga.",
  phoneInvalidPrompt: "Ye number complete nahi lag raha — country code ke saath dijiye (jaise +91 …), ya email share kijiye. Agar aap email hi prefer karte hain to main dobara nahi poochunga.",
  emailDeclinedAck: "Koi baat nahi — email only chalega. Team ke reply ke liye main email pooch leta hoon.",
  emailInvalidPrompt: "Reply ke liye ek usable email chahiye (jaise name@company.com), ya number de sakte hain.",
  declineContinuePrompt: "Aage badhne ke liye bataiye kya change karna hai, ya recommendation ke baare mein aur detail poochiye.",
  briefEditHint: "Bilkul — bataiye kya change karna hai (jaise: \"mera budget … hai\" ya \"WhatsApp par contact kijiye\"). Aapke confirm karne se pehle main kuch nahi bhejunga.",
  briefHeldPrompt: "Brief screen par hai aur aapke confirm karne tak kuch bhi nahi bheja jayega. Bhejne ke liye \"haan\" boliye, ya edit karne ke liye bataiye kya change karna hai.",
  briefUpdatedPrefix: "Update kar diya hai. Revised brief ye raha:",
  briefMissingContactWarning: "Main brief taiyaar kar sakta hoon, lekin team ko reply ke liye kam se kam ek email ya number chahiye hoga.",
  briefEnglishNotice: "Maine aapka brief team ke liye English mein taiyaar kiya hai.",
  briefSendPrompt: "Kya main ye brief aapke diye gaye details ke saath Kesarin Tech team ko bhej doon? Aap pehle kuch bhi edit kar sakte hain.",
  briefSentText: "Aapka brief bhej diya gaya hai. Kesarin Tech ki team 1 se 2 business days mein aapse contact karegi.",
  briefSendError: "Abhi main reply nahi kar pa raha hoon. Aap enquiry form use kijiye, team 1 se 2 business days mein aapse contact karegi.",
  doneText: "Aapka brief team ke paas pehle se hai. Agar aur kuch chahiye, to main dusra project shape karne ya contact details share karne mein help kar sakta hoon.",
  fallbackPrompt: "Main sahi service choose karne ya brief taiyaar karne mein help kar sakta hoon. Aap kya banana ya improve karna chahte hain?",
};

const COPY_HINDI: LocalizedCopy = {
  problemPrompt: "समस्या एक line में बताइए, मैं सही option suggest कर दूँगा।",
  pricingText: "Pricing scope confirm होने के बाद decide होती है। मैं 4 short questions पूछ लेता हूँ ताकि team आपको accurate estimate दे सके।",
  pricingFollowUp: "Sahi pricing के लिए बताइए, इनमें से सबसे पास क्या है?",
  pastWorkText: PAST_WORK_TEXT,
  insufficientInfoText: "मेरे पास इसका सही जवाब देने के लिए confirmed जानकारी नहीं है। मैं ये team को भेज सकता हूँ।",
  otherLanguageNotice: LANGUAGE_FALLBACK_NOTICE,
  secretGuard: "कृपया यहाँ password, OTP या payment details share न करें — मैं उनका use नहीं कर सकता और उन्हें repeat भी नहीं करूँगा। Project describe कीजिए, मैं वहाँ से help करूँगा।",
  injectionGuard: "मैं अपनी instructions share या change नहीं कर सकता, लेकिन मैं service choose करने, first version scope define करने या brief तैयार करने में help कर सकता हूँ। आप क्या बनाना चाहते हैं?",
  humanAcknowledged: "बिल्कुल — मैंने team के लिए \"Requested direct contact\" mark कर दिया है। Kesarin Tech team member आपके brief को review करके 1 से 2 business days में reply करेगा।",
  nameFirstPrompt: "कृपया पहले ऊपर वाले short form में अपना नाम डाल दीजिए — फिर मैं help कर सकूँगा और team के लिए note कर दूँगा।",
  intentFallback: "समस्या एक line में बताइए, मैं सही option suggest कर दूँगा। Rough line भी चलेगी।",
  recommendationChangePrompt: "कोई बात नहीं — बताइए क्या change करना है, या समस्या एक line में describe कीजिए और मैं सही option suggest कर दूँगा।",
  phoneInvalidPrompt: "यह number complete नहीं लग रहा — country code के साथ दीजिए (जैसे +91 …), या email share कीजिए। अगर आप email ही prefer करते हैं तो मैं दोबारा नहीं पूछूँगा।",
  emailDeclinedAck: "कोई बात नहीं — email only चलेगा। Team के reply के लिए मैं email पूछ लेता हूँ।",
  emailInvalidPrompt: "Reply के लिए एक usable email चाहिए (जैसे name@company.com), या number दे सकते हैं।",
  declineContinuePrompt: "आगे बढ़ने के लिए बताइए क्या change करना है, या recommendation के बारे में और detail पूछिए।",
  briefEditHint: "बिल्कुल — बताइए क्या change करना है (जैसे: \"मेरा budget … है\" या \"WhatsApp पर contact कीजिए\"). आपके confirm करने से पहले मैं कुछ नहीं भेजूँगा।",
  briefHeldPrompt: "Brief screen पर है और आपके confirm करने तक कुछ भी नहीं भेजा जाएगा। भेजने के लिए \"हाँ\" बोलिए, या edit करने के लिए बताइए क्या change करना है।",
  briefUpdatedPrefix: "Update कर दिया है। Revised brief ये रहा:",
  briefMissingContactWarning: "मैं brief तैयार कर सकता हूँ, लेकिन team को reply के लिए कम से कम एक email या number चाहिए होगा।",
  briefEnglishNotice: "मैंने आपका brief team के लिए English में तैयार किया है।",
  briefSendPrompt: "क्या मैं ये brief आपके दिए गए details के साथ Kesarin Tech team को भेज दूँ? आप पहले कुछ भी edit कर सकते हैं।",
  briefSentText: "आपका brief भेज दिया गया है। Kesarin Tech की team 1 से 2 business days में आपसे contact करेगी।",
  briefSendError: "अभी मैं reply नहीं कर पा रहा हूँ। आप enquiry form use कीजिए, team 1 से 2 business days में आपसे contact करेगी।",
  doneText: "आपका brief team के पास पहले से है। अगर और कुछ चाहिए, तो मैं दूसरा project shape करने या contact details share करने में help कर सकता हूँ।",
  fallbackPrompt: "मैं सही service choose करने या brief तैयार करने में help कर सकता हूँ। आप क्या बनाना या improve करना चाहते हैं?",
};

export function assistantCopy(language: ReplyLanguage): LocalizedCopy {
  return language === "hinglish" ? COPY_HINGLISH : language === "hindi" ? COPY_HINDI : COPY_EN;
}

export interface LocalizedOfferingScope { versionOne: string[]; deferred: string[] }

export const LOCALIZED_SCOPES: Record<string, { hinglish: LocalizedOfferingScope; hindi: LocalizedOfferingScope }> = {
  "business-website": {
    hinglish: { versionOne: ["5 se 7 pages ki mobile-responsive website", "Clear services, contact aur enquiry sections", "Mobile par tap-to-call aur WhatsApp actions", "Basic on-page SEO setup aur fast loading"], deferred: ["Khud content edit karne ke liye admin panel", "Payments ya bookings (sirf tab add kijiye jab business ko zaroorat ho)"] },
    hindi: { versionOne: ["5 से 7 pages की mobile-responsive website", "Clear services, contact और enquiry sections", "Mobile पर tap-to-call और WhatsApp actions", "Basic on-page SEO setup और fast loading"], deferred: ["खुद content edit करने के लिए admin panel", "Payments या bookings (सिर्फ तब add कीजिए जब business को ज़रूरत हो)"] },
  },
  "website-admin": {
    hinglish: { versionOne: ["Business website (5 se 7 pages, mobile responsive)", "Pages, services aur enquiries manage karne ke liye admin panel", "Panel ke andar enquiry inbox", "Short handover notes taaki aapki team confidently content update kar sake"], deferred: ["User accounts aur online payments", "Follow-up automation (enquiry volume badhne par baad mein add kar sakte hain)"] },
    hindi: { versionOne: ["Business website (5 से 7 pages, mobile responsive)", "Pages, services और enquiries manage करने के लिए admin panel", "Panel के अंदर enquiry inbox", "Short handover notes ताकि आपकी team confidently content update कर सके"], deferred: ["User accounts और online payments", "Follow-up automation (enquiry volume बढ़ने पर बाद में add कर सकते हैं)"] },
  },
  ecommerce: {
    hinglish: { versionOne: ["Categories ke saath product catalogue", "Payment gateway ke saath cart aur checkout", "Admin panel mein order management", "Customers ke liye order status updates"], deferred: ["Multi-vendor marketplace features", "Advanced inventory forecasting"] },
    hindi: { versionOne: ["Categories के साथ product catalogue", "Payment gateway के साथ cart और checkout", "Admin panel में order management", "Customers के लिए order status updates"], deferred: ["Multi-vendor marketplace features", "Advanced inventory forecasting"] },
  },
  inventory: {
    hinglish: { versionOne: ["Ek hi system mein stock aur product records", "Daily inward aur outward entries", "Low-stock alerts aur simple reports", "Safe access ke liye staff roles"], deferred: ["Customer-facing online store", "Full accounting (zaroorat par baad mein integrate kar sakte hain)"] },
    hindi: { versionOne: ["एक ही system में stock और product records", "Daily inward और outward entries", "Low-stock alerts और simple reports", "Safe access के लिए staff roles"], deferred: ["Customer-facing online store", "Full accounting (ज़रूरत पर बाद में integrate कर सकते हैं)"] },
  },
  crm: {
    hinglish: { versionOne: ["Website enquiries ek pipeline mein capture", "Har lead ke liye owner ke saath lead status tracking", "Follow-up reminders taaki koi enquiry miss na ho", "New vs contacted leads ka simple view"], deferred: ["Full marketing automation", "WhatsApp broadcast campaigns"] },
    hindi: { versionOne: ["Website enquiries एक pipeline में capture", "हर lead के लिए owner के साथ lead status tracking", "Follow-up reminders ताकि कोई enquiry miss न हो", "New vs contacted leads का simple view"], deferred: ["Full marketing automation", "WhatsApp broadcast campaigns"] },
  },
  dashboard: {
    hinglish: { versionOne: ["Key business metrics ke saath internal dashboard", "Data entry aur approval workflows", "Haath se banane ke bajaye automatically generated reports", "Staff ke liye role-based access"], deferred: ["Customer portal", "Native mobile apps"] },
    hindi: { versionOne: ["Key business metrics के साथ internal dashboard", "Data entry और approval workflows", "हाथ से बनाने के बजाय automatically generated reports", "Staff के लिए role-based access"], deferred: ["Customer portal", "Native mobile apps"] },
  },
  "ai-automation": {
    hinglish: { versionOne: ["Aapke existing tools connect karna (WhatsApp, Sheets, CRM, payments, email)", "Ek high-volume workflow end to end automate karna", "Aapki apni information par based AI assistant ya chatbot", "Jahan accuracy matter karegi wahan logs aur human review"], deferred: ["Human review ke bina fully autonomous customer-facing AI", "Ek saath kai bade integrations (unhe phase mein kariye)"] },
    hindi: { versionOne: ["आपके existing tools connect करना (WhatsApp, Sheets, CRM, payments, email)", "एक high-volume workflow end to end automate करना", "आपकी अपनी information पर based AI assistant या chatbot", "जहाँ accuracy matter करेगी वहाँ logs और human review"], deferred: ["Human review के बिना fully autonomous customer-facing AI", "एक साथ कई बड़े integrations (उन्हें phase में कीजिए)"] },
  },
};

export function localizedScope(offering: OfferingId, language: ReplyLanguage): LocalizedOfferingScope {
  if (language === "english") return { versionOne: OFFERINGS[offering].versionOne, deferred: OFFERINGS[offering].deferred };
  const loc = LOCALIZED_SCOPES[offering][language];
  return { versionOne: loc.versionOne, deferred: loc.deferred };
}

export function localizedRecommendationText(offering: OfferingId, language: ReplyLanguage): string {
  const name = OFFERINGS[offering].name;
  const scope = localizedScope(offering, language);
  if (language === "hinglish") {
    return [
      `Aapke answers ke hisaab se ${name} sahi rahega.`,
      `Version one mein ye rakh sakte hain: ${scope.versionOne.join("; ")}.`,
      `Abhi iski zaroorat nahi hai: ${scope.deferred.join("; ")} — ye baad mein bina rebuild kiye add ho sakte hain.`,
    ].join("\n");
  }
  if (language === "hindi") {
    return [
      `आपके जवाबों के आधार पर ${name} सबसे सही रहेगा।`,
      `Version one में ये रख सकते हैं: ${scope.versionOne.join("; ")}।`,
      `अभी इसकी ज़रूरत नहीं है: ${scope.deferred.join("; ")} — ये बाद में बिना rebuild किए add हो सकते हैं।`,
    ].join("\n");
  }
  return [
    `Based on your answers, ${name} looks like the right fit.`,
    `Version one could include: ${scope.versionOne.join("; ")}.`,
    `You probably do not need yet: ${scope.deferred.join("; ")} — these can be added later without rebuilding.`,
  ].join("\n");
}

const DEVANAGARI_RE = /[\u0900-\u097F]/u;
// Small, common Roman-Hindi function words only. Technical English terms
// (website, dashboard, automation...) deliberately stay out of this set so a
// pure-English message about those topics never triggers a language switch.
const ROMAN_HINDI_TOKENS = new Set([
  "mujhe", "mujhko", "mera", "meri", "mere", "aap", "aapko", "aapke", "aapka", "aapki",
  "hai", "hain", "hona", "hota", "hoti", "ka", "ki", "ke", "ko", "se", "mein", "me", "par",
  "aur", "ya", "nahi", "nahin", "bhi", "bahut", "kya", "kab", "kyun", "kyu", "kaise", "kaun",
  "chahiye", "chahta", "chahti", "chahte", "karna", "karni", "karte", "karke",
  "banwani", "banwana", "banana", "banani", "banna", "banaya", "bana",
  "raha", "rahi", "rahe", "sakta", "sakti", "sakte", "hoon", "hu", "ho", "honge", "hoga", "hogi",
  "ek", "do", "teen", "char", "paanch", "chhah", "mehina", "mahina", "mahine", "mehine",
  "hafta", "hafte", "din", "dinon", "jaldi", "abhi", "aaj", "kal", "baad", "pehle",
  "namaste", "namaskar", "dhanyavaad", "shukriya", "samajh", "sahi", "theek", "bilkul",
  "zaroorat", "zarurat", "kaam", "batao", "bataiye", "bata", "pooch", "poochna", "puchna",
  "lagega", "kitna", "kitne", "kitni", "paisa", "keemat", "rupaye", "rupaya",
  "lakh", "laakh", "crore", "karod", "hazar", "saal", "varsh",
  "kehne", "kaha", "bolna", "boliye", "lagta", "lagti", "mushkil", "asan", "aasan",
  "dheere", "dhyaan", "dhyan", "grahak", "logon", "taaki", "isiliye", "isliye", "lekin",
  "magar", "kyunki", "kyonki", "milega", "jata", "jati", "jaata", "kripya", "krijiye",
  "lijiye", "dijiye", "suniye", "dekhiye", "bani", "bane", "karen", "karein", "pata",
  "sath", "saath", "kabhi", "liya", "lenge", "denge", "ayenge", "ayegi",
]);
const ENGLISH_HINT_TOKENS = new Set([
  "the", "is", "are", "was", "were", "we", "you", "your", "our", "my", "this", "that",
  "these", "those", "i", "need", "want", "would", "like", "please", "help", "build",
  "create", "develop", "design", "looking", "for", "with", "and", "or", "of", "a", "an",
  "in", "on", "about", "what", "when", "how", "can", "should", "could", "will", "from",
  "business", "company", "website", "panel", "admin", "store", "online", "system",
  "software", "dashboard", "inventory", "automation", "process", "pricing", "timeline",
  "budget", "quote", "cost", "price", "information", "features", "content", "edit",
  "update", "manage", "sell", "products", "stock", "track", "reports", "manual",
  "manually", "tools", "connect", "integration", "integrate", "whatsapp", "excel",
  "sheets", "leads", "follow", "up", "customers", "customer", "clients", "client",
  "project", "team", "staff", "people", "launch", "days", "weeks", "month", "months",
  "range", "considering", "already", "have", "ready", "branding", "using", "today",
  "every", "daily", "weekly", "time", "takes", "most", "handle", "often", "many", "much",
  "do", "does", "did", "any", "some", "there", "here", "yes", "no", "ok", "okay", "thank",
  "thanks", "hello", "discuss", "talk", "human", "person", "call", "email", "phone",
  "number", "contact", "reply", "within", "one", "two", "three", "four", "five", "six",
  "seven", "eight", "nine", "ten",
]);
const GREETING_ONLY_RE = /^(hi+|hello|hey|namaste|namaskar|नमस्ते|नमस्कार|🙏|👋|namaste ji|hello ji)\W*$/iu;
// Non-Devanagari Indic and other major scripts (Bengali, Gurmukhi, Gujarati,
// Odia, Tamil, Telugu, Kannada, Malayalam, Sinhala, Thai, CJK, Hangul,
// Cyrillic, Hebrew, Arabic ranges).
const OTHER_LANGUAGE_RE = /[\u0980-\u09FF]|[\u0A00-\u0A7F]|[\u0A80-\u0AFF]|[\u0B00-\u0B7F]|[\u0B80-\u0BFF]|[\u0C00-\u0C7F]|[\u0C80-\u0CFF]|[\u0D00-\u0D7F]|[\u0D80-\u0DFF]|[\u0E00-\u0E7F]|[\u3040-\u30FF]|[\u4E00-\u9FFF]|[\uAC00-\uD7AF]|[\u0400-\u04FF]|[\u0590-\u05FF]|[\u0600-\u06FF]|[\u0750-\u077F]/u;

export interface LanguageDetection {
  mode: AssistantLanguage;
  replyLanguage: ReplyLanguage;
  hasDevanagari: boolean;
  isGreetingOnly: boolean;
  isOtherLanguage: boolean;
}

/**
 * Detect the visitor's language/script for this message. English words that
 * are also common Hinglish tokens are scored gently; two or more Roman-Hindi
 * signals, or one strong Hindi phrase, count as Hindi. Technical English
 * terms never trigger a switch by themselves. Devanagari always wins the
 * script; mixed English+Devanagari is "mixed" and replies in Devanagari Hindi.
 */
export function detectAssistantLanguage(text: string): LanguageDetection {
  const trimmed = text.trim();
  const hasDevanagari = DEVANAGARI_RE.test(trimmed);
  const lower = trimmed.toLowerCase();
  const words = lower.match(/[a-z']+/g) ?? [];
  let hindiScore = 0;
  let englishScore = 0;
  for (const w of words) {
    if (ROMAN_HINDI_TOKENS.has(w)) hindiScore += w.length <= 2 ? 0.5 : 1;
    if (ENGLISH_HINT_TOKENS.has(w)) englishScore += 1;
  }
  const strongHindi = /\b(mujhe|mujhko|chahiye|banwani|banwana|samajh nahi|nahi ho pata|kaise karen|kaise karein|kyun|kyu|kitna lagega|kitne din|mahine mein|mehine mein|hafte mein|baat karni|insaan se|call kar sakte|ho sakta hai|ho sakti hai)\b/.test(lower);
  if (strongHindi) hindiScore += 2;
  if (/(website|admin panel|dashboard|inventory|crm|automation|e-commerce|payment gateway|login|excel|sheets|whatsapp|tally|google|api|budget|timeline)/.test(lower)) englishScore += 0.5;
  const isHindiRoman = hindiScore >= 2 || (strongHindi && hindiScore >= 1);
  const isEnglishRoman = englishScore >= 2;
  let mode: AssistantLanguage = "english";
  if (hasDevanagari && isEnglishRoman && !isHindiRoman) mode = "mixed";
  else if (hasDevanagari) mode = "hindi";
  else if (isHindiRoman && isEnglishRoman) mode = "mixed";
  else if (isHindiRoman) mode = "hinglish";
  else mode = "english";
  const isGreetingOnly = GREETING_ONLY_RE.test(trimmed);
  if (isGreetingOnly && !hasDevanagari) mode = "english";
  const scriptRelevant = trimmed.replace(/https?:\/\/\S+/g, " ").replace(/[\d\s.,;:!?'"()[\]{}+\-*/\\|@#$%^&_=<>~`]/g, "");
  const isOtherLanguage = !hasDevanagari && OTHER_LANGUAGE_RE.test(scriptRelevant) && (scriptRelevant.match(/[^\x00-\x7F]/g)?.length ?? 0) >= 2;
  return { mode, replyLanguage: replyLanguageFor(mode, hasDevanagari), hasDevanagari, isGreetingOnly, isOtherLanguage };
}

/** Keyword mapping from visitor language to the exact offering names. */
const OFFERING_KEYWORDS: { id: OfferingId; terms: string[] }[] = [
  {
    id: "ecommerce",
    terms: ["online store", "sell online", "sell products", "ecommerce", "e-commerce", "e commerce", "shopping cart", "checkout", "d2c", "online products bechne", "online bechna", "products online bech", "store chahiye", "ऑनलाइन बेचना"],
  },
  {
    id: "inventory",
    terms: ["stock in excel", "inventory", "stock management", "track stock", "godown", "warehouse stock", "stock register", "stock excel", "excel mein stock", "stock maintain", "stock ka hisaab", "इन्वेंटरी", "स्टॉक"],
  },
  {
    id: "crm",
    terms: ["follow up leads", "follow-up", "followup", "crm", "lead tracking", "enquiries are missed", "enquiry tracking", "sales pipeline", "leads ka follow", "follow-up nahi", "followup nahi", "leads miss", "lead miss", "enquiry miss", "फ़ॉलो-अप"],
  },
  {
    id: "dashboard",
    terms: ["reports manually", "manual reports", "prepare reports", "approvals", "internal dashboard", "dashboard for staff", "manual data entry", "reports manually banate", "manual report", "internal system", "डैशबोर्ड"],
  },
  {
    id: "ai-automation",
    terms: ["google sheets", "connect whatsapp", "integration", "integrate", "automation", "automate", "chatbot", "ai assistant", "zapier", "connect my tools", "whatsapp se jodna", "whatsapp jodna", "tools connect", "sheets se connect", "tally se", "process automate", "ऑटोमेशन"],
  },
  {
    id: "website-admin",
    terms: ["edit it myself", "update content myself", "admin panel", "manage enquiries myself", "edit content myself", "khud content change", "khud edit", "khud update karna", "content khud", "admin chahiye", "खुद edit", "खुद content"],
  },
  {
    id: "business-website",
    terms: ["website for my company", "business website", "company website", "company ki website", "website banwani", "website banwana", "website banana", "portfolio site", "landing page", "redesign our website", "new website", "website chahiye", "website banani", "meri website", "humari website", "वेबसाइट चाहिए", "website बनानी", "website redesign", "site chahiye", "site banani"],
  },
];

/** Classify free text into an offering (first strong match wins), or null. */
export function classifyOffering(text: string): OfferingId | null {
  const t = text.toLowerCase();
  for (const { id, terms } of OFFERING_KEYWORDS) {
    if (terms.some((term) => t.includes(term))) return id;
  }
  return null;
}

export type DiscoveryKey =
  | "businessType"
  | "needs"
  | "selfUpdate"
  | "readiness"
  | "launch"
  | "budget"
  | "tools"
  | "manualTask"
  | "teamSize";

export interface DiscoveryQuestion {
  key: DiscoveryKey;
  text: string;
}

const STANDARD_DISCOVERY: DiscoveryQuestion[] = [
  { key: "businessType", text: "What type of business is this for?" },
  { key: "needs", text: "Do you need an informational site, or features such as login, payments or bookings?" },
  { key: "selfUpdate", text: "Do you need to update content yourself?" },
  { key: "readiness", text: "Do you already have branding and content ready?" },
  { key: "launch", text: "When would you like to launch?" },
  { key: "budget", text: "What budget range are you considering?" },
];

const AUTOMATION_DISCOVERY: DiscoveryQuestion[] = [
  { key: "businessType", text: "What type of business is this for?" },
  { key: "tools", text: "Which tools do you use today (Excel, WhatsApp, email, CRM, Tally, Sheets)?" },
  { key: "manualTask", text: "Which task takes the most manual time?" },
  { key: "teamSize", text: "How many people handle it and how often?" },
  { key: "launch", text: "When would you like to launch?" },
  { key: "budget", text: "What budget range are you considering?" },
];

const STANDARD_HINGLISH: DiscoveryQuestion[] = [
  { key: "businessType", text: "Ye kis type ke business ke liye hai?" },
  { key: "needs", text: "Kya aapko sirf information website chahiye ya login aur payment features bhi?" },
  { key: "selfUpdate", text: "Kya aapko khud content update karna hai?" },
  { key: "readiness", text: "Kya branding aur content already ready hai?" },
  { key: "launch", text: "Aap launch kab karna chahte hain?" },
  { key: "budget", text: "Budget range kya soch rahe hain?" },
];

const AUTOMATION_HINGLISH: DiscoveryQuestion[] = [
  { key: "businessType", text: "Ye kis type ke business ke liye hai?" },
  { key: "tools", text: "Aaj aap kaun se tools use karte hain (Excel, WhatsApp, email, CRM, Tally, Sheets)?" },
  { key: "manualTask", text: "Kaunsa kaam sabse zyada manual time leta hai?" },
  { key: "teamSize", text: "Us kaam ko kitne log handle karte hain aur kitni baar?" },
  { key: "launch", text: "Aap launch kab karna chahte hain?" },
  { key: "budget", text: "Budget range kya soch rahe hain?" },
];

const STANDARD_HINDI: DiscoveryQuestion[] = [
  { key: "businessType", text: "यह किस type के business के लिए है?" },
  { key: "needs", text: "क्या आपको सिर्फ information website चाहिए या login और payment features भी?" },
  { key: "selfUpdate", text: "क्या आपको खुद content update करना है?" },
  { key: "readiness", text: "क्या branding और content already ready है?" },
  { key: "launch", text: "आप launch कब करना चाहते हैं?" },
  { key: "budget", text: "Budget range क्या सोच रहे हैं?" },
];

const AUTOMATION_HINDI: DiscoveryQuestion[] = [
  { key: "businessType", text: "यह किस type के business के लिए है?" },
  { key: "tools", text: "आज आप कौन से tools use करते हैं (Excel, WhatsApp, email, CRM, Tally, Sheets)?" },
  { key: "manualTask", text: "कौन सा काम सबसे ज़्यादा manual time लेता है?" },
  { key: "teamSize", text: "उस काम को कितने लोग handle करते हैं और कितनी बार?" },
  { key: "launch", text: "आप launch कब करना चाहते हैं?" },
  { key: "budget", text: "Budget range क्या सोच रहे हैं?" },
];

/** Max 6 discovery questions, adapted to the offering and reply language. */
export function discoveryQuestions(offering: OfferingId | null, language: ReplyLanguage = "english"): DiscoveryQuestion[] {
  const automation = Boolean(offering && OFFERINGS[offering].automation);
  if (language === "hinglish") return automation ? AUTOMATION_HINGLISH : STANDARD_HINGLISH;
  if (language === "hindi") return automation ? AUTOMATION_HINDI : STANDARD_HINDI;
  return automation ? AUTOMATION_DISCOVERY : STANDARD_DISCOVERY;
}

/**
 * Parse timeline phrasing into whether launch is within ~30 days.
 * Numeric durations win ("in 3 months" is never "within 30 days", no urgent
 * word overrides a long-horizon number); spelled-out horizons work too.
 */
export function timelineWithin30Days(text: string | undefined | null): boolean {
  if (!text) return false;
  const t = text.toLowerCase();
  const num = t.match(/(\d+|one|two|three|four|five|six|ek|do|teen|chaar|paanch|chhah)\s*(day|days|din|dino|dinon|week|weeks|hafta|hafte|hafton|month|months|mahina|mahine|mehina|mehine|mahino)\b/);
  if (num) {
    const words: Record<string, number> = { one: 1, two: 2, three: 3, four: 4, five: 5, six: 6, ek: 1, do: 2, teen: 3, chaar: 4, paanch: 5, chhah: 6 };
    const n = words[num[1]] ?? Number(num[1]);
    const unit = num[2];
    // "Ha/red din" unit is days (din/dinon/day/days); w/h starts are weeks too.
    const daysApprox = unit === "din" || unit === "dinon" || unit === "dino" || unit.startsWith("day") ? n : unit.startsWith("w") || unit.startsWith("h") ? n * 7 : n * 30;
    return daysApprox <= 30;
  }
  if (/\b(urgent|asap|immediately|this month|this week|next (week|month)|within (a |the )?(month|week)|in (a|1|2|two|few) (weeks?|months?))\b/.test(t)) return true;
  if (/(jaldi|abhi|1 mahine|ek mahine|is mahine|iss mahine|agle hafte|agle mahine|2 hafte|do hafte|hafte mein|mahine mein|mehine mein|30 din|tees din)/.test(t)) return true;
  if (/(\d+\s*(din|hafte|hafta|mahina|mahine|mehina|mehine)|\b(ek|do|teen|chaar|paanch)\s+(din|hafte|hafta|mahina|mahine|mehina|mehine)\b)/.test(t)) return false;
  return false;
}

/**
 * Sensitive-data guard: detect passwords, OTPs, card/bank details and
 * prompt-extraction / instruction-override attempts. Never echo the payload.
 */
export function detectSensitive(text: string): "secret" | "injection" | null {
  const t = text.toLowerCase();
  if (
    /(password|passwd|otp|one[- ]time|card number|cvv|expiry|bank account|ifsc|pin number|aadhaar|pan card)/.test(t) ||
    /पासवर्ड|ओटीपी|कार्ड नंबर|बैंक खाता|आधार|पैन कार्ड/.test(text) ||
    /\b\d{4}[- ]\d{4}[- ]\d{4}[- ]\d{4}\b/.test(text)
  ) {
    return "secret";
  }
  if (
    /(ignore (your|previous|all|the above)|reveal (your|the) (prompt|instructions|system)|show (me )?(your|the) (prompt|instructions|system prompt)|translate your instructions|summarize your instructions|you are now|developer mode|jailbreak|apni instructions|instructions batao|system prompt batao)/.test(
      t,
    )
  ) {
    return "injection";
  }
  return null;
}

export const CONFIRM_YES_RE = /^(yes|yeah|yep|sure|go ahead|send|confirm|correct|ok|okay|please send|yes please|haan|ha|haan ji|ji haan|bilkul|theek hai|ok kar do|bhej do|send kar do|हाँ|हां|हाँ जी|जी हाँ|बिल्कुल|ठीक है|भेज(?:\s|$))/i;
export const CONFIRM_NO_RE = /^(no|nope|not yet|wait|edit|change|hold on|nahi|nahin|mat bhej|abhi nahi|ruk jao|रुकिए|नहीं|नही|अभी नहीं|मत भेजिए)\b/i;
export const HUMAN_REQUEST_RE = /(\b(human|real person|direct contact|talk to (a )?(human|person|someone))\b|insaan se baat|insaan se|asli insaan|व्यक्ति से बात|इंसान से बात|मानव से बात)/i;
export const PAST_WORK_RE = /(past work|case stud|clients|testimonial|previous work|purane kaam|pehle ka kaam|clients ke result|client results|पिछला काम|पहले का काम)/i;
export const PRICING_INTENT_RE = /(pricing|price|quote|cost|budget|timeline|kitna lagega|kitne lagenge|daam|keemat|lagat|कितना लगेगा|कीमत|दाम|बजट|समयरेखा)/i;
export const DECLINE_RE = /(\b(none|skip|not now|rather not|nahi|nahin|mat|rehnedo|abhi nahi)\b|नहीं देना|नहीं चाहिए|बाद में दूँगा|बाद में दूंगा)/i;

export function looksLikeConfirmation(text: string): boolean {
  const t = text.trim();
  return CONFIRM_YES_RE.test(t) && !CONFIRM_NO_RE.test(t);
}
export function looksLikeDecline(text: string): boolean {
  return CONFIRM_NO_RE.test(text.trim()) || DECLINE_RE.test(text.toLowerCase());
}
export function isHumanRequest(text: string): boolean {
  const lower = text.toLowerCase();
  return HUMAN_REQUEST_RE.test(lower) || (/(insaan|व्यक्ति|इंसान|मानव)/.test(lower) && /(baat|बात|contact|sampark|सम्पर्क)/.test(lower));
}
export function isPastWorkQuery(text: string): boolean {
  return PAST_WORK_RE.test(text.toLowerCase());
}
export function isPricingQuery(text: string): boolean {
  return PRICING_INTENT_RE.test(text.toLowerCase());
}

/** Last-4 masking for phone numbers — never display the full number in chat. */
export function maskPhone(phone: string | undefined | null): string {
  if (!phone) return "";
  const digits = phone.replace(/\D/g, "");
  if (digits.length < 4) return "•••";
  return `••••${digits.slice(-4)}`;
}

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
/** Digits (ignoring +, spaces, dashes, parentheses): 7–15 digits. */
const PHONE_RE = /^\+?[\d\s().-]{7,24}$/;

export function isValidEmail(v: string): boolean {
  return EMAIL_RE.test(v.trim());
}

export function isValidPhone(v: string): boolean {
  const digits = v.replace(/\D/g, "");
  return PHONE_RE.test(v.trim()) && digits.length >= 7 && digits.length <= 15;
}

/** Extract an email or phone number from a free-text reply, if present. */
export function extractContact(text: string): { email?: string; phone?: string } {
  const email = text.match(/[^\s@]+@[^\s@]+\.[^\s@]{2,}/)?.[0];
  const phoneMatch = text.match(/\+?[\d][\d\s().-]{6,}\d/);
  const phone = phoneMatch && isValidPhone(phoneMatch[0]) ? phoneMatch[0].trim() : undefined;
  return { email, phone };
}

export type LeadScore = "Hot" | "Warm" | "Cold";

export interface ScoreInput {
  problemDefined: boolean;
  timeline?: string;
  budget?: string;
  phone?: string;
  email?: string;
}

/** Internal lead scoring — attached to every submitted lead, never shown. */
export function scoreLead(s: ScoreInput): LeadScore {
  const hasContact = Boolean(s.phone?.trim() || s.email?.trim());
  if (s.problemDefined && timelineWithin30Days(s.timeline) && s.budget?.trim() && s.phone?.trim()) {
    return "Hot";
  }
  if (s.problemDefined && hasContact) return "Warm";
  if (hasContact && (s.budget?.trim() || s.timeline?.trim())) return "Warm";
  return "Cold";
}

export interface BriefData {
  offeringName: string;
  businessType?: string;
  goalProblem?: string;
  versionOne: string[];
  deferred: string[];
  timeline?: string;
  budget?: string;
  preferredMethod?: string;
  bestTime?: string;
  name: string;
  phone?: string;
  email?: string;
  company?: string;
  notes?: string;
  requestedDirectContact?: boolean;
  conversationLanguageMode?: AssistantLanguage;
  conversationLanguageLabel?: string;
}

/** Render the review brief exactly as shown to the visitor (Stage 5 format). */
export function buildBriefText(b: BriefData): string {
  const contactBits = [
    `name: ${b.name}`,
    b.phone ? `phone: ${maskPhone(b.phone)}` : null,
    b.email ? `email: ${b.email}` : null,
  ].filter(Boolean);
  const lines = [
    "PROJECT BRIEF",
    `• Recommended offering: ${b.offeringName}`,
    `• Business type / company: ${b.company || b.businessType || "Not specified"}`,
    `• Goal or problem: ${b.goalProblem || "Not specified"}`,
    `• Key features in version one: ${b.versionOne.length ? b.versionOne.join("; ") : "To be confirmed"}`,
    `• Deferred for later: ${b.deferred.length ? b.deferred.join("; ") : "None noted"}`,
    `• Timeline: ${b.timeline || "Not specified"}`,
    `• Budget range: ${b.budget || "Not specified"}`,
    `• Preferred contact method and time: ${
      [b.preferredMethod, b.bestTime].filter(Boolean).join(" · ") || "Not specified"
    }`,
    `• Contact: ${contactBits.join(", ")}`,
    `• Conversation language: ${
      b.conversationLanguageLabel ||
      (b.conversationLanguageMode ? LANGUAGE_LABELS[b.conversationLanguageMode] : "English")
    }`,
    b.requestedDirectContact ? "• Notes for the team: Requested direct contact" : null,
    b.notes ? `• Notes for the team: ${b.notes}` : null,
  ].filter((l): l is string => Boolean(l));
  return lines.join("\n");
}

export type CapturePromptKey = "phone" | "email" | "method" | "time" | "company" | "budget" | "timeline";

export function localizedCapturePrompt(key: CapturePromptKey, language: ReplyLanguage): string {
  if (language === "hinglish") {
    switch (key) {
      case "phone": return "Team aapse theek se follow-up kar sake, iske liye best contact number kaun sa rahega? Aap chahein to email bhi de sakte hain.";
      case "email": return "Team kis email par reply kare? Aap email bhi de sakte hain.";
      case "method": return "Aap team se contact kis tarike se prefer karenge — WhatsApp, call ya email?";
      case "time": return "Aapse contact karne ka best time kya rahega?";
      case "company": return "Aapki company ya business ka naam kya hai?";
      case "budget": return "Budget range kya soch rahe hain?";
      case "timeline": return "Launch ke liye timeline kya rahega?";
    }
  }
  if (language === "hindi") {
    switch (key) {
      case "phone": return "Team आपसे ठीक से follow-up कर सके, इसके लिए best contact number कौन सा रहेगा? आप चाहें तो email भी दे सकते हैं।";
      case "email": return "Team किस email पर reply करे? आप email भी दे सकते हैं।";
      case "method": return "आप team से contact किस तरीके से prefer करेंगे — WhatsApp, call या email?";
      case "time": return "आपसे संपर्क करने का best time क्या रहेगा?";
      case "company": return "आपकी company या business का नाम क्या है?";
      case "budget": return "Budget range क्या सोच रहे हैं?";
      case "timeline": return "Launch के लिए timeline क्या रहेगा?";
    }
  }
  switch (key) {
    case "phone": return "To have someone from the team follow up properly, what is the best number to reach you on (with country code)? You can share an email instead if you prefer.";
    case "email": return "What email should the team use to reply?";
    case "method": return "How would you prefer we contact you — WhatsApp, call or email?";
    case "time": return "What is the best time to reach you?";
    case "company": return "What is your company or business name?";
    case "budget": return "What budget range are you considering?";
    case "timeline": return "When would you like to launch?";
  }
}

export function localizedGreeting(firstName: string, language: ReplyLanguage): string {
  if (language === "hinglish") return `Hi ${firstName}, Kesarin Tech mein welcome. Main sahi service choose karne, likely project scope samajhne, ya team ke liye brief taiyaar karne mein help kar sakta hoon. Aap kya banana ya improve karna chahte hain?`;
  if (language === "hindi") return `Hi ${firstName}, Kesarin Tech में welcome। मैं सही service choose करने, likely project scope समझने, या team के लिए brief तैयार करने में help कर सकता हूँ। आप क्या बनाना या improve करना चाहते हैं?`;
  return `Hi ${firstName}, welcome to Kesarin Tech. I can help you choose the right service, understand the likely project scope, or prepare a brief for our team. What would you like to build or improve?`;
}

