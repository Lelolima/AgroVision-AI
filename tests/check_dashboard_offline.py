"""Browser smoke test: CHROME_PATH=/path/to/chromium python tests/check_dashboard_offline.py."""
import os
from pathlib import Path

from playwright.sync_api import expect, sync_playwright

ROOT = Path(__file__).resolve().parents[1]


def main():
    with sync_playwright() as playwright:
        executable = os.getenv("CHROME_PATH")
        browser = playwright.chromium.launch(executable_path=executable)
        page = browser.new_page(offline=True, reduced_motion="reduce")
        errors = []
        requests = []
        page.on("pageerror", lambda error: errors.append(str(error)))
        page.on("console", lambda message: errors.append(message.text) if message.type == "error" else None)
        page.on("request", lambda request: requests.append(request.url)
                if request.url.startswith(("http:", "https:")) else None)
        page.goto((ROOT / "web" / "index.html").as_uri())
        loc = page.locator
        expect(loc("#total-animals")).to_have_text("2")
        expect(loc("#avg-weight")).to_have_text("150 kg")
        expect(loc("#behavior-status")).to_have_text("Sem predominância")
        expect(loc("#animals-layer > g")).to_have_count(2)
        page.click("#next-demo")
        expect(loc("#total-animals")).to_have_text("3")
        expect(loc("#behavior-status")).to_have_text("alimentando")
        expect(loc("#activity-counts > li")).to_have_count(2)
        page.click("#next-demo")
        expect(loc("#total-animals")).to_have_text("0")
        expect(loc("#avg-weight")).to_have_text("—")
        expect(loc("#behavior-status")).to_have_text("Sem dados")
        expect(loc("#next-demo")).to_be_disabled()
        expect(loc("#play-demo")).to_be_disabled()
        page.click("#reset-demo")
        expect(loc("#log-container > p")).to_have_count(1)
        expect(loc("#total-animals")).to_have_text("2")
        page.click("#play-demo")
        page.click("#pause-demo")
        page.wait_for_timeout(1900)  # um intervalo inteiro, para provar que não avançou
        expect(loc("#total-animals")).to_have_text("2")
        page.click("#play-demo")
        expect(loc("#total-animals")).to_have_text("3")
        expect(loc("#total-animals")).to_have_text("0")
        expect(loc("#pause-demo")).to_be_disabled()
        assert not errors and not requests, (errors, requests)
        print("OK: 2 → 3 → 0, métricas, controles e zero tráfego HTTP(S).")
        browser.close()


if __name__ == "__main__":
    main()
