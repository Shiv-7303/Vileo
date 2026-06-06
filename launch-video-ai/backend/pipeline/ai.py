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

Formulate the positioning profile of the product. Return ONLY a valid JSON object matching the following structure. Do not include markdown code block syntax.

Required JSON Schema:
{{
  "product_name": "Name of the product/SaaS",
  "tagline": "A punchy, clear, modern 1-sentence description",
  "problem": "What is the core pain point or frustration the user is experiencing before using this?",
  "competitors_gap": "What are the 'old ways' (e.g., manual work, messy spreadsheets, specific slow tools) and why do they fail?",
  "dream_outcome": "What is the ideal state the user achieves with this product?",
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
You are a premium video director creating a high-converting 5-scene explainer video based on the psychological framework: Problem, Gap, Dream Outcome, Product Reveal, Scale+CTA.
The narration and text must be in highly attractive and simple English so anyone can understand it.

Use the following analysis of the product:
Product Name: {understanding.get('product_name', '')}
Tagline: {understanding.get('tagline', '')}
Problem: {understanding.get('problem', '')}
The Gap (Old Ways): {understanding.get('competitors_gap', '')}
Dream Outcome: {understanding.get('dream_outcome', '')}
CTA Text: {understanding.get('cta_text', '')}
Brand Color: {understanding.get('brand_color', '#6366F1')}

Create a storyboard consisting of exactly 5 scenes. 
Return ONLY a valid JSON object with the structure described below. No markdown backticks.

Required JSON Schema:
{{
  "brandColor": "{understanding.get('brand_color', '#6366F1')}",
  "scenes": [
    {{
      "id": 1,
      "type": "problem",
      "headline": "A short, punchy sentence highlighting the core pain point (max 8 words)",
      "narration": "Narration script. Make them feel the pain. (~10-15 words)",
      "duration_seconds": 6
    }},
    {{
      "id": 2,
      "type": "gap",
      "headline": "The 'old way' is failing",
      "old_ways": ["e.g., Messy Spreadsheets", "e.g., Slow Manual Work", "e.g., Disconnected Tools"],
      "narration": "Narration script. Explain why the current solutions aren't enough. (~12-18 words)",
      "duration_seconds": 7
    }},
    {{
      "id": 3,
      "type": "outcome",
      "headline": "A highly attractive, simple statement describing the dream outcome",
      "narration": "Narration script. Put the buyer in the driving seat of success. (~12-18 words)",
      "duration_seconds": 6
    }},
    {{
      "id": 4,
      "type": "reveal",
      "product_name": "{understanding.get('product_name', '')}",
      "tagline": "{understanding.get('tagline', '')}",
      "narration": "Introduce the solution now that desire is built. (~10-15 words)",
      "duration_seconds": 8
    }},
    {{
      "id": 5,
      "type": "cta",
      "headline": "Prove scale or final hook (e.g., Join 10,000+ creators)",
      "ctaText": "{understanding.get('cta_text', 'Get Started')}",
      "narration": "Final closing statement and clear call to action. (~10-15 words)",
      "duration_seconds": 6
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
