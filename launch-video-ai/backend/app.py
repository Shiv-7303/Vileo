import os
import uuid
import asyncio
from threading import Thread
from flask import Flask, request, jsonify, send_from_directory, send_file
from flask_cors import CORS

# Import pipeline modules
from pipeline.crawler import crawl_site
from pipeline.ai import understand_website, generate_storyboard
from pipeline.tts import generate_voice_sync
from pipeline.compositor import render_remotion
from pipeline.renderer import mux_audio_video

app = Flask(__name__)
# Enable CORS for all origins to allow Remotion headless browser to fetch assets
CORS(app)

# Global job store (in-memory for MVP)
jobs = {}

def run_pipeline(url: str, job_id: str, job_dir: str):
    try:
        # Step 1: Crawling Website
        print(f"[Job {job_id}] Step 1: Crawling site '{url}'")
        jobs[job_id] = {"status": "crawling"}
        
        page_data = asyncio.run(crawl_site(url, job_dir))

        # Step 2: AI Analysis / Gemini website positioning
        print(f"[Job {job_id}] Step 2: Analyzing website positioning")
        jobs[job_id] = {"status": "analyzing"}
        understanding = understand_website(page_data, job_dir)

        # Step 3: Storyboard creation
        print(f"[Job {job_id}] Step 3: Creating storyboard")
        jobs[job_id] = {"status": "storyboard"}
        storyboard = generate_storyboard(understanding, job_dir)

        # Step 4: Voiceover creation (Edge TTS)
        print(f"[Job {job_id}] Step 4: Generating AI voiceover")
        jobs[job_id] = {"status": "voice"}
        voice_path = generate_voice_sync(storyboard, job_dir)

        # Step 5: Compositor rendering (Remotion)
        print(f"[Job {job_id}] Step 5: Rendering video in Remotion")
        jobs[job_id] = {"status": "rendering"}
        raw_video = render_remotion(storyboard, page_data, job_dir)

        # Step 6: Final Muxing (FFmpeg)
        print(f"[Job {job_id}] Step 6: Muxing audio & video")
        jobs[job_id] = {"status": "muxing"}
        final_video_path = os.path.join(job_dir, "final.mp4")
        mux_audio_video(raw_video, voice_path, final_video_path)

        # Pipeline Done
        print(f"[Job {job_id}] Pipeline completed successfully! File: {final_video_path}")
        jobs[job_id] = {
            "status": "done",
            "video_path": final_video_path
        }

    except Exception as e:
        print(f"[Job {job_id}] Error in pipeline: {e}")
        import traceback
        traceback.print_exc()
        jobs[job_id] = {
            "status": "error",
            "message": str(e)
        }

@app.route("/api/generate", methods=["POST"])
def generate_video():
    data = request.get_json() or {}
    url = data.get("url")
    if not url:
        return jsonify({"error": "URL parameter is required"}), 400

    job_id = str(uuid.uuid4())
    job_dir = os.path.join("jobs", job_id)
    os.makedirs(job_dir, exist_ok=True)

    # Initialize status
    jobs[job_id] = {"status": "crawling"}

    # Start the pipeline in a background thread to prevent blocking
    thread = Thread(target=run_pipeline, args=(url, job_id, job_dir))
    thread.start()

    return jsonify({"job_id": job_id}), 202

@app.route("/api/status/<job_id>", methods=["GET"])
def get_status(job_id):
    job = jobs.get(job_id)
    if not job:
        return jsonify({"error": "Job not found"}), 404

    status = job["status"]
    response = {"status": status}
    
    if status == "done":
        response["video_url"] = f"/api/download/{job_id}"
    elif status == "error":
        response["message"] = job.get("message", "An unknown error occurred during generation.")

    return jsonify(response)

@app.route("/api/download/<job_id>", methods=["GET"])
def download_video(job_id):
    job = jobs.get(job_id)
    if not job or job["status"] != "done":
        return jsonify({"error": "Video not ready or job not found"}), 404

    video_path = job.get("video_path")
    if not video_path or not os.path.exists(video_path):
        return jsonify({"error": "Video file not found on server"}), 500

    # Return the file as an attachment to trigger download
    return send_file(
        os.path.abspath(video_path),
        mimetype="video/mp4",
        as_attachment=True,
        download_name="launch-video.mp4"
    )

# Static serving of jobs directory for debugging and asset viewing
@app.route("/jobs/<path:filename>", methods=["GET"])
def serve_jobs(filename):
    return send_from_directory("jobs", filename)

if __name__ == "__main__":
    # Ensure jobs folder exists
    os.makedirs("jobs", exist_ok=True)
    print("Flask server running on port 5000...")
    app.run(port=5000, debug=True)
