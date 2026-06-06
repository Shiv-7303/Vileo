import asyncio
import os
import edge_tts

async def generate_voice(storyboard: dict, job_dir: str) -> str:
    output_path = os.path.join(job_dir, "voice.mp3")
    
    # Extract and join narrations from all scenes
    scenes = storyboard.get("scenes", [])
    narrations = [s.get("narration", "").strip() for s in scenes]
    # Filter empty ones
    narrations = [n for n in narrations if n]
    
    if not narrations:
        print("Warning: No narration found in storyboard. Skipping voice generation.")
        return ""
        
    narration_text = ". ".join(narrations)
    print(f"Generating voiceover: '{narration_text[:100]}...'")

    # Set up Edge TTS
    # en-US-AndrewNeural is a calm, professional male voice
    voice = "en-US-AndrewNeural"
    
    # Add retry logic in case of temporary network glitches
    attempts = 3
    for attempt in range(attempts):
        try:
            communicate = edge_tts.Communicate(narration_text, voice)
            await communicate.save(output_path)
            
            # Verify file exists and is not empty
            if os.path.exists(output_path) and os.path.getsize(output_path) > 0:
                print(f"Successfully generated voiceover at {output_path}")
                return output_path
            raise FileNotFoundError("TTS output file was not created or is empty.")
        except Exception as e:
            print(f"Edge TTS attempt {attempt + 1} failed: {e}")
            if attempt < attempts - 1:
                await asyncio.sleep(2)
            else:
                print("Warning: Edge TTS failed completely. Falling back to silent video.")
                return ""
                
    return ""

def generate_voice_sync(storyboard: dict, job_dir: str) -> str:
    try:
        return asyncio.run(generate_voice(storyboard, job_dir))
    except RuntimeError:
        # Fallback if there is already an event loop running in the current thread
        loop = asyncio.new_event_loop()
        try:
            return loop.run_until_complete(generate_voice(storyboard, job_dir))
        finally:
            loop.close()
