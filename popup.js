document.getElementById('copyBtn').addEventListener('click', async () => {
  const resultDiv = document.getElementById('result');
  resultDiv.innerText = "Processing...";

  try {
    const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });

    chrome.scripting.executeScript({
      target: { tabId: tab.id },
      func: getJiraBranchName
    }, (results) => {
      if (results && results[0].result) {
        const branchName = results[0].result;
        navigator.clipboard.writeText(branchName).then(() => {
          resultDiv.innerText = "Copied: " + branchName;
          resultDiv.style.color = "#00875A"; // Jira Green
        });
      } else {
        resultDiv.innerText = "Could not find Issue ID in URL.";
        resultDiv.style.color = "#DE350B"; // Jira Red
      }
    });
  } catch (err) {
    resultDiv.innerText = "Error: " + err.message;
  }
});

function getJiraBranchName() {
  // 1. Get the ID from the URL (e.g., .../browse/OPT-11939)
  // This regex looks for 'browse/' followed by the Issue Key pattern
  const urlMatch = window.location.pathname.match(/\/browse\/([A-Z]+-\d+)/);
  const id = urlMatch ? urlMatch[1] : null;

  if (!id) return null;

  // 2. Get the Title from the H1 (Summary)
  const title = document.querySelector('h1[data-testid*="summary"], #summary-val')?.innerText || "";

  // 3. Clean and format
  return `${id} ${title}`
    .toLowerCase()
    .trim()
    .replace(/[\/\s]+/g, "-")       // Replace slashes/spaces with dash
    .replace(/[^a-z0-9-]/g, "")     // Remove illegal chars
    .replace(/-+/g, "-")            // Collapse multiple dashes
    .replace(/^-+|-+$/g, "");       // Trim dashes from ends
}