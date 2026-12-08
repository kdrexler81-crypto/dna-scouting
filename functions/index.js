// functions/index.js
const { onCall, HttpsError } = require("firebase-functions/v2/https");
const { onSchedule } = require("firebase-functions/v2/scheduler");
const { getFirestore } = require("firebase-admin/firestore");
const { getAuth } = require("firebase-admin/auth");
const logger = require("firebase-functions/logger");
const admin = require("firebase-admin");
const Parser = require("rss-parser");
const { defineSecret } = require("firebase-functions/params");
const { GoogleGenAI } = require("@google/genai");
const geminiApiKey = defineSecret("GEMINI_API_KEY");
if (admin.apps.length === 0) {
  admin.initializeApp();
}
const db = admin.firestore();
const parser = new Parser({
  headers: {
    "User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0.0.0 Safari/537.36",
  },
});


exports.importExternalProfile = onCall({ cors: true }, async (request) => {
  const rawUrl = (request.data?.url || "").trim();

  if (!rawUrl || !/^https?:\/\//i.test(rawUrl)) {
    throw new HttpsError("invalid-argument", "Please paste a valid URL starting with https://");
  }

  const imported = {};
  const lowerUrl = rawUrl.toLowerCase();

  // 1. Direct URL pattern matching (works even if a site blocks scraping)
  if (lowerUrl.includes("hudl.com/video/") || lowerUrl.includes("youtube.com/watch") || lowerUrl.includes("youtu.be/")) {
    imported.hudlLink = rawUrl;
  } else if (lowerUrl.includes("twitter.com/") || lowerUrl.includes("x.com/")) {
    imported.twitter = rawUrl;
  } else if (/instagram\.com\/(reel|reels|p)\//i.test(lowerUrl)) {
    imported.instagramReelsUrl = rawUrl;
  } else if (lowerUrl.includes("instagram.com/")) {
    imported.instagram = rawUrl;
  } else if (lowerUrl.includes("tiktok.com/")) {
    imported.tiktok = rawUrl;
  } else if (lowerUrl.includes("youtube.com/@") || lowerUrl.includes("youtube.com/channel/")) {
    imported.youtube = rawUrl;
  }

  // 2. Fetch public HTML & OpenGraph metadata server-side
  try {
    const response = await fetch(rawUrl, {
      headers: {
        "User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0.0.0 Safari/537.36",
        "Accept": "text/html,application/xhtml+xml"
      },
      redirect: "follow",
      signal: AbortSignal.timeout(8000)
    });

    if (response.ok) {
      const html = await response.text();

      const getMeta = (prop) => {
        const match =
          html.match(new RegExp(`<meta[^>]+(?:property|name)=["']${prop}["'][^>]+content=["']([^"']+)["']`, "i")) ||
          html.match(new RegExp(`<meta[^>]+content=["']([^"']+)["'][^>]+(?:property|name)=["']${prop}["']`, "i"));
        return match ? match[1].replace(/&amp;/g, "&").replace(/&#39;/g, "'").replace(/&quot;/g, '"').trim() : "";
      };

      const ogTitle = getMeta("og:title") || (html.match(/<title[^>]*>([^<]+)<\/title>/i)?.[1] || "").trim();
      const ogImage = getMeta("og:image");
      const ogDesc = getMeta("og:description") || getMeta("description");

      // Extract Athlete Name from title (strips "- Hudl", "| MaxPreps", etc.)
      if (ogTitle && !imported.hudlLink) {
        const cleanName = ogTitle
          .replace(/\s*[-|•]\s*(Hudl|MaxPreps|NCSA|SportsRecruits|YouTube|Instagram|X|Twitter).*$/i, "")
          .replace(/'s\s+(Football|Flag Football|Profile|Highlights).*$/i, "")
          .trim();
        if (
          cleanName &&
          cleanName.length >= 3 &&
          cleanName.length <= 50 &&
          !/^(instagram|tiktok|youtube|twitter|x|maxpreps|ncsa|hudl|facebook)$/i.test(cleanName) &&
          !/hudl|login|sign in|instagram|log in|page not found/i.test(cleanName)
        ) {
          imported.name = cleanName;
        }
      }

      // Extract Profile Photo (skip generic site logos)
      if (ogImage && /^https?:\/\//i.test(ogImage) && !/default-avatar|hudl-logo|maxpreps-logo/i.test(ogImage)) {
        imported.avatar = ogImage;
      }

      // Extract Grad Year (e.g., "Class of 2027" or "2028")
      const combinedText = `${ogTitle} ${ogDesc}`;
      const gradMatch = combinedText.match(/\b(202[6-9]|203[0-5])\b/);
      if (gradMatch) {
        imported.gradYear = gradMatch[1];
      }

      // Extract 2-Letter State Code (e.g., ", NJ" or "(NJ)")
      const stateMatch = combinedText.match(/(?:,\s*|\()([A-Z]{2})(?:\)|\s|\.|,|$)/);
      if (stateMatch) {
        imported.state = stateMatch[1];
      }

      // Extract Primary Position
      const posMatch = combinedText.match(/\b(QB|WR|RB|DB|LB|RUSH|RUSHER|ATH)\b/);
      if (posMatch) {
        imported.primaryPos = posMatch[1];
      }

      // If it's a Hudl profile page, grab the first public highlight video URL if present
      if (lowerUrl.includes("hudl.com/profile/") && !imported.hudlLink) {
        const videoMatch = html.match(/https?:\/\/(?:www\.)?hudl\.com\/video\/[a-zA-Z0-9/_-]+/i);
        if (videoMatch) {
          imported.hudlLink = videoMatch[0];
        }
      }
    }
  } catch (err) {
    // If the external site blocks server fetches, still return any direct link fields we matched above
    console.warn("External metadata fetch skipped/blocked:", err.message);
  }

  return {
    imported,
    foundFields: Object.keys(imported)
  };
});
// --- 1. DNA SCORING ENGINE (AGE-SCALED: HIGH SCHOOL vs. MIDDLE SCHOOL/YOUTH) ---
exports.calculateDNAScore = onCall((request) => {
  if (!request.auth) throw new HttpsError('unauthenticated', 'Only authorized coaches can calculate scores.');

  const data = request.data;
  const sprint = Number(data.sprint) || 0;
  const shuttle = Number(data.shuttle) || 0;
  const lDrill = Number(data.lDrill) || 0;
  const mph = Number(data.mph) || 0;
  const broadInches = Number(data.broadInches) || 0;
  const vertical = Number(data.vertical) || 0;
  const catchingPct = Number(data.catchingPct) || 0;
  const throwingPct = Number(data.throwingPct) || 0;
  const flagPullingPct = Number(data.flagPullingPct) || 0;
  const gradYear = Number(data.gradYear) || 0;

  // Auto-detect High School (Grades 9–12) vs. Middle School/Youth (Grades 3–8)
  // For the 2026-27 school year, freshmen are Class of 2030 (HS = 2027–2030, MS = 2031+)
  const now = new Date();
  const hsFreshmanGradYear = now.getMonth() >= 6 ? now.getFullYear() + 4 : now.getFullYear() + 3;
  const isHighSchool = gradYear > 0 && gradYear <= hsFreshmanGradYear;

  const SCALE = isHighSchool
    ? {
        // High School Girls (Grades 9–12)
        sprint: { floor: 7.2, elite: 4.9 },
        mph: { floor: 11.0, elite: 18.5 },
        shuttle: { floor: 6.4, elite: 4.4 },
        lDrill: { floor: 9.8, elite: 7.0 },
        broadInches: { floor: 54, elite: 96 },
        vertical: { floor: 13, elite: 28 },
      }
    : {
        // Middle School / Youth (Locked Original Benchmarks)
        sprint: { floor: 8.5, elite: 5.4 },
        mph: { floor: 8.0, elite: 15.5 },
        shuttle: { floor: 7.5, elite: 4.8 },
        lDrill: { floor: 11.0, elite: 7.5 },
        broadInches: { floor: 42, elite: 90 },
        vertical: { floor: 10, elite: 26 },
      };

  let earnedPoints = 0;
  let maxPossiblePoints = 0;

  if (sprint > 0) {
    maxPossiblePoints += 20;
    earnedPoints += Math.max(0, Math.min(20, ((SCALE.sprint.floor - sprint) / (SCALE.sprint.floor - SCALE.sprint.elite)) * 20));
  }
  if (mph > 0) {
    maxPossiblePoints += 10;
    earnedPoints += Math.max(0, Math.min(10, ((mph - SCALE.mph.floor) / (SCALE.mph.elite - SCALE.mph.floor)) * 10));
  }
  if (shuttle > 0) {
    maxPossiblePoints += 15;
    earnedPoints += Math.max(0, Math.min(15, ((SCALE.shuttle.floor - shuttle) / (SCALE.shuttle.floor - SCALE.shuttle.elite)) * 15));
  }
  if (lDrill > 0) {
    maxPossiblePoints += 15;
    earnedPoints += Math.max(0, Math.min(15, ((SCALE.lDrill.floor - lDrill) / (SCALE.lDrill.floor - SCALE.lDrill.elite)) * 15));
  }
  if (broadInches > 0) {
    maxPossiblePoints += 10;
    earnedPoints += Math.max(0, Math.min(10, ((broadInches - SCALE.broadInches.floor) / (SCALE.broadInches.elite - SCALE.broadInches.floor)) * 10));
  }
  if (vertical > 0) {
    maxPossiblePoints += 10;
    earnedPoints += Math.max(0, Math.min(10, ((vertical - SCALE.vertical.floor) / (SCALE.vertical.elite - SCALE.vertical.floor)) * 10));
  }

  if (catchingPct > 0 || throwingPct > 0 || flagPullingPct > 0) {
    maxPossiblePoints += 20;
    let active = 0, total = 0;
    if (catchingPct > 0) { total += catchingPct; active++; }
    if (throwingPct > 0) { total += throwingPct; active++; }
    if (flagPullingPct > 0) { total += flagPullingPct; active++; }
    earnedPoints += Math.max(0, Math.min(20, ((total / active) / 100) * 20));
  }

  if (maxPossiblePoints === 0) return { dnaScore: "0.0", divisionScale: isHighSchool ? "HS" : "MS" };
  let formattedScore = (Math.round((earnedPoints / maxPossiblePoints) * 100) / 10).toFixed(1);
  return { dnaScore: formattedScore, divisionScale: isHighSchool ? "HS" : "MS" };
});

// --- 2. IDENTITY VERIFICATION: LINK ACCOUNTS ---
exports.linkFamilyAccount = onCall(async (request) => {
  if (!request.auth) throw new HttpsError("unauthenticated", "Must be logged in to link account.");
  
  try {
    const { athleteId, accessCode, role, phone, address, city, state, zip, fullName, appId } = request.data;
    const uid = request.auth.uid;
    const email = request.auth.token?.email || '';

    const playerRef = db.doc(`artifacts/${appId}/public/data/players/${athleteId}`);
    const playerSnap = await playerRef.get();
    
    if (!playerSnap.exists) throw new HttpsError("not-found", "Athlete profile not found.");

    const player = playerSnap.data();
    
    // VERIFY THE SECURE ACCESS CODE
    if (!player.accessCode || player.accessCode !== accessCode) {
      throw new HttpsError("permission-denied", "Invalid Access Code. Please contact your coach.");
    }

    // Update the player document with the verified identities
    const updates = {};
    if (role === 'parent') {
      updates.guardianEmail = email;
      updates.guardianUid = uid;
      updates.guardianName = fullName;
      updates.guardianPhone = phone;
      updates.familyAddress = { address, city, state, zip };
    } else if (role === 'athlete') {
      updates.athleteEmail = email;
      updates.athleteUid = uid;
      updates.athletePhone = phone;
    }

    await playerRef.update(updates);

    // Save the structured user data to their dedicated collection
    const collectionName = role === 'parent' ? 'parents' : 'athletes';
    await db.doc(`artifacts/${appId}/public/data/${collectionName}/${uid}`).set({
      email, uid, role, fullName, phone,
      address: { address, city, state, zip },
      linkedAthleteId: athleteId,
      linkedAt: Date.now()
    });

    return { success: true };
  } catch (err) {
    logger.error("Link Account Error:", err);
    if (err instanceof HttpsError) throw err;
    throw new HttpsError("internal", `Server error: ${err.message}`);
  }
});

// --- 3. SEND TWO-WAY MESSAGE ---
exports.sendMessage = onCall(async (request) => {
  if (!request.auth) throw new HttpsError("unauthenticated", "You must be logged in.");

  try {
    const { athleteId, scoutId, content, senderRole, appId } = request.data;
    const uid = request.auth.uid;
    const email = request.auth.token?.email || '';

    const athleteRef = db.doc(`artifacts/${appId}/public/data/players/${athleteId}`);
    const athleteSnap = await athleteRef.get();
    if (!athleteSnap.exists || !athleteSnap.data().guardianEmail) {
      throw new HttpsError("failed-precondition", "Athlete has no verified Parent/Guardian email to receive messages.");
    }
    const athlete = athleteSnap.data();

    const scoutRef = db.doc(`artifacts/${appId}/public/data/recruiters/${scoutId}`);
    const scoutSnap = await scoutRef.get();
    if (!scoutSnap.exists) {
      throw new HttpsError("failed-precondition", "Scout not found.");
    }
    const scout = scoutSnap.data();

    const threadId = `${scoutId}_${athleteId}`;
    const timestamp = Date.now();
    let status = '';
    let emailTarget = '';
    let emailSubject = '';
    let emailBody = '';

    if (senderRole === 'scout') {
      if (uid !== scoutId || scout.approved !== true) throw new HttpsError("permission-denied", "Unauthorized scout account.");
      status = 'pending';
      emailTarget = athlete.guardianEmail;
      emailSubject = `New Recruiting Message for ${athlete.name}`;
      emailBody = `<strong>Coach ${scout.name}</strong> from <strong style="color: #1c7ed6;">${scout.school}</strong> sent a new message to ${athlete.name}. Log in to the Family Dashboard to approve it.`;
    } else if (senderRole === 'athlete') {
      if (athlete.athleteEmail !== email) throw new HttpsError("permission-denied", "You are not authorized for this athlete profile.");
      status = 'draft';
      emailTarget = athlete.guardianEmail;
      emailSubject = `Action Required: ${athlete.name} drafted a reply to ${scout.school}`;
      emailBody = `<strong>${athlete.name}</strong> drafted a reply to Coach ${scout.name}. Per NCAA compliance guidelines, log in to your Family Dashboard to approve this message before it is released to the college.`;
    } else {
      throw new HttpsError("invalid-argument", "Invalid sender role.");
    }

    const messageData = {
      threadId, athleteId, scoutId,
      athleteName: athlete.name,
      guardianEmail: athlete.guardianEmail,
      senderName: senderRole === 'scout' ? scout.name : athlete.name,
      senderSchool: scout.school,
      senderId: uid, senderRole, content, status, timestamp, readAt: null
    };

    const msgRef = await db.collection(`artifacts/${appId}/public/data/messages`).add(messageData);

    const threadRef = db.doc(`artifacts/${appId}/public/data/threads/${threadId}`);
    await threadRef.set({
      threadId, scoutId, athleteId,
      scoutName: scout.name, scoutSchool: scout.school,
      athleteName: athlete.name, guardianEmail: athlete.guardianEmail,
      lastUpdate: timestamp, lastMessagePreview: content.substring(0, 60) + '...',
    }, { merge: true });

    if (emailTarget) {
      try {
        await db.collection('mail').add({
          to: emailTarget,
          message: {
            subject: emailSubject,
            html: `
              <div style="font-family: 'Inter', sans-serif; max-width: 500px; margin: 0 auto; padding: 24px; border: 1px solid #e2e8f0; border-radius: 16px;">
                <h2 style="color: #0f172a; margin-top: 0; text-transform: uppercase;">Compliance Alert</h2>
                <p style="color: #475569; line-height: 1.6;">${emailBody}</p>
                <div style="background-color: #f8fafc; padding: 16px; margin: 24px 0; border-radius: 8px; border-left: 4px solid #1c7ed6;">
                  <p style="color: #334155; margin: 0; font-style: italic;">"${content.substring(0, 100)}..."</p>
                </div>
                <a href="https://dnaflagratings.com" style="display: inline-block; padding: 14px 24px; background-color: #059669; color: white; text-decoration: none; font-weight: bold; border-radius: 8px; text-transform: uppercase;">Review in Dashboard</a>
              </div>
            `
          }
        });
      } catch (e) { logger.error("Email queue failed:", e); }
    }

    return { success: true, messageId: msgRef.id };
  } catch (err) {
    logger.error("sendMessage Error:", err);
    if (err instanceof HttpsError) throw err;
    throw new HttpsError("internal", `Server error: ${err.message}`);
  }
});

// --- 4. TWO-WAY MODERATION ---
exports.moderateMessage = onCall(async (request) => {
  if (!request.auth) throw new HttpsError("unauthenticated", "You must be logged in.");

  try {
    const { messageId, action, appId } = request.data;
    if (!messageId || !['approve', 'reject'].includes(action)) throw new HttpsError("invalid-argument", "Invalid moderation request.");

    const msgRef = db.doc(`artifacts/${appId}/public/data/messages/${messageId}`);
    const msgSnap = await msgRef.get();
    if (!msgSnap.exists) throw new HttpsError("not-found", "Message not found.");

    const msgData = msgSnap.data();

    if (msgData.guardianEmail !== request.auth.token?.email) {
      throw new HttpsError("permission-denied", "Not authorized to moderate this message.");
    }

    if (action === 'approve') {
      await msgRef.update({ status: 'approved', moderatedAt: Date.now() });

      if (msgData.senderRole === 'athlete') {
        const scoutRef = db.doc(`artifacts/${appId}/public/data/recruiters/${msgData.scoutId}`);
        const scoutSnap = await scoutRef.get();
        if (scoutSnap.exists && scoutSnap.data().email) {
          try {
            await db.collection('mail').add({
              to: scoutSnap.data().email,
              message: {
                subject: `New Message from ${msgData.athleteName}`,
                html: `
                  <div style="font-family: 'Inter', sans-serif; max-width: 500px; margin: 0 auto; padding: 24px; border: 1px solid #e2e8f0; border-radius: 16px;">
                    <h2 style="color: #0f172a; margin-top: 0; text-transform: uppercase;">New Prospect Message</h2>
                    <p style="color: #475569; line-height: 1.6;"><strong>${msgData.athleteName}</strong> has sent you a secure message.</p>
                    <a href="https://dnaflagratings.com" style="display: inline-block; padding: 14px 24px; background-color: #1c7ed6; color: white; text-decoration: none; font-weight: bold; border-radius: 8px; text-transform: uppercase;">Open Scout Portal</a>
                  </div>
                `
              }
            });
          } catch (e) { logger.error("Scout email queue failed:", e); }
        }
      }
    } else {
      await msgRef.delete();
    }
    return { success: true };
  } catch (err) {
    logger.error("moderateMessage Error:", err);
    if (err instanceof HttpsError) throw err;
    throw new HttpsError("internal", `Server error: ${err.message}`);
  }
});

// --- 5. MARK MESSAGE AS READ ---
exports.markMessageRead = onCall(async (request) => {
  if (!request.auth) throw new HttpsError("unauthenticated", "You must be logged in.");
  
  try {
    const { messageId, appId } = request.data;
    const msgRef = db.doc(`artifacts/${appId}/public/data/messages/${messageId}`);
    await msgRef.update({ readAt: Date.now() });
    return { success: true };
  } catch (err) {
    logger.error("markMessageRead Error:", err);
    if (err instanceof HttpsError) throw err;
    throw new HttpsError("internal", `Server error: ${err.message}`);
  }
});


// --- 7. AUTOMATED WEEKLY COLLEGE PROGRAM & COACH RADAR ---
const COLLEGE_APP_ID = "1:1017762631786:web:1663a6a926887b6173fa13";

async function runCollegeUpdateScan() {
  const pendingRef = db
    .collection("artifacts")
    .doc(COLLEGE_APP_ID)
    .collection("public")
    .doc("data")
    .collection("pendingCollegeUpdates");

  const rssQueries = [
    {
      type: "NEW PROGRAM",
      url: "https://news.google.com/rss/search?q=%22women%27s+flag+football%22+(%22adds%22+OR+%22launches%22+OR+%22announces%22+OR+%22new+program%22+OR+%22varsity%22)+when:14d&hl=en-US&gl=US&ceid=US:en",
    },
    {
      type: "COACH HIRE",
      url: "https://news.google.com/rss/search?q=%22flag+football%22+(%22head+coach%22+OR+%22named+head+coach%22+OR+%22hires%22)+(university+OR+college)+when:14d&hl=en-US&gl=US&ceid=US:en",
    },
  ];

  // Pull recent pending & dismissed items to avoid duplicates
  const existingSnap = await pendingRef.orderBy("timestamp", "desc").limit(100).get();
  const existingTitles = new Set(
    existingSnap.docs.map((d) => (d.data().title || "").toLowerCase().trim())
  );

  let addedCount = 0;

  for (const feedConfig of rssQueries) {
    try {
      const feed = await parser.parseURL(feedConfig.url);
      if (!feed.items) continue;

      for (const item of feed.items.slice(0, 10)) {
        const cleanTitle = (item.title || "").trim();
        const titleKey = cleanTitle.toLowerCase();
        if (!cleanTitle || existingTitles.has(titleKey)) continue;

        // Filter out high school-only stories
        if (/\bhigh school\b|\bhs\b|\bvarsity girls\b/i.test(cleanTitle) && !/\bcollege\b|\buniversity\b|\bncaa\b|\bnaia\b|\bnjcaa\b/i.test(cleanTitle)) {
          continue;
        }

        await pendingRef.add({
          title: cleanTitle,
          type: feedConfig.type,
          link: item.link || "",
          source: item.creator || "College Flag Radar",
          pubDate: item.pubDate || "",
          status: "pending",
          timestamp: Date.now(),
        });

        existingTitles.add(titleKey);
        addedCount++;
      }
    } catch (err) {
      logger.error(`Radar RSS error (${feedConfig.type}):`, err);
    }
  }

  return addedCount;
}

// Runs automatically every Monday at 9:00 AM Eastern Time
exports.scanCollegeUpdates = onSchedule(
  {
    schedule: "0 9 * * 1",
    timeZone: "America/New_York",
  },
  async () => {
    const added = await runCollegeUpdateScan();
    logger.info(`Weekly College Radar complete. Queued ${added} new updates.`);
  }
);

// Manual "Scan Now" trigger for the Admin Panel
exports.triggerCollegeScan = onCall({ cors: true }, async (request) => {
  if (!request.auth) {
    throw new HttpsError("unauthenticated", "Admin login required.");
  }
  const added = await runCollegeUpdateScan();
  return { success: true, added };
});
// --- 8. AI AUTO-FIND SCHOOL INFO (GEMINI + GOOGLE SEARCH) ---
exports.lookupCollegeInfo = onCall(
  { cors: true, secrets: [geminiApiKey] },
  async (request) => {
    if (!request.auth) {
      throw new HttpsError("unauthenticated", "Admin login required.");
    }

    const schoolName = (request.data?.schoolName || "").trim();
    if (!schoolName) {
      throw new HttpsError("invalid-argument", "Please enter a school name first.");
    }

    const ai = new GoogleGenAI({ apiKey: geminiApiKey.value() });

    const prompt = `Search the official athletics website and staff directory for "${schoolName}" women's flag football program.
Return ONLY a valid JSON object (no markdown, no backticks, no extra text) with these exact keys:
{
  "state": "2-letter US state code like NJ, or empty string",
  "division": "one of: NCAA DI, NCAA DII, NCAA DIII, NAIA, NJCAA, 3C2A, USCAA, Club",
  "conference": "conference name or empty string",
  "coach": "head coach full name or TBA",
  "email": "head coach official school email or empty string",
  "phone": "office phone number or empty string",
  "questionnaireUrl": "official recruiting questionnaire URL or empty string"
}
If a field cannot be verified from official sources, leave it as an empty string (or "TBA" for coach).`;

    try {
      const response = await ai.models.generateContent({
        model: "gemini-3.8-flash",
        contents: prompt,
        config: {
          tools: [{ googleSearch: {} }],
        },
      });

      const rawText = (response.text || "").trim();
      const jsonMatch = rawText.match(/\{[\s\S]*\}/);
      if (!jsonMatch) {
        throw new Error("Could not parse school info from search results.");
      }

      const info = JSON.parse(jsonMatch[0]);
      return { success: true, info };
    } catch (err) {
      logger.error("lookupCollegeInfo error:", err);
      throw new HttpsError("internal", err.message || "AI lookup failed.");
    }
  }
);
// --- 9. BATCH AUTO-FIND COLLEGE DOMAINS & LOGOS ---
exports.batchFindCollegeDomains = onCall(
  { cors: true, secrets: [geminiApiKey], timeoutSeconds: 120 },
  async (request) => {
    if (!request.auth) {
      throw new HttpsError("unauthenticated", "Admin login required.");
    }

    const schools = Array.isArray(request.data?.schools) ? request.data.schools : [];
    if (schools.length === 0) {
      return { success: true, domains: {} };
    }

    const ai = new GoogleGenAI({ apiKey: geminiApiKey.value() });

    const schoolListText = schools
      .map((s) => `${s.id} | ${s.name}${s.state ? ` (${s.state})` : ""}`)
      .join("\n");

    const prompt = `For each US college or university below (formatted as "ID | School Name (State)"), return its official primary domain name (for example "keiseruniversity.edu", "montclair.edu", "fiu.edu").
Return ONLY a valid JSON object mapping each ID to its bare domain string (no https://, no www., no paths). If you are unsure of a school's domain, map it to an empty string "".
No markdown, no backticks, no extra text.

${schoolListText}`;

    try {
      const response = await ai.models.generateContent({
        model: "gemini-3.8-flash",
        contents: prompt,
      });

      const rawText = (response.text || "").trim();
      const jsonMatch = rawText.match(/\{[\s\S]*\}/);
      if (!jsonMatch) {
        throw new Error("Could not parse domain map from Gemini response.");
      }

      const domains = JSON.parse(jsonMatch[0]);
      return { success: true, domains };
    } catch (err) {
      logger.error("batchFindCollegeDomains error:", err);
      throw new HttpsError("internal", err.message || "Batch domain lookup failed.");
    }
  }
);
// --- 10. CORS-SAFE IMAGE PROXY FOR GRAPHIC STUDIO ---
exports.fetchImageAsDataUrl = onCall({ cors: true }, async (request) => {
  const imageUrl = (request.data?.url || "").trim();
  if (!imageUrl || !/^https?:\/\//i.test(imageUrl)) {
    throw new HttpsError("invalid-argument", "Valid image URL required.");
  }

  try {
    const res = await fetch(imageUrl, { redirect: "follow", signal: AbortSignal.timeout(8000) });
    if (!res.ok) throw new Error(`Image fetch failed (${res.status})`);
    const contentType = res.headers.get("content-type") || "image/jpeg";
    const buffer = Buffer.from(await res.arrayBuffer());
    return { dataUrl: `data:${contentType};base64,${buffer.toString("base64")}` };
  } catch (err) {
    logger.error("fetchImageAsDataUrl error:", err);
    throw new HttpsError("internal", "Could not load remote image.");
  }
});
// --- 11. AUTOMATED WEEKLY FLAG FOOTBALL CAMP & PROSPECT DAY RADAR ---
async function runFlagCampScan(overrideAppId) {
  const db = getFirestore();
  const appId = overrideAppId || process.env.DNA_APP_ID || "default-app-id";
  const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });

  const todayStr = new Date().toISOString().split("T")[0];
  const prompt = `Today is ${todayStr}. Search the web for upcoming women's and girls' college flag football prospect days, ID camps, and major college recruiting showcases in the United States scheduled between ${todayStr} and 120 days from now.
Focus on NCAA, NAIA, NJCAA, and 3C2A college programs as well as major national showcases (e.g. NFL FLAG, UA Next, USA Football).
Return ONLY a valid JSON array (no markdown fences) of up to 8 verified upcoming events with these exact keys:
[
  {
    "title": "Event Name (e.g., Keiser University Flag Football Prospect Day)",
    "host": "College or Organization Name",
    "date": "YYYY-MM-DD",
    "city": "City",
    "state": "2-letter State Code (e.g., FL, NJ, CA)",
    "division": "NCAA D1 | NCAA D2 | NCAA D3 | NAIA | NJCAA | Showcase",
    "grades": "e.g., Grades 9-12 or Classes 2027-2030",
    "cost": "e.g., $75 or Free",
    "registrationUrl": "https://..."
  }
]
Only include events with a confirmed future date and a real URL.`;

  const response = await ai.models.generateContent({
    model: "gemini-3.8-flash",
    contents: prompt,
    config: { tools: [{ googleSearch: {} }] },
  });

  const rawText = (response.text || "").replace(/```json|```/gi, "").trim();
  const match = rawText.match(/\[[\s\S]*\]/);
  if (!match) return { added: 0, skipped: 0 };

  const foundEvents = JSON.parse(match[0]);
  const liveCol = db.collection(`artifacts/${appId}/public/data/camps`);
  const pendingCol = db.collection(`artifacts/${appId}/public/data/pendingCamps`);

  // Build deduplication set from live + pending camps
  const [liveSnap, pendingSnap] = await Promise.all([liveCol.get(), pendingCol.get()]);
  const existingKeys = new Set();
  const makeKey = (ev) =>
    `${(ev.host || "").toLowerCase().trim()}|${(ev.date || "").trim()}`;

  liveSnap.forEach((d) => existingKeys.add(makeKey(d.data())));
  pendingSnap.forEach((d) => existingKeys.add(makeKey(d.data())));

  let added = 0;
  let skipped = 0;

  for (const ev of foundEvents) {
    if (!ev.title || !ev.date || ev.date < todayStr) {
      skipped++;
      continue;
    }
    const key = makeKey(ev);
    if (existingKeys.has(key)) {
      skipped++;
      continue;
    }
    existingKeys.add(key);

    await pendingCol.add({
      title: String(ev.title).trim(),
      host: String(ev.host || "").trim(),
      date: String(ev.date).trim(),
      city: String(ev.city || "").trim(),
      state: String(ev.state || "").toUpperCase().slice(0, 2),
      division: String(ev.division || "Showcase").trim(),
      grades: String(ev.grades || "Grades 9-12").trim(),
      cost: String(ev.cost || "See Link").trim(),
      registrationUrl: String(ev.registrationUrl || "").trim(),
      source: "ai_radar",
      isDnaFeatured: false,
      createdAt: Date.now(),
    });
    added++;
  }

  return { added, skipped };
}

