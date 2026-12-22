# AgriCollect

A browser-based agricultural produce collection management MVP built with HTML, CSS and JavaScript.

## Run locally

1. Open `management.html` directly in a browser, or use VS Code Live Server.
2. To serve over HTTP on Windows, run:

   ```powershell
   py -m http.server 5500
   ```

3. Open `http://localhost:5500/management.html`.

## Demo login

Use email `manager@agricollect.rw` and password `demo123`, or select an account role in the demo panel.

The demo password works for every seeded account. Users include:

- System administrator: `admin@agricollect.rw`
- Cooperative manager: `manager@agricollect.rw`
- Collection officer: `officer@agricollect.rw`
- Quality inspector: `inspector@agricollect.rw`
- Storekeeper: `store@agricollect.rw`
- Finance officer: `finance@agricollect.rw`
- Transport officer: `transport@agricollect.rw`
- Farmer: `farmer@agricollect.rw`
- Buyer: `buyer@agricollect.rw`

## Data

Data is persisted in browser `localStorage`. To reset demo data, run this in the browser console:

```javascript
localStorage.removeItem("agricollect_mvp_v1");
location.reload();
```
