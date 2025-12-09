// School Profile Form JavaScript
document.addEventListener("DOMContentLoaded", () => {
  const form = document.getElementById("schoolProfileForm")

  // Handle location type change
  const locationRadios = document.querySelectorAll('input[name="locationType"]')
  locationRadios.forEach((radio) => {
    radio.addEventListener("change", function () {
      const ruralDetails = document.getElementById("ruralDetails")
      const urbanDetails = document.getElementById("urbanDetails")

      if (this.value === "1") {
        ruralDetails.style.display = "block"
        urbanDetails.style.display = "none"
      } else if (this.value === "2") {
        ruralDetails.style.display = "none"
        urbanDetails.style.display = "block"
      }
    })
  })

  // Form submission handler
  form.addEventListener("submit", (e) => {
    e.preventDefault()

    // Collect form data
    const formData = new FormData(form)
    const data = Object.fromEntries(formData.entries())

    console.log("[v0] Form data collected:", data)

    // Show success message
    alert(
      "School Profile data saved successfully!\n\nNote: In a production system, this data would be sent to the server for processing.",
    )

    // In production, you would send data to server:
    // fetch('/api/school-profile', {
    //     method: 'POST',
    //     headers: { 'Content-Type': 'application/json' },
    //     body: JSON.stringify(data)
    // });
  })

  // Auto-save functionality (optional)
  let autoSaveTimeout
  const inputs = form.querySelectorAll("input, select, textarea")

  inputs.forEach((input) => {
    if (!input.disabled && !input.readOnly) {
      input.addEventListener("change", () => {
        clearTimeout(autoSaveTimeout)
        autoSaveTimeout = setTimeout(() => {
          console.log("[v0] Auto-saving form data...")
          // Save to localStorage for draft
          const formData = new FormData(form)
          const data = Object.fromEntries(formData.entries())
          localStorage.setItem("schoolProfileDraft", JSON.stringify(data))
        }, 2000)
      })
    }
  })

  // Load draft data if available
  const draftData = localStorage.getItem("schoolProfileDraft")
  if (draftData) {
    try {
      const data = JSON.parse(draftData)
      Object.keys(data).forEach((key) => {
        const input = form.elements[key]
        if (input && !input.disabled && !input.readOnly) {
          if (input.type === "radio") {
            const radio = form.querySelector(`input[name="${key}"][value="${data[key]}"]`)
            if (radio) radio.checked = true
          } else {
            input.value = data[key]
          }
        }
      })
      console.log("[v0] Draft data loaded from localStorage")
    } catch (e) {
      console.error("[v0] Error loading draft data:", e)
    }
  }
})
