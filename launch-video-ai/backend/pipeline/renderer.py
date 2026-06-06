import os
import shutil
import ffmpeg

def mux_audio_video(video_path: str, audio_path: str, output_path: str) -> str:
    # Ensure paths are absolute
    abs_video = os.path.abspath(video_path)
    abs_audio = os.path.abspath(audio_path)
    abs_output = os.path.abspath(output_path)

    # Fallback: if audio path is missing or empty, copy raw video to output
    if not audio_path or not os.path.exists(abs_audio) or os.path.getsize(abs_audio) == 0:
        print("Warning: Audio file is missing or empty. Copying raw video as final output.")
        shutil.copy2(abs_video, abs_output)
        return abs_output

    print(f"Muxing audio and video:\n  Video: {abs_video}\n  Audio: {abs_audio}\n  Output: {abs_output}")

    try:
        # Build ffmpeg input streams
        video_input = ffmpeg.input(abs_video)
        audio_input = ffmpeg.input(abs_audio)

        # Mux them together
        # vcodec="copy" means we don't re-encode the video (very fast)
        # acodec="aac" encodes the voice to AAC format
        # shortest=None ensures we keep the full duration
        stream = ffmpeg.output(
            video_input,
            audio_input,
            abs_output,
            vcodec="copy",
            acodec="aac",
            strict="experimental"
        ).overwrite_output()

        # Run FFmpeg command quietly
        stream.run(quiet=True)
        
        # Verify final file exists and is not empty
        if os.path.exists(abs_output) and os.path.getsize(abs_output) > 0:
            print(f"Muxing completed successfully. Output saved to {abs_output}")
            return abs_output
        else:
            raise FileNotFoundError("Muxed output file was not created or is empty.")

    except Exception as e:
        print(f"Error during FFmpeg muxing: {e}")
        print("Falling back to copy raw video (without audio) to final output.")
        try:
            if os.path.exists(abs_output):
                os.remove(abs_output)
            shutil.copy2(abs_video, abs_output)
            return abs_output
        except Exception as copy_err:
            print(f"Fatal: Fallback copy failed: {copy_err}")
            raise e
