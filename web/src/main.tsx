import { StrictMode } from "react"
import { createRoot } from "react-dom/client"
import "./index.css"
import App from "./App.tsx"

// After a redeploy, an open tab may ask for page chunks that no longer exist: reload once to get the new build.
window.addEventListener("vite:preloadError", (e) => {
  if (sessionStorage.getItem("ccfc-reloaded")) return
  sessionStorage.setItem("ccfc-reloaded", "1")
  e.preventDefault()
  location.reload()
})
window.addEventListener("load", () => setTimeout(() => sessionStorage.removeItem("ccfc-reloaded"), 10000))

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <App />
  </StrictMode>,
)
