import requests
from config import OLLAMA_URL, TIMEOUT

def get_models():
    res = requests.get(f"{OLLAMA_URL}/api/tags", timeout=TIMEOUT)
    return res.json()

def chat_stream(model, messages, options=None):
    payload = {
        "model": model,
        "messages": messages,
        "stream": True,
        "options": options or {}
    }

    return requests.post(
        f"{OLLAMA_URL}/api/chat",
        json=payload,
        stream=True,
        timeout=TIMEOUT
    )

def chat_once(model, messages, options=None):
    payload = {
        "model": model,
        "messages": messages,
        "stream": False,
        "options": options or {}
    }

    res = requests.post(
        f"{OLLAMA_URL}/api/chat",
        json=payload,
        timeout=TIMEOUT
    )

    return res.json()