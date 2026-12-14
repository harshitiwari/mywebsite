import { createClient } from "https://esm.sh/@supabase/supabase-js@2.105.0";

const config = window.trainingCloudConfig || {};
const isConfigured = Boolean(
  config.supabaseUrl && config.supabasePublishableKey,
);
const root = document.getElementById("training-dashboard");
const access = document.getElementById("training-private-access");
const message = document.getElementById("training-private-message");
const actions = document.getElementById("training-private-actions");
const legacyStorageKey = root?.dataset.storageKey;
let storageKey;
let activeUserId;
let currentProfile = {};
let supabase;
let currentSession;

function easternCalendarDate(value) {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return null;
  const parts = new Intl.DateTimeFormat("en-US", {
    timeZone: "America/New_York",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).formatToParts(date);
  const part = (type) => parts.find((item) => item.type === type)?.value;
  return `${part("year")}-${part("month")}-${part("day")}`;
}

function repairUtcSessionDates(sessions) {
  return sessions.map((session) => {
    const localDate = easternCalendarDate(session.created_at);
    const utcDate = session.created_at?.slice(0, 10);
    return localDate &&
      utcDate &&
      session.date === utcDate &&
      localDate !== utcDate
      ? { ...session, date: localDate }
      : session;
  });
}

function readLocalSessions() {
  if (!storageKey) return [];
  try {
    const sessions = JSON.parse(localStorage.getItem(storageKey) || "[]");
    if (!Array.isArray(sessions)) return [];
    const repaired = repairUtcSessionDates(sessions);
    if (JSON.stringify(repaired) !== JSON.stringify(sessions))
      localStorage.setItem(storageKey, JSON.stringify(repaired));
    return repaired;
  } catch {
    return [];
  }
}

function writeLocalSessions(sessions) {
  localStorage.setItem(storageKey, JSON.stringify(sessions));
}

function setDashboardLocked(locked) {
  root?.classList.toggle("training-dashboard-locked", locked);
  access?.classList.toggle("training-private-access-hidden", !locked);
}

function setStorageMessage(cloud) {
  const label = document.getElementById("training-privacy-label");
  const notice = document.getElementById("training-storage-notice");
  if (!label || !notice) return;
  label.textContent = cloud
    ? "PRIVATE · CLOUD SYNCED"
    : "PRIVATE · ON THIS DEVICE";
  notice.innerHTML = cloud
    ? '<i class="fa-solid fa-shield-halved" aria-hidden="true"></i><div><strong>Private cloud mode</strong><span>Your entries are encrypted in transit and protected in the database by your sign-in. They are never committed to GitHub.</span></div>'
    : '<i class="fa-solid fa-laptop" aria-hidden="true"></i><div><strong>Local private mode</strong><span>Your entries stay in this browser. They are not uploaded to the website or committed to GitHub.</span></div>';
}

function setCoach(enabled, text = "") {
  const question = document.getElementById("training-coach-question");
  const ask = document.getElementById("training-coach-ask");
  const state = document.getElementById("training-coach-state");
  const copy = document.getElementById("training-coach-copy");
  question.disabled = !enabled;
  ask.disabled = !enabled;
  state.textContent = enabled ? "PRIVATE COACH" : "PRIVATE SETUP REQUIRED";
  copy.textContent = enabled
    ? "Ask for a progress summary, compare recent sessions, or plan the next workout. The model receives your protected training context only through the private server function."
    : "Once private cloud access is configured, your private coach can review recent training, summarize progress, and suggest the next session. Your API key remains server-side.";
  if (text)
    document.getElementById("training-coach-response").textContent = text;
}

function actionButton(text, callback, className = "") {
  const button = document.createElement("button");
  button.type = "button";
  button.className = className;
  button.textContent = text;
  button.addEventListener("click", callback);
  return button;
}

function appendInlineMarkdown(container, text) {
  const pattern = /(\*\*[^*]+\*\*|`[^`]+`|\*[^*]+\*)/g;
  let cursor = 0;
  for (const match of text.matchAll(pattern)) {
    if (match.index > cursor)
      container.append(
        document.createTextNode(text.slice(cursor, match.index)),
      );
    const token = match[0];
    const node = document.createElement(
      token.startsWith("**") ? "strong" : token.startsWith("`") ? "code" : "em",
    );
    node.textContent = token.slice(
      token.startsWith("**") ? 2 : 1,
      token.startsWith("**") ? -2 : -1,
    );
    container.appendChild(node);
    cursor = match.index + token.length;
  }
  if (cursor < text.length)
    container.append(document.createTextNode(text.slice(cursor)));
}

