const healthDot = document.getElementById("health-dot");
const healthText = document.getElementById("health-text");
const messageText = document.getElementById("message-text");
const reloadMessageButton = document.getElementById("reload-message");
const echoForm = document.getElementById("echo-form");
const echoOutput = document.getElementById("echo-output");

async function fetchHealth() {
  try {
    const response = await fetch("/api/health");
    if (!response.ok) {
      throw new Error(`HTTP ${response.status}`);
    }

    const payload = await response.json();
    healthDot.classList.remove("error");
    healthDot.classList.add("ok");
    healthText.textContent = `${payload.service} is ${payload.status} (${new Date(payload.timestamp).toLocaleString()})`;
  } catch (error) {
    healthDot.classList.remove("ok");
    healthDot.classList.add("error");
    healthText.textContent = `Health check failed: ${error.message}`;
  }
}

async function fetchMessage() {
  try {
    messageText.textContent = "Loading message...";
    const response = await fetch("/api/message");
    if (!response.ok) {
      throw new Error(`HTTP ${response.status}`);
    }

    const payload = await response.json();
    messageText.textContent = payload.message;
  } catch (error) {
    messageText.textContent = `Failed to load message: ${error.message}`;
  }
}

async function submitEcho(event) {
  event.preventDefault();

  const formData = new FormData(echoForm);
  const text = String(formData.get("text") || "").trim();

  if (!text) {
    echoOutput.textContent = "Please type something first.";
    return;
  }

  echoOutput.textContent = "Sending...";

  try {
    const response = await fetch("/api/echo", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ text }),
    });

    if (!response.ok) {
      throw new Error(`HTTP ${response.status}`);
    }

    const payload = await response.json();
    echoOutput.textContent = `Echo response: ${payload.echoed}`;
    echoForm.reset();
  } catch (error) {
    echoOutput.textContent = `Echo failed: ${error.message}`;
  }
}

reloadMessageButton.addEventListener("click", fetchMessage);
echoForm.addEventListener("submit", submitEcho);

fetchHealth();
fetchMessage();
