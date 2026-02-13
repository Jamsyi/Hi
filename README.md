# Valentine Page

A simple one-page site that shows three messages in sequence, with a fade effect and a button to proceed.

## Run

- Option 1: Double-click `index.html` to open in your browser.
- Option 2: Use VS Code’s Live Server extension.
- Option 3: Run a quick local server in PowerShell (requires Python):

```powershell
# From the project folder
python -m http.server 8080
# Then open http://localhost:8080 in your browser
```

## Design

- Background: white
- Text color: `rgb(255, 51, 51)` (`#ff3333`)
- Message font size: `42px`
- Each click fades to the next message; button hides after the last.
