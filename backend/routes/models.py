from flask import Blueprint, jsonify
from services.ollama_service import get_models

models_bp = Blueprint("models", __name__)

@models_bp.route("/api/models", methods=["GET"])
def models():
    try:
        raw = get_models()

        if isinstance(raw, dict):
            if "models" in raw and isinstance(raw["models"], list):
                normalized = raw["models"]
            elif "tags" in raw and isinstance(raw["tags"], list):
                normalized = []
                for t in raw["tags"]:
                    if isinstance(t, dict) and isinstance(t.get("models"), list):
                        normalized.extend(t.get("models"))
            else:
                normalized = []
        elif isinstance(raw, list):
            normalized = raw
        else:
            normalized = []

        return jsonify({"models": normalized})
    except Exception as e:
        return jsonify({"error": str(e)}), 500