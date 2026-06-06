import asyncio
import json
import os
import re
from playwright.async_api import async_playwright

def validate_url(url: str) -> bool:
    # Basic URL validation regex
    pattern = re.compile(
        r'^(?:http|ftp)s?://' # http:// or https://
        r'(?:(?:[A-Z0-9](?:[A-Z0-9-]{0,61}[A-Z0-9])?\.)+(?:[A-Z]{2,6}\.?|[A-Z0-9-]{2,}\.?)|' # domain...
        r'localhost|' # localhost...
        r'\d{1,3}\.\d{1,3}\.\d{1,3}\.\d{1,3})' # ...or ip
        r'(?::\d+)?' # optional port
        r'(?:/?|[/?]\S+)$', re.IGNORECASE)
    return bool(pattern.match(url))

async def crawl_site(url: str, job_dir: str) -> dict:
    if not validate_url(url):
        raise ValueError(f"Invalid URL provided: '{url}'")

    data = {
        "title": "",
        "meta_description": "",
        "headings": [],
        "body_text": "",
        "screenshot_path": ""
    }

    async with async_playwright() as p:
        browser = await p.chromium.launch(headless=True)
        try:
            page = await browser.new_page()
            await page.set_viewport_size({"width": 1280, "height": 720})
            
            print(f"Scraping website: {url}")
            # Wait up to 30s for network idle
            try:
                await page.goto(url, wait_until="load", timeout=30000)
            except Exception as e:
                print(f"Warning during page load: {e}. Continuing anyway since DOM might be ready.")
                
            await asyncio.sleep(2)  # Additional wait for animations/dynamic components to settle
            
            # Title
            data["title"] = await page.title()
            
            # Meta Description
            try:
                meta_loc = page.locator('meta[name="description"]')
                if await meta_loc.count() > 0:
                    data["meta_description"] = await meta_loc.first.get_attribute("content") or ""
            except Exception as e:
                print(f"Warning: Failed to fetch meta description: {e}")

            # Headings (H1 and first 5 H2)
            try:
                h1_elements = await page.locator("h1").all_inner_texts()
                h1s = [h.strip() for h in h1_elements if h.strip()]
                
                h2_elements = await page.locator("h2").all_inner_texts()
                h2s = [h.strip() for h in h2_elements if h.strip()][:5]
                
                data["headings"] = h1s + h2s
            except Exception as e:
                print(f"Warning: Failed to extract headings: {e}")

            # Body Text (first 3000 characters)
            try:
                body_elem = page.locator("body")
                body_text = await body_elem.inner_text()
                # Clean up multiple newlines/whitespaces
                body_text = re.sub(r'\s+', ' ', body_text).strip()
                data["body_text"] = body_text[:3000]
            except Exception as e:
                print(f"Warning: Failed to extract body text: {e}")

            # Screenshot (Optional)
            screenshot_file = os.path.join(job_dir, "site.png")
            try:
                # We do a standard page screenshot rather than a full_page screenshot if the page is too long,
                # because long screenshots can crash or render weirdly in video compositions. 
                # Let's take a viewport-size screenshot (1280x720) or slightly longer.
                # Actually, the checklist says page.screenshot(path=..., full_page=True). Let's do a full_page screenshot.
                await page.screenshot(path=screenshot_file, full_page=True, timeout=10000)
                data["screenshot_path"] = f"{job_dir}/site.png"
            except Exception as e:
                print(f"Warning: Screenshot failed: {e}. Continuing without screenshot.")
                data["screenshot_path"] = ""

        except Exception as e:
            print(f"Error crawling site: {e}")
            raise e
        finally:
            await browser.close()

    # Save to disk
    page_data_path = os.path.join(job_dir, "page_data.json")
    with open(page_data_path, "w", encoding="utf-8") as f:
        json.dump(data, f, indent=2, ensure_ascii=False)

    return data
