from flask import Blueprint, jsonify
from services.ollama_service import get_models

models_bp = Blueprint("models", __name__)

@models_bp.route("/api/models", methods=["GET"])
def models():
    try:
        return jsonify(get_models())
    except Exception as e:
        return jsonify({"error": str(e)}), 500