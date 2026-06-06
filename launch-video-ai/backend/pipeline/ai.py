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

Formulate the positioning profile of the product. Return ONLY a valid JSON object matching the following structure. Do not include markdown code block syntax (like ```json), explanations, or trailing commentary.

Required JSON Schema:
{{
  "product_name": "Name of the product/SaaS",
  "tagline": "A punchy, clear, modern 1-sentence description",
  "target_audience": "Who is this primarily built for?",
  "features": [
    "Feature 1 - brief name and 1-line benefit",
    "Feature 2 - brief name and 1-line benefit",
    "Feature 3 - brief name and 1-line benefit"
  ],
  "tone": "e.g., Professional, minimal, developer-focused, elegant",
  "cta_text": "e.g., Start Free, Get Started, Book a Demo",
  "positioning": "A 2-sentence summary of the core value proposition"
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
    # We will pass screenshot_path dynamically as a HTTP path or relative reference
    # Let's write the storyboard generation prompt
    prompt = f"""
You are a premium video director creating a 4-scene product launch trailer in the style of Linear, Vercel, or Stripe.
The design theme is ultra-minimal, premium, dark mode, with smooth glows.

Use the following positioning analysis of the product:
Product Name: {understanding.get('product_name', '')}
Tagline: {understanding.get('tagline', '')}
Target Audience: {understanding.get('target_audience', '')}
Features: {json.dumps(understanding.get('features', []))}
CTA Text: {understanding.get('cta_text', '')}
Positioning: {understanding.get('positioning', '')}

Create a storyboard consisting of exactly 4 scenes. The narration should be in a calm, professional, confident voiceover (~120 words per minute pacing).
Return ONLY a valid JSON object with the structure described below. No markdown backticks (such as ```json), no intro or outro comments.

Required JSON Schema:
{{
  "scenes": [
    {{
      "id": 1,
      "type": "hero",
      "headline": "A short bold title (max 8 words) introducing the category or hook",
      "subtitle": "A supporting subtitle (max 12 words) explaining what it is",
      "narration": "Narration script for the voiceover. Keep it simple and confident. (~10-15 words)",
      "duration_seconds": 7
    }},
    {{
      "id": 2,
      "type": "feature",
      "headline": "Short title showcasing the key primary feature (max 6 words)",
      "subtitle": "A 1-sentence feature explanation (max 15 words)",
      "narration": "Narration script. Explain the capability and how it works. (~15-20 words)",
      "duration_seconds": 9
    }},
    {{
      "id": 3,
      "type": "benefit",
      "headline": "A benefit-driven title (why it matters, max 8 words)",
      "bullets": [
        "First bullet point outlining a core benefit",
        "Second bullet point outlining a core benefit"
      ],
      "narration": "Narration script. Describe the outcome: efficiency, speed, or growth. (~15-20 words)",
      "duration_seconds": 9
    }},
    {{
      "id": 4,
      "type": "cta",
      "headline": "Closing headline or call-to-value (max 8 words)",
      "ctaText": "{understanding.get('cta_text', 'Get Started')}",
      "narration": "Final closing statement. Call to action. (~10-12 words)",
      "duration_seconds": 7
    }}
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
