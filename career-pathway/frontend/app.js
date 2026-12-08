"use strict";
const form = document.querySelector("#search");
const input = document.querySelector("#interests");
const status = document.querySelector("#status");
const results = document.querySelector("#results");
const submit = document.querySelector("#submit");
// Proposed response contract. Confirm field names with the backend owner before deployment.
function normalize(payload) {
  if (!payload || !Array.isArray(payload.matches)) throw new Error("Unexpected response shape");
  return payload.matches.slice(0, 3).map(match => {
    if (!match || typeof match.title !== "string" || !match.title.trim() || typeof match.reason !== "string" || !match.reason.trim() || !Array.isArray(match.sources) || !match.sources.length) throw new Error("Missing result fields");
    const sources = match.sources.map(source => {
      if (!source || typeof source.title !== "string" || !source.title.trim() || typeof source.url !== "string") throw new Error("Missing citation");
      const url = new URL(source.url);
      if (url.protocol !== "https:" || url.username || url.password || !(url.hostname === "bls.gov" || url.hostname.endsWith(".bls.gov"))) throw new Error("Unapproved source URL");
      return { title: source.title, url: url.href };
    });
    return { title: match.title, reason: match.reason, sources };
  });
}
function render(matches) {
  for (const match of matches) {
    const card = document.createElement("article");
    const heading = document.createElement("h3"); heading.textContent = match.title;
    const reason = document.createElement("p"); reason.textContent = `Why it fits: ${match.reason}`;
    const list = document.createElement("ul");
    for (const source of match.sources) {
      const item = document.createElement("li");
      const link = document.createElement("a"); link.href = source.url; link.textContent = `${source.title} (opens in a new tab)`; link.target = "_blank"; link.rel = "noopener noreferrer";
      item.append(link); list.append(item);
    }
    card.append(heading, reason, list); results.append(card);
  }
}
form.addEventListener("submit", async event => {
  event.preventDefault();
  if (submit.disabled) return;
  const query = input.value.trim(); results.replaceChildren();
  if (!query) { status.textContent = "Enter at least one interest before searching."; input.focus(); return; }
  submit.disabled = true; status.textContent = "Searching pathways…";
  try {
    const response = await fetch(`/api/match?${new URLSearchParams({q: query})}`, {headers: {Accept: "application/json"}, cache: "no-store", signal: AbortSignal.timeout(12000)});
    if (!response.ok) throw new Error("Search unavailable");
    const matches = normalize(await response.json());
    render(matches);
    status.textContent = matches.length ? `${matches.length} suggested ${matches.length === 1 ? "pathway" : "pathways"}.` : "No matching pathways found. Try different interests.";
  } catch {
    status.textContent = "Search is unavailable or the response could not be verified. Please try again later.";
  } finally { submit.disabled = false; }
});
