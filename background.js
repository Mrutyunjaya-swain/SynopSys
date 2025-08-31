chrome.runtime.onMessage.addListener((request, sender, sendResponse) => {
    console.log("Received Request in background.js:", request);

    // Handle Text Summarization
    if (request.text && request.lengthOption) {
        let summary = summarizeText(request.text, request.lengthOption);
        chrome.runtime.sendMessage({ summary: summary });
    }

    // Handle Image Fetching from Pexels API
    if (request.imageQuery) {
        fetchImageFromPexels(request.imageQuery);
    }
});

// Summarize the extracted text based on length option
function summarizeText(text, lengthOption) {
    let words = text.split(/\s+/);
    let maxLength = lengthOption === "short" ? 50 : lengthOption === "medium" ? 100 : 200;

    if (words.length > maxLength) {
        return words.slice(0, maxLength).join(" ") + "...";
    } else {
        return text;
    }
}

// Fetch an image from Pexels API based on the query
function fetchImageFromPexels(query) {
    const PEXELS_API_KEY = "uBI8BT7u5BV8dTNmfE1rKlHkhZMXir9VvqIYSy4bHOUeCO12gLKf4qLg";  // Replace with your actual Pexels API key
    const apiUrl = `https://api.pexels.com/v1/search?query=${encodeURIComponent(query)}&per_page=1`;

    fetch(apiUrl, {
        headers: { Authorization: PEXELS_API_KEY }
    })
    .then(response => response.json())
    .then(data => {
        console.log("Pexels API Response:", data);
        if (data.photos && data.photos.length > 0) {
            let imageUrl = data.photos[0].src.medium;
            chrome.runtime.sendMessage({ imageUrl: imageUrl });
        } else {
            console.log("No image found.");
            chrome.runtime.sendMessage({ imageUrl: "" });
        }
    })
    .catch(error => {
        console.error("Error fetching image:", error);
        chrome.runtime.sendMessage({ imageUrl: "" });
    });
}
