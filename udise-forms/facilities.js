// Facilities Form JavaScript
document.addEventListener("DOMContentLoaded", () => {
  const form = document.getElementById("facilitiesForm")

  // Handle drinking water availability
  const drinkingWaterRadios = document.querySelectorAll('input[name="drinkingWater"]')
  const waterSourceGroup = document.getElementById("waterSourceGroup")

  drinkingWaterRadios.forEach((radio) => {
    radio.addEventListener("change", function () {
      if (this.value === "1") {
        waterSourceGroup.style.display = "block"
        waterSourceGroup.querySelector("select").required = true
      } else {
        waterSourceGroup.style.display = "none"
        waterSourceGroup.querySelector("select").required = false
      }
    })
  })

  // Handle toilet availability
  const toiletRadios = document.querySelectorAll('input[name="functionalToilet"]')
  const toiletDetails = document.getElementById("toiletDetails")

  toiletRadios.forEach((radio) => {
    radio.addEventListener("change", function () {
      if (this.value === "1") {
        toiletDetails.style.display = "block"
        toiletDetails.querySelectorAll("input").forEach((input) => (input.required = true))
      } else {
        toiletDetails.style.display = "none"
        toiletDetails.querySelectorAll("input").forEach((input) => (input.required = false))
      }
    })
  })

  // Handle internet availability
  const internetRadios = document.querySelectorAll('input[name="internet"]')
  const internetTypeGroup = document.getElementById("internetTypeGroup")

  internetRadios.forEach((radio) => {
    radio.addEventListener("change", function () {
      if (this.value === "1") {
        internetTypeGroup.style.display = "block"
        internetTypeGroup.querySelector("select").required = true
      } else {
        internetTypeGroup.style.display = "none"
        internetTypeGroup.querySelector("select").required = false
      }
    })
  })

  // Handle smart classroom availability
  const smartClassRadios = document.querySelectorAll('input[name="smartClassroom"]')
  const smartClassCountGroup = document.getElementById("smartClassCountGroup")

  smartClassRadios.forEach((radio) => {
    radio.addEventListener("change", function () {
      if (this.value === "1") {
        smartClassCountGroup.style.display = "block"
        smartClassCountGroup.querySelector("input").required = true
      } else {
        smartClassCountGroup.style.display = "none"
        smartClassCountGroup.querySelector("input").required = false
      }
    })
  })

  // Validation: Functional computers cannot exceed total computers
  const totalComputersInput = document.querySelector('input[name="totalComputers"]')
  const functionalComputersInput = document.querySelector('input[name="functionalComputers"]')

  functionalComputersInput.addEventListener("change", function () {
    const total = Number.parseInt(totalComputersInput.value) || 0
    const functional = Number.parseInt(this.value) || 0

    if (functional > total) {
      alert("Functional computers cannot exceed total computers!")
      this.value = total
    }
  })

  // Validation: Sum of classroom conditions should equal total classrooms
  const totalClassroomsInput = document.querySelector('input[name="totalClassrooms"]')
  const classroomsGoodInput = document.querySelector('input[name="classroomsGood"]')
  const classroomsMinorInput = document.querySelector('input[name="classroomsMinorRepair"]')
  const classroomsMajorInput = document.querySelector('input[name="classroomsMajorRepair"]')

  function validateClassroomTotal() {
    const total = Number.parseInt(totalClassroomsInput.value) || 0
    const good = Number.parseInt(classroomsGoodInput.value) || 0
    const minor = Number.parseInt(classroomsMinorInput.value) || 0
    const major = Number.parseInt(classroomsMajorInput.value) || 0
    const sum = good + minor + major

    if (sum > total) {
      alert(`Sum of classrooms by condition (${sum}) cannot exceed total classrooms (${total})!`)
      return false
    }
    return true
  }
  ;[classroomsGoodInput, classroomsMinorInput, classroomsMajorInput].forEach((input) => {
    input.addEventListener("change", validateClassroomTotal)
  })

  // Form submission handler
  form.addEventListener("submit", (e) => {
    e.preventDefault()

    if (!validateClassroomTotal()) {
      return
    }

    // Collect form data
    const formData = new FormData(form)
    const data = Object.fromEntries(formData.entries())

    console.log("[v0] Facilities form data collected:", data)

    // Show success message
    alert(
      "Facilities data saved successfully!\n\nNote: In a production system, this data would be sent to the server for processing.",
    )

    // In production, you would send data to server:
    // fetch('/api/facilities', {
    //     method: 'POST',
    //     headers: { 'Content-Type': 'application/json' },
    //     body: JSON.stringify(data)
    // });
  })

  // Auto-save functionality
  let autoSaveTimeout
  const inputs = form.querySelectorAll("input, select, textarea")

  inputs.forEach((input) => {
    input.addEventListener("change", () => {
      clearTimeout(autoSaveTimeout)
      autoSaveTimeout = setTimeout(() => {
        console.log("[v0] Auto-saving facilities data...")
        const formData = new FormData(form)
        const data = Object.fromEntries(formData.entries())
        localStorage.setItem("facilitiesDraft", JSON.stringify(data))
      }, 2000)
    })
  })

  // Load draft data if available
  const draftData = localStorage.getItem("facilitiesDraft")
  if (draftData) {
    try {
      const data = JSON.parse(draftData)
      Object.keys(data).forEach((key) => {
        const input = form.elements[key]
        if (input) {
          if (input.type === "radio") {
            const radio = form.querySelector(`input[name="${key}"][value="${data[key]}"]`)
            if (radio) {
              radio.checked = true
              radio.dispatchEvent(new Event("change"))
            }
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