exports.scanFlagCamps = onSchedule(
  {
    schedule: "every monday 07:00",
    timeZone: "America/New_York",
    secrets: ["GEMINI_API_KEY"],
  },
  async () => {
    try {
      const res = await runFlagCampScan("1:1017762631786:web:1663a6a926887b6173fa13");
      logger.info("Weekly scanFlagCamps completed:", res);
    } catch (err) {
      logger.error("scanFlagCamps failed:", err);
    }
  }
);

exports.triggerCampScan = onCall(
  { cors: true, timeoutSeconds: 180, memory: "512MiB", secrets: ["GEMINI_API_KEY"] },
  async (request) => {
    if (!request.auth) {
      throw new HttpsError("unauthenticated", "Sign in required.");
    }
    try {
      return await runFlagCampScan(request.data?.appId);
    } catch (err) {
      logger.error("triggerCampScan failed:", err);
      throw new HttpsError("internal", err.message || "Camp scan failed.");
    }
  }
);
// --- 12. TARGETED COLLEGE DIRECTORY ENRICHMENT (FILL MISSING FIELDS) ---
async function runCollegeEnrichment({ overrideAppId, batchSize = 8 } = {}) {
  const db = getFirestore();
  const appId = overrideAppId || process.env.DNA_APP_ID || "default-app-id";
  const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });

  const collegesCol = db.collection(`artifacts/${appId}/public/data/colleges`);
  const snap = await collegesCol.get();

  const fourteenDaysAgo = Date.now() - 14 * 24 * 60 * 60 * 1000;
  const isMissing = (val) =>
    !val || String(val).trim() === "" || /^(tba|tbd|n\/a|none|unknown)$/i.test(String(val).trim());

  // 1. Find colleges missing key contact/recruiting fields that haven't been checked recently
  const candidates = [];
  snap.forEach((docSnap) => {
    const data = docSnap.data();
    const needsInfo =
      isMissing(data.coach) ||
      isMissing(data.email) ||
      isMissing(data.questionnaireUrl) ||
      isMissing(data.website);

    const recentlyChecked = data.lastEnrichedAt && data.lastEnrichedAt > fourteenDaysAgo;
    if (needsInfo && !recentlyChecked && data.name) {
      candidates.push({ id: docSnap.id, ...data });
    }
  });

  const batch = candidates.slice(0, Math.min(batchSize, 12));
  let updatedCount = 0;
  const results = [];

  // 2. Run focused Google-grounded Gemini lookups 2 at a time (avoids rate-limit queueing)
  const CONCURRENCY = 2;
  for (let i = 0; i < batch.length; i += CONCURRENCY) {
    const chunk = batch.slice(i, i + CONCURRENCY);
    await Promise.allSettled(
      chunk.map(async (school) => {
        try {
          const prompt = `Search the official athletics website and staff directory for "${school.name}" (${school.state || "US"}, ${school.division || "College"}) women's flag football program.
Find the following details if publicly available:
- Head Coach full name
- Head Coach official university email (.edu)
- Official women's flag football team webpage URL
- Official recruiting questionnaire URL
- Conference name

Return ONLY a valid JSON object (no markdown fences) with these exact keys. Use "" for any field you cannot verify from a real source:
{
  "coach": "",
  "email": "",
  "website": "",
  "questionnaireUrl": "",
  "conference": ""
}`;

          const timeoutPromise = new Promise((_, reject) =>
            setTimeout(() => reject(new Error("School lookup timed out (60s)")), 60000)
          );

          const response = await Promise.race([
            ai.models.generateContent({
              model: "gemini-3.8-flash",
              contents: prompt,
              config: { tools: [{ googleSearch: {} }] },
            }),
            timeoutPromise,
          ]);

          const rawText = (response.text || "").replace(/```json|```/gi, "").trim();
          const match = rawText.match(/\{[\s\S]*\}/);
          const found = match ? JSON.parse(match[0]) : {};

          const updates = { lastEnrichedAt: Date.now() };
          const filledFields = [];

          if (isMissing(school.coach) && !isMissing(found.coach)) {
            updates.coach = String(found.coach).trim();
            filledFields.push("coach");
          }
          if (
            isMissing(school.email) &&
            typeof found.email === "string" &&
            /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(found.email.trim()) &&
            !/example\.com|school\.edu/i.test(found.email)
          ) {
            updates.email = found.email.trim().toLowerCase();
            filledFields.push("email");
          }
          if (
            isMissing(school.website) &&
            typeof found.website === "string" &&
            /^https?:\/\//i.test(found.website.trim())
          ) {
            updates.website = found.website.trim();
            filledFields.push("website");
          }
          if (
            isMissing(school.questionnaireUrl) &&
            typeof found.questionnaireUrl === "string" &&
            /^https?:\/\//i.test(found.questionnaireUrl.trim())
          ) {
            updates.questionnaireUrl = found.questionnaireUrl.trim();
            filledFields.push("questionnaireUrl");
          }
          if (isMissing(school.conference) && !isMissing(found.conference)) {
            updates.conference = String(found.conference).trim();
            filledFields.push("conference");
          }

          if (filledFields.length > 0) {
            updates.updatedAt = Date.now();
            updatedCount++;
          }

          await collegesCol.doc(school.id).update(updates);
          results.push({ name: school.name, filledFields });
        } catch (err) {
          logger.warn(`Enrichment failed for ${school.name}:`, err.message);
          results.push({ name: school.name, error: err.message });
        }
      })
    );
  }
      

  return {
    processed: batch.length,
    updated: updatedCount,
    remaining: Math.max(0, candidates.length - batch.length),
    results,
  };
}

