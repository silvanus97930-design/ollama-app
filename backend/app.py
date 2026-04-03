import os
from flask import Flask
from flask_cors import CORS

from routes.chat import chat_bp
from routes.models import models_bp

frontend_dir = os.path.abspath(os.path.join(os.path.dirname(__file__), "..", "frontend"))
app = Flask(__name__, static_folder=frontend_dir, static_url_path="")
CORS(app, resources={r"/api/*": {"origins": "*"}})

app.register_blueprint(chat_bp)
app.register_blueprint(models_bp)

@app.route("/")
def index():
    return app.send_static_file("index.html")

@app.route("/<path:path>")
def static_proxy(path):
    return app.send_static_file(path)

if __name__ == "__main__":
    app.run(host="0.0.0.0", port=9005)