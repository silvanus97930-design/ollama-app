const API_BASE = window.location.origin;
const API_KEY = "secret"; // default, change in backend config for production
const { useState, useEffect, useRef } = React;

function App() {
  const [models, setModels] = useState([]);
  const [selectedModel, setSelectedModel] = useState("");
  const [messages, setMessages] = useState([]);
  const [inputText, setInputText] = useState("");
  const [status, setStatus] = useState("Ready");
  const chatEndRef = useRef(null);

  useEffect(() => {
    async function loadModels() {
      setStatus("Loading models...");
      try {
        const res = await fetch(`${API_BASE}/api/models`, {
          headers: { "x-api-key": API_KEY }
        });
        const data = await res.json();

        let normalized = [];
        if (Array.isArray(data)) normalized = data;
        else if (Array.isArray(data.models)) normalized = data.models;
        else if (Array.isArray(data.tags)) {
          const all = [];
          data.tags.forEach((t) => {
            if (Array.isArray(t.models)) all.push(...t.models);
          });
          normalized = all;
        }

        if (normalized.length === 0) {
          setStatus("No models found on Ollama server.");
          return;
        }

        setModels(normalized);
        setSelectedModel(normalized[0].name || normalized[0]);
        setStatus("Ready");
      } catch (err) {
        console.error(err);
        setStatus("Unable to load models from backend.");
      }
    }

    loadModels();
  }, []);

  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  const clearChat = () => {
    setMessages([]);
    setStatus("Ready");
  };

  const sendChat = async () => {
    if (!inputText.trim() || !selectedModel) return;

    const msg = { role: "user", content: inputText.trim() };
    const nextMessages = [...messages, msg];

    setMessages(nextMessages);
    setInputText("");
    setStatus("Generating...");

    const assistantPlaceholder = { role: "assistant", content: "" };
    setMessages([...nextMessages, assistantPlaceholder]);

    try {
      const res = await fetch(`${API_BASE}/api/chat`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "x-api-key": API_KEY
        },
        body: JSON.stringify({
          model: selectedModel,
          messages: nextMessages,
          stream: true
        })
      });

      if (!res.ok) {
        const e = await res.json();
        throw new Error(e.error || "chat request failed");
      }

      const reader = res.body.getReader();
      const decoder = new TextDecoder("utf-8");
      let assistantText = "";

      while (true) {
        const { done, value } = await reader.read();
        if (done) break;
        assistantText += decoder.decode(value, { stream: true });
        setMessages((current) => {
          const old = [...current];
          const last = old[old.length - 1];
          if (last && last.role === "assistant") {
            old[old.length - 1] = { ...last, content: assistantText };
          }
          return old;
        });
      }

      setMessages((current) => {
        const old = [...current];
        if (old.length > 0 && old[old.length - 1].role === "assistant") {
          old[old.length - 1] = { ...old[old.length - 1], content: assistantText };
        }
        return old;
      });

      setStatus("Done");

    } catch (err) {
      console.error(err);
      setStatus(`Error: ${err.message}`);
      setMessages((current) => {
        const old = [...current];
        if (old.length > 0 && old[old.length - 1].role === "assistant") {
          old[old.length - 1] = { ...old[old.length - 1], content: "[Error generating response]" };
        }
        return old;
      });
    }
  };

  return React.createElement(
    "main",
    { className: "max-w-4xl mx-auto p-4 space-y-4 min-h-screen flex flex-col" },
    React.createElement(
      "section",
      { className: "bg-slate-800 rounded-lg p-4 shadow-lg" },
      React.createElement("h1", { className: "text-2xl font-bold" }, "Ollama Chat (GPT-style)"),
      React.createElement(
        "p",
        { className: "text-sm text-slate-400" },
        "Access local ollama models through Flask REST API (no local env on clients)"
      ),
      React.createElement(
        "div",
        { className: "mt-3 flex gap-2" },
        React.createElement(
          "select",
          {
            className: "flex-1 rounded-lg bg-slate-900 text-white px-3 py-2 border border-slate-700",
            value: selectedModel,
            onChange: (e) => setSelectedModel(e.target.value)
          },
          models.map((m, idx) =>
            React.createElement(
              "option",
              { key: idx, value: m.name || m },
              m.name || m
            )
          )
        ),
        React.createElement(
          "button",
          {
            className: "rounded-lg bg-blue-600 px-4 py-2 font-semibold hover:bg-blue-500",
            onClick: clearChat
          },
          "Clear"
        )
      )
    ),
    React.createElement(
      "section",
      { className: "bg-slate-800 rounded-lg p-4 flex-1 overflow-y-auto max-h-[55vh]" },
      messages.map((m, index) =>
        React.createElement(
          "div",
          {
            key: index,
            className: `mb-3 p-3 rounded-xl ${m.role === "user" ? "bg-blue-500 text-white self-end" : "bg-slate-700 text-slate-100"}`
          },
          React.createElement("div", { className: "font-semibold text-sm mb-1" }, m.role.toUpperCase()),
          React.createElement("div", null, m.content)
        )
      ),
      React.createElement("div", { ref: chatEndRef })
    ),
    React.createElement(
      "footer",
      { className: "bg-slate-800 p-3 rounded-lg" },
      React.createElement(
        "div",
        { className: "flex gap-2" },
        React.createElement("textarea", {
          className: "flex-1 resize-none rounded-lg bg-slate-900 border border-slate-700 p-2 focus:outline-none focus:ring-2 focus:ring-blue-500",
          rows: 3,
          value: inputText,
          placeholder: "Type your question...",
          onChange: (e) => setInputText(e.target.value),
          onKeyDown: (e) => {
            if (e.key === "Enter" && !e.shiftKey) {
              e.preventDefault();
              sendChat();
            }
          }
        }),
        React.createElement(
          "button",
          {
            className: "rounded-lg bg-emerald-600 px-5 py-2 font-semibold hover:bg-emerald-500",
            onClick: sendChat
          },
          "Send"
        )
      ),
      React.createElement("div", { className: "mt-2 text-sm text-slate-400" }, `Status: ${status}`)
    )
  );
}

ReactDOM.createRoot(document.getElementById("root")).render(React.createElement(App));