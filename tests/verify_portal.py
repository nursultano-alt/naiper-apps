import os
import sys
import threading
import http.server
import socketserver
from pathlib import Path
from playwright.sync_api import sync_playwright

sys.stdout.reconfigure(encoding="utf-8")

ROOT = Path(__file__).resolve().parent.parent
DIST = ROOT / "dist"
TMP = ROOT / ".tmp"
TMP.mkdir(exist_ok=True)

CLEAN_ROUTES = {
    "/": "index.html",
    "/index": "index.html",
    "/apps": "apps.html",
    "/download": "download.html",
    "/guide": "guide.html",
    "/architecture": "architecture.html",
    "/faq": "faq.html",
    "/support": "support.html",
}


class PortalHandler(http.server.SimpleHTTPRequestHandler):
    def __init__(self, *args, **kwargs):
        super().__init__(*args, directory=str(DIST), **kwargs)

    def translate_path(self, path):
        clean = path.split("?", 1)[0].split("#", 1)[0]
        if clean != "/" and clean.endswith("/"):
            clean = clean[:-1]
        if clean in CLEAN_ROUTES:
            path = "/" + CLEAN_ROUTES[clean]
        return super().translate_path(path)

    def log_message(self, format, *args):
        pass


def main():
    with socketserver.TCPServer(("127.0.0.1", 0), PortalHandler) as httpd:
        port = httpd.server_address[1]
        thread = threading.Thread(target=httpd.serve_forever, daemon=True)
        thread.start()
        base = f"http://127.0.0.1:{port}"

        with sync_playwright() as p:
            browser = p.chromium.launch()
            context = browser.new_context(viewport={"width": 1440, "height": 900})
            page = context.new_page()

            console_errors = []
            page_errors = []
            failed_reqs = []

            page.on("console", lambda msg: console_errors.append(f"{page.url}: {msg.text}") if msg.type == "error" else None)
            page.on("pageerror", lambda err: page_errors.append(f"{page.url}: {err}"))
            page.on("response", lambda res: failed_reqs.append(f"{res.status} {res.url}") if res.status >= 400 else None)

            routes = ["/", "/apps", "/download", "/guide", "/architecture", "/faq", "/support"]

            for route in routes:
                resp = page.goto(base + route, wait_until="networkidle")
                assert resp and resp.status == 200, f"Bad status for {route}: {resp.status if resp else None}"
                overflow = page.evaluate("document.documentElement.scrollWidth > window.innerWidth")
                assert not overflow, f"Desktop horizontal overflow on {route}"
                broken_imgs = page.evaluate(
                    "Array.from(document.images).filter(i => !i.complete || i.naturalWidth === 0).map(i => i.src)"
                )
                assert not broken_imgs, f"Broken images on {route}: {broken_imgs}"

            # 1. Theme switch & persistence
            page.goto(base + "/", wait_until="networkidle")
            page.click('[data-set-theme="sand"]')
            assert page.get_attribute("html", "data-theme") == "sand"
            page.screenshot(path=str(TMP / "home_sand_desktop.png"))
            page.click('[data-set-theme="obsidian"]')
            assert page.get_attribute("html", "data-theme") == "obsidian"
            page.screenshot(path=str(TMP / "home_obsidian_desktop.png"))

            # 2. Showcase tabs on / (click + keyboard ArrowRight)
            page.click('[data-stage-tab]:nth-child(3)')
            assert "tv" in page.get_attribute("#stageImg", "src")
            page.locator('[data-stage-tab]:nth-child(3)').press("ArrowRight")
            assert "student" in page.get_attribute("#stageImg", "src")

            # 2b. Sticky header check after scroll
            page.evaluate("window.scrollTo(0, 600)")
            header_top = page.evaluate("document.querySelector('.site-header').getBoundingClientRect().top")
            assert 0 <= header_top <= 20, f"Sticky header failed, top={header_top}"
            page.evaluate("window.scrollTo(0, 0)")

            # 3. Apps filter on /apps
            page.goto(base + "/apps", wait_until="networkidle")
            page.click('[data-app-filter="active-dev"]')
            visible_apps = page.locator("[data-app-tags]:not(.hide)").count()
            assert visible_apps == 1, f"Expected 1 active-dev app, got {visible_apps}"
            page.click('[data-app-filter="all"]')
            assert page.locator("[data-app-tags]:not(.hide)").count() == 5

            # 4. Download stub modal on /download
            page.goto(base + "/download", wait_until="networkidle")
            page.click('[data-stub-download="Кэрин — установщик.exe"]')
            assert "is-open" in (page.get_attribute("#stubModal", "class") or "")
            page.screenshot(path=str(TMP / "download_stub_modal.png"))
            page.click('#stubModal [data-close-modal]')
            assert "is-open" not in (page.get_attribute("#stubModal", "class") or "")

            # 5. Architecture SVG
            page.goto(base + "/architecture", wait_until="networkidle")
            assert page.locator("svg rect").count() >= 5
            page.screenshot(path=str(TMP / "architecture_desktop.png"))

            # 6. FAQ filter & search
            page.goto(base + "/faq", wait_until="networkidle")
            page.click('[data-faq-cat="network"]')
            net_count = page.locator("[data-faq-item]:not(.hide)").count()
            assert net_count >= 2, f"Expected >=2 network FAQs, got {net_count}"
            page.click('[data-faq-cat="all"]')
            page.fill("#faqSearch", "nursultan.o@portalcollege.com")
            assert page.locator("[data-faq-item]:not(.hide)").count() >= 1

            # 7. Support composer
            page.goto(base + "/support", wait_until="networkidle")
            page.fill("#supTitle", "Тестовый баг-репорт")
            page.fill("#supBody", "Шаги воспроизведения: шаг 1, шаг 2.")
            gmail_href = page.get_attribute("#supGmailBtn", "href") or ""
            mailto_href = page.get_attribute("#supMailtoBtn", "href") or ""
            assert "nursultan.o%40portalcollege.com" in gmail_href
            assert "mailto:nursultan.o@portalcollege.com" in mailto_href

            # 8. Mobile viewport checks
            mobile_ctx = browser.new_context(viewport={"width": 390, "height": 844})
            mpage = mobile_ctx.new_page()
            mpage.on("console", lambda msg: console_errors.append(f"mobile {mpage.url}: {msg.text}") if msg.type == "error" else None)
            mpage.on("pageerror", lambda err: page_errors.append(f"mobile {mpage.url}: {err}"))
            for route in routes:
                mpage.goto(base + route, wait_until="networkidle")
                overflow = mpage.evaluate("document.documentElement.scrollWidth > window.innerWidth")
                assert not overflow, f"Mobile horizontal overflow on {route}"
            mpage.click("#burgerBtn")
            assert "is-open" in (mpage.get_attribute("#mobileDrawer", "class") or "")
            mpage.screenshot(path=str(TMP / "home_mobile.png"))

            browser.close()

        httpd.shutdown()

    assert not console_errors, f"Console errors: {console_errors}"
    assert not page_errors, f"Page errors: {page_errors}"
    assert not failed_reqs, f"Failed requests: {failed_reqs}"
    print("ALL PLAYWRIGHT CHECKS PASSED (7 routes desktop + mobile, 0 errors, 0 overflow, all interactions ok)")


if __name__ == "__main__":
    main()
