import subprocess
import os

# Configuration
url = "https://youtu.be/8dHEG7WxR4c?si=AtAHo6iAy_umhih5"
output_name = "test.mp4"
start_time = "00:05:00"
end_time = "00:10:00"

# The command
command = [
    "yt-dlp",
    "--no-update",                                       # Suppresses the 90-day update warning
    "--extractor-args", "youtube:player_client=web",     # Forces web client to bypass the 403 Forbidden error
    "--download-sections", f"*{start_time}-{end_time}",
    "-f", "bestvideo[height<=1080][ext=mp4]+bestaudio[ext=m4a]/best[ext=mp4]/best",
    "--merge-output-format", "mp4",
    "--force-keyframes-at-cuts",                         # Ensures the cut starts exactly on time
    url,
    "-o", output_name
]

try:
    print(f"Starting partial download: {start_time} to {end_time}...")
    subprocess.run(command, check=True)
    print(f"\nSuccess! File saved as: {os.path.abspath(output_name)}")
except subprocess.CalledProcessError as e:
    print(f"\nAn error occurred: {e}")
except FileNotFoundError:
    print("\nError: yt-dlp or ffmpeg not found. Make sure both are installed and in your PATH.")
