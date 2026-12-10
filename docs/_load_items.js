// Loads news_items.json, sorts items newest-first, and lets the
// Newer/Older buttons step through them in the newsFrame iframe.

const frame = document.getElementsByName("newsFrame")[0];
const newerBtn = document.getElementById("newer");
const olderBtn = document.getElementById("older");

let newsItems = [];
let ii = 0; // index into newsItems; 0 is the most recent

// Resize the iframe to fit its content (items are same-origin so we can measure them)
function fitFrameToContent() {
    const doc = frame.contentDocument;
    if (!doc || !doc.documentElement) return;
    frame.style.height = "0px"; // let it shrink if the new item is shorter
    frame.style.height = doc.documentElement.scrollHeight + "px";
}
frame.addEventListener("load", () => {
    fitFrameToContent();
    // re-fit when the item's text reflows (e.g. window resized) or images load
    new ResizeObserver(fitFrameToContent).observe(frame.contentDocument.body);
});

function showItem(index) {
    if (newsItems.length === 0) {
        newerBtn.disabled = true;
        olderBtn.disabled = true;
        return;
    }
    ii = Math.max(0, Math.min(index, newsItems.length - 1));
    frame.src = "items/" + newsItems[ii].url;
    newerBtn.disabled = ii === 0;
    olderBtn.disabled = ii === newsItems.length - 1;
}

// increment: -1 for newer, +1 for older
export function updateNewsItem(increment) {
    showItem(ii + increment);
}

async function init() {
    newerBtn.disabled = true;
    olderBtn.disabled = true;
    newerBtn.addEventListener("click", () => updateNewsItem(-1));
    olderBtn.addEventListener("click", () => updateNewsItem(+1));

    try {
        const response = await fetch("news_items.json", { cache: "no-cache" });
        const data = await response.json();
        newsItems = data.news.slice().sort((a, b) => {
            // newest first; fall back to filename (which starts with the date)
            const byDate = new Date(b.date) - new Date(a.date);
            return byDate !== 0 ? byDate : b.url.localeCompare(a.url);
        });
    } catch (err) {
        console.error("Failed to load news items:", err);
    }
    showItem(0);
}

init();
