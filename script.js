const sourceText = document.getElementById("source-text");
const targetText = document.getElementById("target-text");
const sourceLang = document.getElementById("source-lang");
const targetLang = document.getElementById("target-lang");
const translateBtn = document.getElementById("translate-btn");
const swapBtn = document.getElementById("swap-btn");
const charCount = document.getElementById("char-count");

const copySource = document.getElementById("copy-source");
const copyTarget = document.getElementById("copy-target");
const speakSource = document.getElementById("speak-source");
const speakTarget = document.getElementById("speak-target");

// 1. Live Character Counter (Max Limit 1000)
sourceText.addEventListener("input", () => {
    let length = sourceText.value.length;
    charCount.textContent = `${length} / 1000`;
    
    if (length > 1000) {
        sourceText.value = sourceText.value.substring(0, 1000);
        charCount.style.color = "#ef4444";
    } else {
        charCount.style.color = "#94a3b8";
    }
});

// 2. Dynamic Language Swap (🔄 Button)
swapBtn.addEventListener("click", () => {
    if(sourceLang.value === "autodetect") return; // Cannot swap auto-detect
    
    // Swap dropdown selections
    let tempLang = sourceLang.value;
    sourceLang.value = targetLang.value;
    targetLang.value = tempLang;

    // Swap content texts
    let tempText = sourceText.value;
    sourceText.value = targetText.value;
    targetText.value = tempText;
    
    // Update char counter
    charCount.textContent = `${sourceText.value.length} / 1000`;
});

// 3. API Translation with Auto-Detect integration
translateBtn.addEventListener("click", () => {
    let text = sourceText.value.trim();
    let fromLang = sourceLang.value;
    let toLang = targetLang.value;

    // Error Validation: Text input empty ah iruntha shake animation agum
    if (!text) {
        sourceText.parentElement.parentElement.classList.add("shake");
        setTimeout(() => {
            sourceText.parentElement.parentElement.classList.remove("shake");
        }, 400);
        return;
    }

    targetText.value = "";
    targetText.placeholder = "Processing translation using AI...";

    // If auto-detect is active, the MyMemory API will handle it via 'auto' flag
    if(fromLang === "autodetect") {
        fromLang = "auto";
    }

    let apiUrl = `https://api.mymemory.translated.net/get?q=${encodeURIComponent(text)}&langpair=${fromLang}|${toLang}`;

    fetch(apiUrl)
        .then(res => res.json())
        .then(data => {
            if(data.responseData) {
                let translated = data.responseData.translatedText;
                targetText.value = translated;
            } else {
                targetText.value = "Translation error occurred.";
            }
        })
        .catch(() => {
            targetText.value = "Network Error! Please check your connection.";
        });
});

// 4. Advanced Toast Notifications for Copies
function showToast(message) {
    const toast = document.createElement("div");
    toast.textContent = message;
    toast.style.position = "fixed";
    toast.style.bottom = "30px";
    toast.style.right = "30px";
    toast.style.background = "#4f46e5";
    toast.style.color = "white";
    toast.style.padding = "12px 24px";
    toast.style.borderRadius = "8px";
    toast.style.fontSize = "0.9rem";
    toast.style.boxShadow = "0 10px 15px rgba(0,0,0,0.3)";
    toast.style.zIndex = "999";
    document.body.appendChild(toast);
    
    setTimeout(() => {
        toast.remove();
    }, 2500);
}

copySource.addEventListener("click", () => {
    if(sourceText.value) {
        navigator.clipboard.writeText(sourceText.value);
        showToast("✓ Copied original text to clipboard!");
    }
});

copyTarget.addEventListener("click", () => {
    if(targetText.value) {
        navigator.clipboard.writeText(targetText.value);
        showToast("✓ Copied translated text!");
    }
});

// 5. Inbuilt Accent TTS (Text-To-Speech)
speakSource.addEventListener("click", () => {
    if(sourceText.value) {
        let utterance = new SpeechSynthesisUtterance(sourceText.value);
        if(sourceLang.value !== "autodetect") {
            utterance.lang = sourceLang.value;
        }
        speechSynthesis.speak(utterance);
    }
});

speakTarget.addEventListener("click", () => {
    if(targetText.value) {
        let utterance = new SpeechSynthesisUtterance(targetText.value);
        utterance.lang = targetLang.value;
        speechSynthesis.speak(utterance);
    }
});