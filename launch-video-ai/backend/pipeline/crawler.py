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
            page = await browser.new_page(
                user_agent="Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36"
            )
            await page.set_viewport_size({"width": 1280, "height": 720})
            
            print(f"Scraping website: {url}")
            try:
                await page.goto(url, wait_until="load", timeout=30000)
            except Exception as e:
                print(f"Warning during page load: {e}. Continuing anyway since DOM might be ready.")
                
            # Wait for Cloudflare / bot challenges to pass
            # Check if page title is a known challenge page
            for attempt in range(6):
                title = await page.title()
                title_lower = title.lower().strip()
                if any(challenge in title_lower for challenge in ["just a moment", "checking your browser", "attention required", "please wait", "verify you are human"]):
                    print(f"Detected bot challenge page (attempt {attempt+1}/6): '{title}'. Waiting 5s...")
                    await asyncio.sleep(5)
                else:
                    break
            
            await asyncio.sleep(2)  # Additional wait for animations/dynamic components
            
            # Title
            data["title"] = await page.title()
            
            # Meta Description
            try:
                meta_loc = page.locator('meta[name="description"]')
                if await meta_loc.count() > 0:
                    data["meta_description"] = await meta_loc.first.get_attribute("content") or ""
            except Exception as e:
                print(f"Warning: Failed to fetch meta description: {e}")

            # OG Title / OG Description fallbacks
            try:
                og_title = page.locator('meta[property="og:title"]')
                if await og_title.count() > 0 and not data["title"]:
                    data["title"] = await og_title.first.get_attribute("content") or ""
                og_desc = page.locator('meta[property="og:description"]')
                if await og_desc.count() > 0 and not data["meta_description"]:
                    data["meta_description"] = await og_desc.first.get_attribute("content") or ""
            except Exception:
                pass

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
                body_text = re.sub(r'\s+', ' ', body_text).strip()
                data["body_text"] = body_text[:3000]
            except Exception as e:
                print(f"Warning: Failed to extract body text: {e}")

            # Validate we actually got content (not a blocked/challenge page)
            has_content = bool(data["headings"]) or len(data["body_text"]) > 50
            if not has_content:
                print(f"WARNING: Very little content extracted from {url}. The site may be blocking bots (Cloudflare, CAPTCHA, etc.).")
                # Still continue — the AI will work with whatever we have + the screenshot

            # Screenshot
            screenshot_file = os.path.join(job_dir, "site.png")
            try:
                await page.screenshot(path=screenshot_file, full_page=True, timeout=10000)
                data["screenshot_path"] = f"{job_dir}/site.png"
                
                # Extract brand color — prefer a vibrant color, not background white/gray
                from colorthief import ColorThief
                color_thief = ColorThief(screenshot_file)
                
                # Get a palette of colors and pick the most vibrant one
                try:
                    palette = color_thief.get_palette(color_count=6, quality=1)
                except Exception:
                    palette = [color_thief.get_color(quality=1)]
                
                # Filter out colors that are too light (backgrounds) or too dark
                def is_usable(rgb):
                    r, g, b = rgb
                    luminance = (0.299 * r + 0.587 * g + 0.114 * b) / 255
                    # Reject very light (>0.85) and very dark (<0.1) colors
                    if luminance > 0.85 or luminance < 0.1:
                        return False
                    # Reject grays (low saturation)
                    max_c = max(r, g, b)
                    min_c = min(r, g, b)
                    if max_c - min_c < 30:
                        return False
                    return True
                
                usable = [c for c in palette if is_usable(c)]
                chosen = usable[0] if usable else palette[0]
                data["brand_color"] = f"#{chosen[0]:02x}{chosen[1]:02x}{chosen[2]:02x}"
            except Exception as e:
                print(f"Warning: Screenshot or color extraction failed: {e}")
                data["screenshot_path"] = ""
                data["brand_color"] = "#6366F1"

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

