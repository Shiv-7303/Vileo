import os
import json
import re
import time
import google.generativeai as genai
from dotenv import load_dotenv

# Load env variables
load_dotenv()

# Configure Google Gemini
api_key = os.getenv("GEMINI_API_KEY")
if api_key:
    genai.configure(api_key=api_key)

def clean_json_response(text: str) -> str:
    # Remove markdown code blocks if present
    text = text.strip()
    match = re.search(r'```(?:json)?\s*([\s\S]*?)\s*```', text)
    if match:
        return match.group(1).strip()
    return text

def call_gemini_with_retry(prompt: str, attempts: int = 3, delay: float = 2.0) -> str:
    model_name = "gemini-2.5-flash"
    
    # Initialize the model inside the call to pick up runtime environment changes if needed
    model = genai.GenerativeModel(model_name)
    
    last_err = None
    for attempt in range(attempts):
        try:
            response = model.generate_content(prompt)
            if response and response.text:
                return response.text
            raise ValueError("Empty response received from Gemini.")
        except Exception as e:
            print(f"Gemini API attempt {attempt + 1} failed: {e}")
            last_err = e
            if attempt < attempts - 1:
                time.sleep(delay)
    raise last_err or RuntimeError("Failed to query Gemini API after retries.")

def understand_website(page_data: dict, job_dir: str) -> dict:
    prompt = f"""
You are a world-class SaaS copywriter and brand positioning expert.
Analyze the following crawled data from a website:

Title: {page_data.get('title', '')}
Description: {page_data.get('meta_description', '')}
Headings: {", ".join(page_data.get('headings', []))}
Sample Page Content: {page_data.get('body_text', '')}

CRITICAL RULES:
- NEVER invent or hallucinate a product name. Extract it directly from the title, headings, or body text.
- If the content is empty or unclear (e.g., the site blocked the crawler), use the domain name from the title as the product name.
- All information must be derived from the provided data, not made up.

Formulate the positioning profile of the product. Return ONLY a valid JSON object matching the following structure. Do not include markdown code block syntax.

Required JSON Schema:
{{
  "product_name": "Name of the product/SaaS",
  "tagline": "A punchy, clear, modern 1-sentence description",
  "problem": "What is the core pain point or frustration the user is experiencing before using this?",
  "competitors_gap": "What are the 'old ways' (e.g., manual work, messy spreadsheets, specific slow tools) and why do they fail?",
  "dream_outcome": "What is the ideal state the user achieves with this product?",
  "features": [
    "Feature 1 - brief name and 1-line benefit",
    "Feature 2 - brief name and 1-line benefit",
    "Feature 3 - brief name and 1-line benefit"
  ],
  "key_stat": "A compelling number or statistic about the product or industry (e.g., 10x faster, 83% time saved, 50k+ users)",
  "social_proof": "A trust-building fact, user count, or testimonial-style statement",
  "cta_text": "e.g., Start Free, Get Started, Book a Demo",
  "brand_color": "{page_data.get('brand_color', '#6366F1')}"
}}
"""
    raw_response = call_gemini_with_retry(prompt)
    cleaned_response = clean_json_response(raw_response)
    
    try:
        understanding = json.loads(cleaned_response)
    except json.JSONDecodeError as e:
        print(f"Error: Failed to parse Gemini response as JSON. Raw response:\n{raw_response}")
        raise ValueError(f"Gemini output is not valid JSON: {e}")

    # Save understanding.json
    out_path = os.path.join(job_dir, "understanding.json")
    with open(out_path, "w", encoding="utf-8") as f:
        json.dump(understanding, f, indent=2, ensure_ascii=False)

    return understanding

def generate_storyboard(understanding: dict, job_dir: str) -> dict:
    prompt = f"""
You are a premium video director creating a fast-paced, high-converting explainer video.
The video must feel like a professional After Effects production with rapid scene changes.
The narration and text must be in highly attractive and simple English so anyone can understand it.

Use the following analysis of the product:
Product Name: {understanding.get('product_name', '')}
Tagline: {understanding.get('tagline', '')}
Problem: {understanding.get('problem', '')}
The Gap (Old Ways): {understanding.get('competitors_gap', '')}
Dream Outcome: {understanding.get('dream_outcome', '')}
Features: {json.dumps(understanding.get('features', []))}
Key Stat: {understanding.get('key_stat', '')}
Social Proof: {understanding.get('social_proof', '')}
CTA Text: {understanding.get('cta_text', '')}
Brand Color: {understanding.get('brand_color', '#6366F1')}

Create a storyboard with exactly 11 scenes. Each scene is 2-4 seconds for a fast-cut pacing.
Use a MIX of these scene types for maximum visual variety:

AVAILABLE SCENE TYPES:
- "hook": Opening 1-liner to grab attention. Fields: headline (max 6 words)
- "problem": Agitate the pain point. Fields: headline (max 8 words)
- "stat": A bold number or statistic. Fields: number (e.g. "83%", "10x", "3hrs"), subtitle (context)
- "gap": Show why old solutions fail. Fields: headline, old_ways (array of 3 short strings)
- "feature": Highlight one key capability. Fields: headline (max 8 words), subtitle (max 15 words)
- "outcome": The dream state. Fields: headline (max 10 words)
- "social_proof": A trust-building quote or fact. Fields: headline (the quote), subtitle (attribution)
- "reveal": Product reveal with screenshot. Fields: product_name, tagline
- "cta": Final call to action. Fields: headline (max 8 words), ctaText (button text)

RULES:
- Every scene MUST have a "narration" field (8-15 words, simple English)
- Every scene MUST have "duration_seconds" between 2 and 4
- Use each type at most twice (except "feature" which can be used up to 3 times)
- The "reveal" scene must come AFTER building desire (scene 7-9 range)
- The "cta" scene must be the LAST scene
- "old_ways" in gap scene must have exactly 3 items

Return ONLY a valid JSON object. No markdown backticks.

Required JSON Schema:
{{
  "brandColor": "{understanding.get('brand_color', '#6366F1')}",
  "scenes": [
    {{
      "id": 1,
      "type": "hook",
      "headline": "...",
      "narration": "...",
      "duration_seconds": 3
    }},
    ... (10 more scenes, 11 total)
  ]
}}
"""
    raw_response = call_gemini_with_retry(prompt)
    cleaned_response = clean_json_response(raw_response)
    
    try:
        storyboard = json.loads(cleaned_response)
    except json.JSONDecodeError as e:
        print(f"Error: Failed to parse Gemini storyboard as JSON. Raw response:\n{raw_response}")
        raise ValueError(f"Gemini output is not valid JSON: {e}")

    # Save storyboard.json
    out_path = os.path.join(job_dir, "storyboard.json")
    with open(out_path, "w", encoding="utf-8") as f:
        json.dump(storyboard, f, indent=2, ensure_ascii=False)

    return storyboard
