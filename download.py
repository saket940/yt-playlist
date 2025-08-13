
a=open("a.txt","r")
data=a.read()
a.close()
from pytube import Playlist
import yt_dlp
import os

def get_video_urls_from_playlist(playlist_url):
    try:
        # Create a Playlist object
        playlist = Playlist(playlist_url)
        print(f"Fetching videos from playlist: {playlist.title}")
        
        # Extract video URLs
        video_urls = [video_url for video_url in playlist.video_urls]
        return video_urls
    except Exception as e:
        print("An error occurred while fetching playlist:", e)
        return []

def download_youtube_video(video_url, save_path="."):
    ydl_opts = {
        'format': 'worst',  # Choose the lowest quality format
        'outtmpl': f'{save_path}/%(title)s.%(ext)s',  # Output template
    }
    try:
        with yt_dlp.YoutubeDL(ydl_opts) as ydl:
            ydl.download([video_url])
        print(f"Downloaded: {video_url}")
    except Exception as e:
        print(f"An error occurred while downloading {video_url}: {e}")

def main():
    playlist_url = data
    
    # Get all video URLs in the playlist
    urls = get_video_urls_from_playlist(playlist_url)
    if not urls:
        print("No videos found or an error occurred.")
        return

    # Define save location
    save_location = "./uploads"
    if not os.path.exists(save_location):
        os.makedirs(save_location)

    print("\nStarting download of videos:")
    for url in urls:
        download_youtube_video(url, save_location)
main()
