// Install jsPDF for PDF generation
import { execSync } from "child_process"

try {
  console.log("Installing jsPDF and jsPDF-AutoTable...")
  execSync("npm install jspdf jspdf-autotable", { stdio: "inherit" })
  console.log("✅ jsPDF packages installed successfully!")
} catch (error) {
  console.error("❌ Error installing jsPDF packages:", error.message)
}
