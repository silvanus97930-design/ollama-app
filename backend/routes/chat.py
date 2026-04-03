from flask import Blueprint, request, Response, jsonify
import json
import time

from services.ollama_service import chat_stream, chat_once
from utils.auth import require_api_key
from utils.logger import log_request

chat_bp = Blueprint("chat", __name__)

@chat_bp.route("/api/chat", methods=["POST"])
def chat():
    # 🔐 API KEY
    auth_error = require_api_key()
    if auth_error:
        return auth_error

    start_time = time.time()

    try:
        data = request.json

        model = data.get("model")
        messages = data.get("messages", [])
        options = data.get("options", {})
        stream = data.get("stream", True)

        if not model or not messages:
            return jsonify({"error": "model and messages required"}), 400

        # 🔥 STREAM MODE
        if stream:
            def generate():
                full_text = ""

                try:
                    response = chat_stream(model, messages, options)

                    for line in response.iter_lines():
                        if line:
                            decoded = json.loads(line.decode("utf-8"))
                            content = decoded.get("message", {}).get("content", "")

                            full_text += content
                            yield content

                    log_request(model, messages, start_time)

                except Exception as e:
                    log_request(model, messages, start_time, "error")
                    yield f"\n[ERROR]: {str(e)}"

            return Response(generate(), content_type="text/plain")

        # 🧠 NON-STREAM MODE
        else:
            result = chat_once(model, messages, options)

            log_request(model, messages, start_time)

            return jsonify(result)

    except Exception as e:
        log_request(model, messages, start_time, "error")
        return jsonify({"error": str(e)}), 500