document.addEventListener("DOMContentLoaded", () => {
    const summarizeBtn = document.getElementById("summarize-btn");
    const copyBtn = document.getElementById("copy-btn");
    const summaryContainer = document.getElementById("summary-container");
    const loading = document.getElementById("loading");
    const summaryText = document.getElementById("summary");
    const imageContainer = document.getElementById("image-container");

    // Summarize Button Click
    summarizeBtn.addEventListener("click", async () => {
        let [tab] = await chrome.tabs.query({ active: true, currentWindow: true });

        let lengthOption = document.getElementById("summary-length").value; // Get selected length

        loading.style.display = "block";
        summaryContainer.style.display = "none";
        imageContainer.style.display = "none"; // Hide image until loaded

        // Extract text content for summarization
        chrome.scripting.executeScript({
            target: { tabId: tab.id },
            function: extractArticleText,
            args: [lengthOption]
        });

        // Extract an image query based on the page content
        chrome.scripting.executeScript({
            target: { tabId: tab.id },
            function: extractImageQuery
        });
    });

    // Extracts the main content of the webpage
    function extractArticleText(lengthOption) {
        let article = document.querySelector("#mw-content-text") || 
                      document.querySelector("article") ||
                      document.querySelector("main") ||
                      document.body;

        let text = article ? article.innerText : "";

        console.log("Extracted Text Length:", text.length);
        chrome.runtime.sendMessage({ text: text, lengthOption: lengthOption });
    }

    // Extracts a keyword or title for fetching an image
    function extractImageQuery() {
        let query = document.querySelector("h1")?.innerText || document.title;
        console.log("Image Query:", query);
        chrome.runtime.sendMessage({ imageQuery: query });
    }

    // Listen for summarized text & image
    chrome.runtime.onMessage.addListener((request, sender, sendResponse) => {
        if (request.summary) {
            loading.style.display = "none";
            summaryContainer.style.display = "block";
            summaryText.innerText = request.summary;
        }

        if (request.imageUrl) {
            console.log("Received Image URL:", request.imageUrl);
            if (request.imageUrl) {
                imageContainer.src = request.imageUrl;
                imageContainer.style.display = "block";
            } else {
                imageContainer.style.display = "none";
            }
        }
    });

    // Copy summary to clipboard
    copyBtn.addEventListener("click", () => {
        let summary = summaryText.innerText;
        navigator.clipboard.writeText(summary).then(() => {
            alert("Summary copied to clipboard!");
        });
    });
});