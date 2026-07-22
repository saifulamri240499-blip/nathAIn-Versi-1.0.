const generateBtn = document.getElementById('generateBtn');
const btnText = document.getElementById('btnText');
const loadingIcon = document.getElementById('loadingIcon');

const userText = document.getElementById('userText');
const userImage = document.getElementById('userImage');
const pasteBox = document.getElementById('pasteBox');
const pasteBoxText = document.getElementById('pasteBoxText');
const previewContainer = document.getElementById('previewContainer');
const imagePreview = document.getElementById('imagePreview');
const removeImgBtn = document.getElementById('removeImgBtn');

const typeSelect = document.getElementById('typeSelect');
const ratioSelect = document.getElementById('ratioSelect');
const styleSelect = document.getElementById('styleSelect');
const categorySelect = document.getElementById('categorySelect');
const amountInput = document.getElementById('amountInput');

// Elemen Modal Pengaturan
const settingsBtn = document.getElementById('settingsBtn');
const settingsModal = document.getElementById('settingsModal');
const modalApiKeyInput = document.getElementById('modalApiKeyInput');
const saveApiKeyBtn = document.getElementById('saveApiKeyBtn');
const closeModalBtn = document.getElementById('closeModalBtn');

const resultPrompt = document.getElementById('resultPrompt');
const copyBtn = document.getElementById('copyBtn');

let pastedFile = null;
let savedApiKey = localStorage.getItem('user_api_key') || "";

// Cek status API key saat halaman pertama kali dimuat
window.addEventListener('DOMContentLoaded', function() {
    if (!savedApiKey) {
        settingsModal.style.display = 'flex';
    }
});

// Buka Modal Pengaturan
settingsBtn.addEventListener('click', function() {
    modalApiKeyInput.value = savedApiKey;
    settingsModal.style.display = 'flex';
});

// Simpan API Key
saveApiKeyBtn.addEventListener('click', function() {
    savedApiKey = modalApiKeyInput.value.trim();
    if (savedApiKey === "") {
        alert("API Key tidak boleh kosong!");
        return;
    }
    localStorage.setItem('user_api_key', savedApiKey);
    alert("API Key berhasil disimpan!");
    settingsModal.style.display = 'none';
});

// Tutup Modal Pengaturan
closeModalBtn.addEventListener('click', function() {
    if (!savedApiKey) {
        alert("Anda harus memasukkan API Key terlebih dahulu untuk menggunakan aplikasi ini!");
        return;
    }
    settingsModal.style.display = 'none';
});

// Fitur Paste Gambar (Ctrl + V)
pasteBox.addEventListener('paste', function(e) {
    const items = e.clipboardData.items;
    for (let i = 0; i < items.length; i++) {
        if (items[i].type.indexOf('image') !== -1) {
            pastedFile = items[i].getAsFile();
            showPreview(pastedFile);
            break;
        }
    }
});

userImage.addEventListener('change', function() {
    if (userImage.files && userImage.files[0]) {
        pastedFile = userImage.files[0];
        showPreview(pastedFile);
    }
});

function showPreview(file) {
    const reader = new FileReader();
    reader.onload = function(e) {
        imagePreview.src = e.target.result;
        previewContainer.style.display = 'flex';
        pasteBoxText.style.display = 'none';
    }
    reader.readAsDataURL(file);
}

removeImgBtn.addEventListener('click', function(e) {
    e.stopPropagation();
    pastedFile = null;
    userImage.value = "";
    imagePreview.src = "";
    previewContainer.style.display = 'none';
    pasteBoxText.style.display = 'inline';
});

// Fungsi untuk membersihkan kata-kata perintah percakapan
function cleanSubject(input) {
    let cleaned = input.toLowerCase();
    const fillerWords = ["tolong buatkan", "tolong", "buatkan", "buat", "desain", "gambar", "logo"];
    fillerWords.forEach(word => {
        let regex = new RegExp(`\\b${word}\\b`, 'gi');
        cleaned = cleaned.replace(regex, '');
    });
    return cleaned.trim();
}

// Tombol Buat Promt / Start
generateBtn.addEventListener('click', function() {
    if (!savedApiKey) {
        alert("Silakan masukkan API Key terlebih dahulu melalui menu Pengaturan!");
        settingsModal.style.display = 'flex';
        return;
    }

    const rawText = userText.value.trim();
    const typeVal = typeSelect.value;
    const ratioVal = ratioSelect.value;
    const styleVal = styleSelect.value;
    const catVal = categorySelect.value;
    const amountVal = parseInt(amountInput.value) || 1;

    if (rawText === "" && !pastedFile) {
        alert("Mohon ketik ide atau paste gambar terlebih dahulu!");
        return;
    }

    btnText.style.display = 'none';
    loadingIcon.style.display = 'inline-block';
    generateBtn.disabled = true;

    setTimeout(() => {
        let paragraphsHTML = "";
        let baseSubject = rawText ? cleanSubject(rawText) : "uploaded reference image subject";

        const variations = [
            "clean composition, sharp details, commercial grade asset",
            "minimalist layout, elegant presentation, stock standard",
            "dynamic framing, highly detailed vector illustration, professional branding asset",
            "centered composition, vibrant colors, premium commercial element",
            "modern aesthetic style, crisp outlines, high resolution asset"
        ];

        const lightingVariations = [
            "studio lighting",
            "soft ambient lighting",
            "bright daylight",
            "clean white background isolation",
            "professional color grading"
        ];

        for (let i = 1; i <= amountVal; i++) {
            let styleText = (styleVal && styleVal !== "None") ? `designed in a ${styleVal} style, ` : "";
            let catText = (catVal && catVal !== "None") ? `for ${catVal} category, ` : "";
            let typeText = typeVal ? `${typeVal} asset ` : "";
            
            let randomVar = variations[(i - 1) % variations.length];
            let randomLight = lightingVariations[(i - 1) % lightingVariations.length];

            paragraphsHTML += `<p>${baseSubject}, ${typeText}${catText}${styleText}${randomLight}, ${randomVar} ${ratioVal}</p>`;
        }

        resultPrompt.innerHTML = paragraphsHTML;

        btnText.style.display = 'inline-block';
        loadingIcon.style.display = 'none';
        generateBtn.disabled = false;
    }, 800);
});

// Fitur Salin Promt
copyBtn.addEventListener('click', function() {
    const textToCopy = resultPrompt.innerText;
    if (!textToCopy || textToCopy.includes("hasil promt")) {
        alert("Belum ada promt yang bisa disalin!");
        return;
    }
    navigator.clipboard.writeText(textToCopy).then(() => {
        alert("Promt berhasil disalin ke clipboard!");
    });
});