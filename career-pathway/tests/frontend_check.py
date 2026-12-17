"""Isolated browser fixture tests; not a real backend integration test."""
from pathlib import Path
import shutil
from playwright.sync_api import sync_playwright, expect

ROOT = Path(__file__).resolve().parents[2]
FRONTEND = ROOT / "career-pathway" / "frontend"
source = "https://www.bls.gov/ooh/computer-and-information-technology/network-and-computer-systems-administrators.htm"
fixture = {"title": "Network and Computer Systems Administrator", "reason": "Network maintenance overlaps the query.", "sources": [{"title": "BLS original source", "url": source}]}
with sync_playwright() as p:
    exe = shutil.which("chromium") or shutil.which("google-chrome")
    browser = p.chromium.launch(executable_path=exe) if exe else p.chromium.launch()
    page = browser.new_page(viewport={"width": 360, "height": 800})
    html = (FRONTEND / "index.html").read_text(encoding="utf-8")
    html = html.replace('<link rel="stylesheet" href="styles.css"><script src="app.js" defer></script>', '')
    page.set_content(html)
    page.add_style_tag(path=str(FRONTEND / "styles.css"))
    page.evaluate("""fixture => {
      window.fixtureState = {matches: [fixture], status: 200, query: ''};
      window.fetch = async (url) => {
        if (String(url).startsWith("/api/catalog")) return {ok: true, json: async () => []};
        window.fixtureState.query = url;
        return {ok: window.fixtureState.status === 200, json: async () => ({matches: window.fixtureState.matches})};
      };
    }""", fixture)
    page.add_script_tag(path=str(FRONTEND / "app.js"))
    page.locator("#interests").focus()
    expect(page.locator("#interests")).to_be_focused()
    page.keyboard.type("network & servers")
    page.keyboard.press("Tab")
    expect(page.locator("#submit")).to_be_focused()
    page.keyboard.press("Enter")
    expect(page.locator("#status")).to_have_text("1 suggested pathway.")
    assert "q=network+%26+servers" in page.evaluate("window.fixtureState.query")
    expect(page.locator("article h3")).to_have_text(fixture["title"])
    expect(page.locator("article p")).to_contain_text(fixture["reason"])
    expect(page.locator("#results article .source-list a")).to_have_attribute("href", source)
    assert page.evaluate("document.documentElement.scrollWidth <= innerWidth")
    page.keyboard.press("Tab")
    # Depending on browser focus after disabled button, focus may reset; check link is keyboard reachable.
    for _ in range(15):
        if page.locator("#results article .source-list a").evaluate("el => el === document.activeElement"):
            break
        page.keyboard.press("Tab")
    expect(page.locator("#results article .source-list a")).to_be_focused()
    print("PASS: keyboard search and link focus, encoded query, title/reason/source, 360px layout")
    page.evaluate("window.fixtureState.matches = []")
    page.locator("#submit").click()
    expect(page.locator("#status")).to_contain_text("No matching pathways")
    expect(page.locator("article")).to_have_count(0)
    print("PASS: no matches")
    page.evaluate("value => window.fixtureState.matches = value", [{**fixture, "sources": []}])
    page.locator("#submit").click()
    expect(page.locator("#status")).to_contain_text("unavailable")
    expect(page.locator("article")).to_have_count(0)
    page.evaluate("value => window.fixtureState.matches = value", [{**fixture, "sources": [{"title": "bad", "url": "javascript:alert(1)"}]}])
    page.locator("#submit").click()
    expect(page.locator("#status")).to_contain_text("unavailable")
    expect(page.locator("article")).to_have_count(0)
    print("PASS: missing and unsafe citation rejected")
    page.evaluate("value => {window.fixtureState.matches = value; window.fixtureState.status = 503;}", [fixture])
    page.locator("#submit").click()
    expect(page.locator("#status")).to_contain_text("unavailable")
    expect(page.locator("article")).to_have_count(0)
    print("PASS: server error")
    page.locator("#interests").fill("   ")
    page.locator("#submit").click()
    expect(page.locator("#status")).to_contain_text("Enter at least one interest")
    print("PASS: whitespace query")
    browser.close()
