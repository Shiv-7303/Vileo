import subprocess
import json
import os
import sys

def render_remotion(storyboard: dict, job_dir: str) -> str:
    # Convert job_dir to absolute paths to prevent issues with changing cwd
    absolute_job_dir = os.path.abspath(job_dir)
    video_raw_path = os.path.join(absolute_job_dir, "video_raw.mp4")
    voice_path = os.path.join(absolute_job_dir, "voice.mp3")
    
    job_dir_url = job_dir.replace("\\", "/")
    
    # Format voice path as an HTTP URL so Remotion can download it without security restrictions
    voice_uri = ""
    if os.path.exists(voice_path):
        voice_uri = f"http://localhost:5000/{job_dir_url}/voice.mp3"

    # We need to rewrite screenshot paths in the storyboard scenes to HTTP URLs
    rendered_scenes = []
    for scene in storyboard.get("scenes", []):
        scene_copy = scene.copy()
        
        screenshot_rel = os.path.join(job_dir, "site.png")
        if os.path.exists(os.path.abspath(screenshot_rel)):
            scene_copy["screenshotPath"] = f"http://localhost:5000/{job_dir_url}/site.png"
        else:
            scene_copy["screenshotPath"] = ""
            
        rendered_scenes.append(scene_copy)

    # Remotion render command
    # Using shell=True for Windows compatibility with npm/npx resolving
    cmd = [
        "npx", "remotion", "render",
        "src/Root.tsx",
        "LaunchVideo",
        video_raw_path,
        "--port=3005",
        "--props", json.dumps({
            "scenes": rendered_scenes,
            "voicePath": voice_uri
        })
    ]

    print(f"Triggering Remotion render command: {' '.join(cmd)}")
    
    # We execute from the 'remotion' subfolder
    remotion_dir = os.path.abspath(os.path.join(os.path.dirname(__file__), "..", "remotion"))
    
    # Use shell=True on Windows
    use_shell = sys.platform.startswith("win")

    result = subprocess.run(
        cmd,
        cwd=remotion_dir,
        capture_output=True,
        text=True,
        shell=use_shell,
        timeout=300 # 5 min timeout
    )

    if result.returncode != 0:
        print(f"Error rendering Remotion:")
        print(f"STDOUT:\n{result.stdout}")
        print(f"STDERR:\n{result.stderr}")
        raise RuntimeError(f"Remotion rendering failed with exit code {result.returncode}. Stderr: {result.stderr}")

    print(f"Remotion finished rendering successfully: {video_raw_path}")
    return video_raw_path
