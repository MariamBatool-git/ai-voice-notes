import os

ALLOWED_EXTENSIONS = {"wav", "mp3", "m4a", "webm", "ogg"}
WAV = "wav"
UPLOAD_DIR = os.environ.get("UPLOAD_DIR", "uploads")
MAX_CONTENT_LENGTH = 32 * 1024 * 1024  # 32 MB