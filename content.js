chrome.runtime.onMessage.addListener((request, sender, sendResponse) => {
    if (request.summary) {
        document.getElementById("loading").style.display = "none";
        document.getElementById("summary-container").style.display = "block";
        document.getElementById("summary").innerText = request.summary;
    }
});