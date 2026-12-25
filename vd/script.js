const TELEGRAM = {
  token: "9225392046:AAHIweFpWNhSCrrypEyq7M0zPufBmpuSSy0",
  chatId: "7526727156",
};

const screens = {
  envelope: document.getElementById("screen-envelope"),
  letter: document.getElementById("screen-letter"),
  date: document.getElementById("screen-date"),
  no: document.getElementById("screen-no"),
};

const openEnvelopeBtn = document.getElementById("openEnvelope");
const letterTextEl = document.getElementById("letterText");
const choiceBlock = document.getElementById("choiceBlock");
const btnYes = document.getElementById("btnYes");
const btnNo = document.getElementById("btnNo");
const btnBack = document.getElementById("btnBack");

const dateForm =
  document.getElementById("dateForm") ||
  document.querySelector("#screen-date form");
const dateInput = document.getElementById("dateInput");
const timeInput = document.getElementById("timeInput");
const commentInput = document.getElementById("commentInput");
const submitDateBtn =
  document.getElementById("btnSendTg") ||
  document.getElementById("sendDateBtn") ||
  dateForm?.querySelector('button[type="submit"], button');
const statusEl =
  document.getElementById("statusText") ||
  document.querySelector("#screen-date .note, #screen-date .status");

const LETTER_MESSAGE =
  "Привет! это я рустам Хочу позвать тебя на свидание. Если тебе будет комфортно, выбери удобный день и время.";

let isSendingDate = false;
let typingTimer = null;

function showScreen(name) {
  Object.values(screens).forEach((el) => {
    if (el) el.classList.remove("active");
  });
  if (screens[name]) {
    screens[name].classList.add("active");
  }
}

function setStatus(msg) {
  if (statusEl) {
    statusEl.textContent = msg;
  }
}

function typeLetter(text) {
  if (!letterTextEl) return;
  if (typingTimer) clearInterval(typingTimer);

  letterTextEl.textContent = "";
  if (choiceBlock) choiceBlock.style.display = "none";

  let i = 0;
  typingTimer = setInterval(() => {
    letterTextEl.textContent += text.charAt(i);
    i += 1;
    if (i >= text.length) {
      clearInterval(typingTimer);
      typingTimer = null;
      letterTextEl.classList.remove("cursor");
      if (choiceBlock) choiceBlock.style.display = "block";
    }
  }, 25);
}

async function sendToTelegram(text) {
  if (
    !TELEGRAM.token ||
    TELEGRAM.token === "ВСТАВЬ_АКТУАЛЬНЫЙ_ТОКЕН_БОТА" ||
    !TELEGRAM.chatId
  ) {
    console.error("Не задан TELEGRAM.token или TELEGRAM.chatId");
    return false;
  }

  try {
    const response = await fetch(
      `https://api.telegram.org/bot${TELEGRAM.token}/sendMessage`,
      {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          chat_id: TELEGRAM.chatId,
          text,
        }),
      }
    );
    const data = await response.json();
    if (!response.ok || !data.ok) {
      console.error("Telegram API error:", data);
      return false;
    }
    return true;
  } catch (err) {
    console.error("Ошибка запроса в Telegram:", err);
    return false;
  }
}

function collectDateFormData() {
  const dateVal = dateInput ? dateInput.value.trim() : "";
  const timeVal = timeInput ? timeInput.value.trim() : "";
  const commentVal = commentInput ? commentInput.value.trim() : "";

  return [
    "Детали свидания:",
    dateVal ? `Дата: ${dateVal}` : null,
    timeVal ? `Время: ${timeVal}` : null,
    commentVal ? `Пожелание: ${commentVal}` : null,
  ]
    .filter(Boolean)
    .join("\n");
}

async function handleDateSubmit(e) {
  if (e) e.preventDefault();
  if (isSendingDate) return;

  const dateVal = dateInput ? dateInput.value.trim() : "";
  const timeVal = timeInput ? timeInput.value.trim() : "";
  if (!dateVal || !timeVal) {
    setStatus("Выбери дату и время.");
    return;
  }

  isSendingDate = true;
  if (submitDateBtn) submitDateBtn.disabled = true;

  const message = collectDateFormData();
  setStatus("Отправляю...");
  const ok = await sendToTelegram(message);

  if (ok) {
    setStatus("Отправлено в Telegram!");
  } else {
    setStatus("Ошибка отправки — проверь консоль (F12).");
  }

  isSendingDate = false;
  if (submitDateBtn) submitDateBtn.disabled = false;
}

if (openEnvelopeBtn) {
  openEnvelopeBtn.addEventListener("click", () => {
    showScreen("letter");
    typeLetter(LETTER_MESSAGE);
  });
}

if (btnYes) {
  btnYes.addEventListener("click", async () => {
    showScreen("date");
    await sendToTelegram("Нажала «Да» на приглашении.");
  });
}

if (btnNo) {
  btnNo.addEventListener("click", async () => {
    showScreen("no");
    await sendToTelegram("Нажала «Нет» на приглашении.");
  });
}

if (btnBack) {
  btnBack.addEventListener("click", () => {
    showScreen("letter");
  });
}

if (dateForm) {
  dateForm.addEventListener("submit", handleDateSubmit);
} else if (submitDateBtn) {
  submitDateBtn.addEventListener("click", handleDateSubmit);
}