// On-demand callable for AdminCollegeManager
exports.enrichMissingColleges = onCall(
  { cors: true, timeoutSeconds: 300, memory: "512MiB", secrets: ["GEMINI_API_KEY"] },
  async (request) => {
    if (!request.auth) {
      throw new HttpsError("unauthenticated", "Sign in required.");
    }
    try {
      return await runCollegeEnrichment({
        overrideAppId: request.data?.appId,
        batchSize: request.data?.batchSize || 8,
      });
    } catch (err) {
      logger.error("enrichMissingColleges failed:", err);
      throw new HttpsError("failed-precondition", err?.message || "Enrichment failed.");
    }
  }
);

// --- 13. DIRECT URL STAT IMPORTER (MAXPREPS, HUDL, NJ.COM) ---
exports.importSeasonStats = onCall(
  { cors: true, timeoutSeconds: 60, memory: "512MiB", secrets: ["GEMINI_API_KEY"] },
  async (request) => {
    if (!request.auth) {
      throw new HttpsError("unauthenticated", "Sign in required to import stats.");
    }

    const rawUrl = (request.data?.url || "").trim();
    const seasonYear = String(request.data?.seasonYear || new Date().getFullYear()).trim();
    const athleteName = (request.data?.athleteName || "").trim();

    if (!rawUrl || !/^https?:\/\//i.test(rawUrl)) {
      throw new HttpsError("invalid-argument", "Please paste a valid MaxPreps, Hudl, or NJ.com URL.");
    }

    const allowedHosts = ["maxpreps.com", "hudl.com", "nj.com"];
    const lowerUrl = rawUrl.toLowerCase();
    const matchedSource = allowedHosts.find((h) => lowerUrl.includes(h));
    if (!matchedSource) {
      throw new HttpsError(
        "invalid-argument",
        "URL must be from MaxPreps, Hudl, or NJ.com (highschoolsports.nj.com)."
      );
    }

    // 1. Attempt direct HTML fetch (strips scripts/styles to keep prompt compact)
    let pageSnippet = "";
    try {
      const res = await fetch(rawUrl, {
        headers: {
          "User-Agent":
            "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0.0.0 Safari/537.36",
          Accept: "text/html,application/xhtml+xml",
        },
        redirect: "follow",
        signal: AbortSignal.timeout(10000),
      });
      if (res.ok) {
        const html = await res.text();
        pageSnippet = html
          .replace(/<script[\s\S]*?<\/script>/gi, " ")
          .replace(/<style[\s\S]*?<\/style>/gi, " ")
          .replace(/<[^>]+>/g, " ")
          .replace(/\s+/g, " ")
          .slice(0, 18000);
      }
    } catch (err) {
      logger.warn("Direct stat fetch blocked/skipped, falling back to Search:", err.message);
    }

    const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });

    const prompt = `Extract girls' flag football statistics for the ${seasonYear} season${
      athleteName ? ` for athlete "${athleteName}"` : ""
    } from this URL: ${rawUrl}

${pageSnippet ? `PAGE TEXT EXCERPT:\n${pageSnippet}\n` : "Use Google Search to look up the stats on that URL."}

Return ONLY a valid JSON object (no markdown fences) with these exact numeric keys. Use 0 for any stat not listed:
{
  "team": "High School or Club Name if found, else empty string",
  "gp": 0,
  "passComp": 0,
  "passAtt": 0,
  "passYds": 0,
  "passTd": 0,
  "passInt": 0,
  "rushAtt": 0,
  "rushYds": 0,
  "rushTd": 0,
  "rushLong": 0,
  "rec": 0,
  "recYds": 0,
  "recTd": 0,
  "tries": 0,
  "pts": 0,
  "flagPulls": 0,
  "sacks": 0,
  "defInt": 0,
  "pbu": 0,
  "defTd": 0,
  "safeties": 0
}`;

    try {
      const response = await ai.models.generateContent({
        model: "gemini-3.8-flash",
        contents: prompt,
        config: { tools: [{ googleSearch: {} }] },
      });

      const rawText = (response.text || "").replace(/```json|```/gi, "").trim();
      const match = rawText.match(/\{[\s\S]*\}/);
      if (!match) {
        throw new Error("Could not parse statistics from that page.");
      }

      const stats = JSON.parse(match[0]);
      const sourceLabel =
        matchedSource === "maxpreps.com"
          ? "MaxPreps"
          : matchedSource === "hudl.com"
          ? "Hudl"
          : "NJ.com";

      return {
        success: true,
        seasonYear,
        source: sourceLabel,
        sourceUrl: rawUrl,
        stats,
      };
    } catch (err) {
      logger.error("importSeasonStats error:", err);
      throw new HttpsError("internal", err.message || "Stat import failed.");
    }
  }
);