function appendCoachMarkdown(container, markdown) {
  let paragraph;
  let list;
  const flushParagraph = () => {
    paragraph = undefined;
  };
  const flushList = () => {
    list = undefined;
  };
  String(markdown || "")
    .replace(/\r/g, "")
    .split("\n")
    .forEach((line) => {
      const heading = line.match(/^#{1,3}\s+(.+)/);
      const bullet = line.match(/^[-*]\s+(.+)/);
      const numbered = line.match(/^\d+\.\s+(.+)/);
      if (!line.trim()) {
        flushParagraph();
        flushList();
      } else if (heading) {
        flushParagraph();
        flushList();
        const node = document.createElement("h3");
        appendInlineMarkdown(node, heading[1]);
        container.appendChild(node);
      } else if (bullet || numbered) {
        flushParagraph();
        const tag = numbered ? "ol" : "ul";
        if (!list || list.tagName.toLowerCase() !== tag) {
          list = document.createElement(tag);
          container.appendChild(list);
        }
        const item = document.createElement("li");
        appendInlineMarkdown(item, (bullet || numbered)[1]);
        list.appendChild(item);
      } else {
        flushList();
        if (!paragraph) {
          paragraph = document.createElement("p");
          container.appendChild(paragraph);
        } else {
          paragraph.appendChild(document.createElement("br"));
        }
        appendInlineMarkdown(paragraph, line);
      }
    });
}

function renderCoachResponse(response, question, answer, pending = false) {
  response.replaceChildren();
  if (question) {
    const prompt = document.createElement("article");
    prompt.className = "training-coach-message training-coach-user";
    prompt.textContent = question;
    response.appendChild(prompt);
  }
  const reply = document.createElement("article");
  reply.className = "training-coach-message training-coach-assistant";
  const label = document.createElement("span");
  label.className = "training-coach-message-label";
  label.textContent = pending ? "COACH IS THINKING" : "TRAINING COACH";
  reply.appendChild(label);
  const content = document.createElement("div");
  content.className = "training-coach-message-content";
  if (pending) content.textContent = answer;
  else appendCoachMarkdown(content, answer);
  reply.appendChild(content);
  response.appendChild(reply);
}

async function sendMagicLink() {
  const email = document.getElementById("training-login-email")?.value.trim();
  if (!email) {
    message.textContent = "Enter your email address first.";
    return;
  }
  const { error } = await supabase.auth.signInWithOtp({
    email,
    options: { emailRedirectTo: window.location.href },
  });
  message.textContent = error
    ? `Could not send the sign-in link: ${error.message}`
    : "Check your email for the private sign-in link.";
}

async function enablePasskey() {
  message.textContent =
    "Opening your device’s secure Face ID / passkey prompt…";
  const { error } = await supabase.auth.registerPasskey();
  message.textContent = error
    ? `Passkey setup did not finish: ${error.message}`
    : "Face ID / passkey is ready for this device.";
}

async function signInWithPasskey() {
  const { error } = await supabase.auth.signInWithPasskey();
  if (error) {
    message.textContent =
      "Face ID is not set up for this dashboard on this device yet. Sign in once by email, then choose Enable Face ID / passkey.";
  }
}

async function syncLocalToCloud() {
  const sessions = readLocalSessions();
  if (!sessions.length || !currentSession) return;
  const records = sessions.map((session) => ({
    user_id: activeUserId,
    client_id: String(session.id),
    occurred_at: session.created_at,
    payload: session,
  }));
  const { error } = await supabase
    .from("training_sessions")
    .upsert(records, { onConflict: "user_id,client_id" });
  if (error) throw error;
}

async function syncCloudToLocal() {
  const { data, error } = await supabase
    .from("training_sessions")
    .select("client_id, payload")
    .eq("user_id", activeUserId)
    .order("occurred_at", { ascending: false })
    .limit(200);
  if (error) throw error;
  const merged = new Map(
    readLocalSessions().map((session) => [String(session.id), session]),
  );
  (data || []).forEach((record) => {
    if (record.payload) merged.set(String(record.client_id), record.payload);
  });
  const sessions = repairUtcSessionDates([...merged.values()]).sort(
    (a, b) => new Date(b.created_at) - new Date(a.created_at),
  );
  writeLocalSessions(sessions);
  await syncLocalToCloud();
  window.dispatchEvent(new Event("training:cloud-synced"));
}

async function syncOneSession(session) {
  if (!currentSession) return;
  const { error } = await supabase.from("training_sessions").upsert(
    {
      user_id: activeUserId,
      client_id: String(session.id),
      occurred_at: session.created_at,
      payload: session,
    },
    { onConflict: "user_id,client_id" },
  );
  if (error) throw error;
}

async function showSignedIn() {
  if (activeUserId && activeUserId !== currentSession.user.id) {
    window.location.reload();
    return;
  }
  const { data: profile, error: profileError } = await supabase.rpc(
    "my_training_profile",
  );
  if (profileError && currentProfile.role !== "owner") {
    setDashboardLocked(true);
    message.textContent =
      "Your private training profile needs setup. Please ask the dashboard owner to apply the member-profile database update.";
    return;
  }
  currentProfile = profile || currentProfile;
  activeUserId = currentSession.user.id;
  storageKey = `${legacyStorageKey}:${activeUserId}`;
  // Only the original owner may adopt this device's pre-multi-account data.
  if (currentProfile.role === "owner" && !localStorage.getItem(storageKey)) {
    const legacy = localStorage.getItem(legacyStorageKey);
    if (legacy) localStorage.setItem(storageKey, legacy);
    const draft = localStorage.getItem(`${legacyStorageKey}-draft`);
    if (draft) localStorage.setItem(`${storageKey}-draft`, draft);
  }
  root.dataset.storageKey = storageKey;
  root.dataset.userId = activeUserId;
  root.trainingProfile = currentProfile;
  window.dispatchEvent(new Event("training:account-ready"));
  setDashboardLocked(false);
  setStorageMessage(true);
  // Enable a member's coach after deploying the profile-aware server function.
  setCoach(
    currentProfile.role === "owner" || config.memberCoachEnabled === true,
  );
  message.textContent = `Signed in privately as ${currentSession.user.email}.`;
  actions.replaceChildren(
    actionButton("Enable Face ID / passkey", enablePasskey),
    actionButton("Sign out", () => supabase.auth.signOut()),
  );
  access.classList.remove("training-private-access-hidden");
  try {
    await syncLocalToCloud();
    await syncCloudToLocal();
    message.textContent = "Private cloud sync is up to date.";
  } catch (error) {
    message.textContent = `Signed in, but sync needs attention: ${error.message}`;
  }
}

function showAccessDenied() {
  setDashboardLocked(true);
  setCoach(false);
  message.textContent = `Signed in as ${currentSession.user.email}, but this email has not been approved for the dashboard.`;
  actions.replaceChildren(
    actionButton("Sign out", () => supabase.auth.signOut()),
  );
}

async function showSession() {
  const { data, error } = await supabase.rpc("my_dashboard_access");
  if (error || !data?.length) {
    showAccessDenied();
    return;
  }
  currentProfile = { role: data[0].role };
  await showSignedIn();
}

function showSignedOut() {
  storageKey = undefined;
  setDashboardLocked(true);
  setCoach(false);
  message.textContent =
    "Sign in to open your private dashboard. Your public training plan remains separate.";
  actions.replaceChildren();
  const input = document.createElement("input");
  input.type = "email";
  input.id = "training-login-email";
  input.placeholder = "you@email.com";
  input.autocomplete = "email";
  actions.append(
    input,
    actionButton("Email me a sign-in link", sendMagicLink),
    actionButton("Use existing Face ID / passkey", signInWithPasskey),
  );
}

async function askCoach() {
  const question = document
    .getElementById("training-coach-question")
    .value.trim();
  const response = document.getElementById("training-coach-response");
  if (!question) {
    response.textContent = "Write a question for your coach first.";
    return;
  }
  renderCoachResponse(
    response,
    question,
    "Reviewing your recent training…",
    true,
  );
  const { data, error } = await supabase.functions.invoke(
    config.coachFunction || "training-coach",
    { body: { question } },
  );
  renderCoachResponse(
    response,
    question,
    error
      ? `Coach unavailable: ${error.message}`
      : data?.answer || "The coach returned no answer.",
  );
}

async function init() {
  if (!root || !access) return;
  document
    .getElementById("training-coach-ask")
    ?.addEventListener("click", askCoach);
  if (!isConfigured) {
    setDashboardLocked(true);
    message.textContent = "Private sign-in is not configured yet.";
    setStorageMessage(false);
    setCoach(false);
    return;
  }
  supabase = createClient(config.supabaseUrl, config.supabasePublishableKey, {
    auth: { experimental: { passkey: true } },
  });
  const { data } = await supabase.auth.getSession();
  currentSession = data.session;
  if (currentSession) await showSession();
  else showSignedOut();
  supabase.auth.onAuthStateChange((_event, nextSession) => {
    // Run API calls outside Supabase's auth callback lock.
    window.setTimeout(async () => {
      currentSession = nextSession;
      if (currentSession) await showSession();
      else {
        showSignedOut();
        if (activeUserId) window.location.reload();
      }
    }, 0);
  });
  window.addEventListener("training:session-saved", async (event) => {
    try {
      await syncOneSession(event.detail);
      document.getElementById("training-save-status").textContent =
        "Workout saved and privately synced.";
    } catch (error) {
      document.getElementById("training-save-status").textContent =
        "Saved locally; cloud sync will retry next sign-in.";
      console.warn("Training cloud sync failed", error);
    }
  });
}

init();
