const API = "http://212.113.125.138:9005";

let messages = [];

const chatDiv = document.getElementById("chat");

function addMessage(role, content) {
    const div = document.createElement("div");
    div.classList.add("message", role);
    div.textContent = content;

    chatDiv.appendChild(div);
    chatDiv.scrollTop = chatDiv.scrollHeight;

    return div; // IMPORTANT for streaming
}

async function loadModels() {
    const res = await fetch(`${API}/models`);
    const data = await res.json();

    const select = document.getElementById("modelSelect");

    data.models.forEach(m => {
        const option = document.createElement("option");
        option.value = m.name;
        option.text = m.name;
        select.appendChild(option);
    });
}

async function sendMessage() {
    const inputBox = document.getElementById("input");
    const text = inputBox.value.trim();
    const model = document.getElementById("modelSelect").value;

    if (!text) return;

    // Add user message
    addMessage("user", text);

    messages.push({ role: "user", content: text });

    inputBox.value = "";

    // Create assistant message (empty)
    const assistantDiv = addMessage("assistant", "");

    try {
        const res = await fetch(`${API}/generate`, {
            method: "POST",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify({
                model: model,
                messages: messages
            })
        });

        const reader = res.body.getReader();
        const decoder = new TextDecoder("utf-8");

        let fullText = "";

        while (true) {
            const { done, value } = await reader.read();
            if (done) break;

            const chunk = decoder.decode(value);
            fullText += chunk;

            // Update UI in real-time
            assistantDiv.textContent = fullText;
            chatDiv.scrollTop = chatDiv.scrollHeight;
        }

        // Save assistant message to memory
        messages.push({
            role: "assistant",
            content: fullText
        });

    } catch (err) {
        assistantDiv.textContent = "Error connecting to server";
    }
}

loadModels();