// --- ADMIN USER & ATHLETE PROFILE DELETION (CLOSES ORPHAN AUTH GAP) ---
exports.adminDeleteUser = onCall({ cors: true }, async (request) => {
  if (!request.auth) {
    throw new HttpsError("permission-denied", "Admin access required.");
  }

  const callerUid = request.auth.uid;
  const hasAdminClaim = request.auth.token?.admin === true;

  const rawAppId = String(request.data?.appId || "").trim();
  const rawPlayerId = String(request.data?.playerId || "").trim();
  const rawTargetUid = String(request.data?.targetUid || "").trim();

  // Strict Admin Check matching firestore.rules isAdmin() (runs before payload validation)
  let isAllowlistedAdmin = false;
  if (!hasAdminClaim && rawAppId && !rawAppId.includes("/")) {
    const adminSnap = await db
      .doc(`artifacts/${rawAppId}/public/data/admins/${callerUid}`)
      .get();
    isAllowlistedAdmin = adminSnap.exists;
  }

  if (!hasAdminClaim && !isAllowlistedAdmin) {
    throw new HttpsError("permission-denied", "Admin access required.");
  }

  if (!rawAppId || rawAppId.includes("/")) {
    throw new HttpsError("invalid-argument", "A valid appId is required.");
  }
  if (rawPlayerId.includes("/")) {
    throw new HttpsError("invalid-argument", "Invalid playerId.");
  }
  if (!rawPlayerId && !rawTargetUid) {
    throw new HttpsError("invalid-argument", "Either playerId or targetUid must be provided.");
  }

  // Resolve target Auth UID from request or player profile document
  let resolvedUid = rawTargetUid;
  const playerRef = rawPlayerId
    ? db.doc(`artifacts/${rawAppId}/public/data/players/${rawPlayerId}`)
    : null;

  let playerData = null;
  if (playerRef) {
    const playerSnap = await playerRef.get();
    if (playerSnap.exists) {
      playerData = playerSnap.data();
      if (!resolvedUid && typeof playerData?.athleteUid === "string") {
        resolvedUid = playerData.athleteUid.trim();
      }
    }
  }

  // Fallback: look up Auth UID by athleteEmail if athleteUid was not stored on the player doc
  if (!resolvedUid && typeof playerData?.athleteEmail === "string" && playerData.athleteEmail.trim()) {
    try {
      const userRecord = await getAuth().getUserByEmail(playerData.athleteEmail.trim());
      resolvedUid = userRecord.uid;
    } catch (lookupErr) {
      if (lookupErr?.code !== "auth/user-not-found") {
        logger.error("adminDeleteUser email lookup error:", lookupErr);
        throw new HttpsError("internal", "Failed to resolve linked Auth account.");
      }
    }
  }

  // Self-Delete Guard: never let an Admin lock themselves out
  if (resolvedUid && resolvedUid === callerUid) {
    throw new HttpsError("failed-precondition", "Admins cannot delete their own account.");
  }

  // Delete Firebase Auth record (treat auth/user-not-found as non-fatal for manually added athletes)
  let authDeleted = false;
  if (resolvedUid) {
    try {
      await getAuth().deleteUser(resolvedUid);
      authDeleted = true;
    } catch (authErr) {
      if (authErr?.code === "auth/user-not-found") {
        authDeleted = false;
      } else {
        logger.error("adminDeleteUser auth delete error:", authErr);
        throw new HttpsError("internal", authErr?.message || "Failed to delete Auth account.");
      }
    }

    // Clean up auxiliary athlete/family account docs if present
    await Promise.all([
      db.doc(`artifacts/${rawAppId}/public/data/athletes/${resolvedUid}`).delete().catch(() => {}),
      db.doc(`artifacts/${rawAppId}/public/data/families/${resolvedUid}`).delete().catch(() => {}),
    ]);
  }

  // Delete Firestore player profile document
  if (playerRef) {
    await playerRef.delete();
  }

  return { deleted: true, authDeleted };
});
