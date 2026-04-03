import time

def log_request(model, messages, start_time, status="success"):
    duration = round(time.time() - start_time, 3)

    print({
        "model": model,
        "messages_count": len(messages),
        "response_time_sec": duration,
        "status": status
    })