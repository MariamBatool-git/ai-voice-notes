import os
from constants import ALLOWED_EXTENSIONS, UPLOAD_DIR
from uuid import uuid4

def get_file_extension(filename: str) -> str:
    return filename.rsplit(".", 1)[1].lower()

def allowed_file(filename: str) -> bool:
    return "." in filename and get_file_extension(filename) in ALLOWED_EXTENSIONS

def new_id() -> str:
    return uuid4().hex