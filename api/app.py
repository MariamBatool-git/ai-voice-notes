
from flask import Flask, jsonify, request, send_from_directory
from flask_cors import CORS
from datetime import datetime
import os
from uuid import uuid4
from routes import routes
from auth.routes import auth
from constants import UPLOAD_DIR, MAX_CONTENT_LENGTH
from dotenv import load_dotenv

load_dotenv()

def create_app():
    app = Flask(__name__)

    # set a maximum request size limit TO 32 MB
    app.config["MAX_CONTENT-LENGTH"] = MAX_CONTENT_LENGTH
    # configure CORS to accept requests from any origin
    CORS(app, resources={r"/*":{"origins":"*"}}, supports_credentials=True,
     allow_headers=["Content-Type", "Authorization"],
     methods=["GET", "POST", "OPTIONS"])
    # makes sure the upload directory exists before saving any files
    os.makedirs(UPLOAD_DIR, exist_ok=True)

    # routes
    app.register_blueprint(routes)
    app.register_blueprint(auth, url_prefix="")

    return app


app = create_app()