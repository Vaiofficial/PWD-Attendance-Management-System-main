// Students Form JavaScript
document.addEventListener("DOMContentLoaded", () => {
  const form = document.getElementById("studentsForm")

  // Auto-calculate row totals in enrollment tables
  function calculateRowTotal(classPrefix) {
    const boys = Number.parseInt(document.querySelector(`input[name="${classPrefix}Boys"]`).value) || 0
    const girls = Number.parseInt(document.querySelector(`input[name="${classPrefix}Girls"]`).value) || 0
    const trans = Number.parseInt(document.querySelector(`input[name="${classPrefix}Trans"]`).value) || 0
    const total = boys + girls + trans

    const totalInput = document.querySelector(`input[name="${classPrefix}Total"]`)
    if (totalInput) {
      totalInput.value = total
    }

    return total
  }

  // List of all class prefixes
  const classPrefixes = [
    "pp1",
    "pp2",
    "pp3",
    "class1",
    "class2",
    "class3",
    "class4",
    "class5",
    "class6",
    "class7",
    "class8",
    "class9",
    "class10",
    "class11",
    "class12",
  ]

  // Add event listeners to all enrollment inputs
  classPrefixes.forEach((prefix) => {
    ;["Boys", "Girls", "Trans"].forEach((suffix) => {
      const input = document.querySelector(`input[name="${prefix}${suffix}"]`)
      if (input) {
        input.addEventListener("input", () => calculateRowTotal(prefix))
      }
    })
  })

  // Calculate all totals on page load
  classPrefixes.forEach((prefix) => calculateRowTotal(prefix))

  // Validation: Boys + Girls + Transgender should equal total students
  function validateGenderTotal() {
    const total = Number.parseInt(document.querySelector('input[name="totalStudents"]').value) || 0
    const boys = Number.parseInt(document.querySelector('input[name="totalBoys"]').value) || 0
    const girls = Number.parseInt(document.querySelector('input[name="totalGirls"]').value) || 0
    const trans = Number.parseInt(document.querySelector('input[name="totalTransgender"]').value) || 0
    const sum = boys + girls + trans

    if (sum !== total && total > 0) {
      console.log(
        `[v0] Warning: Boys (${boys}) + Girls (${girls}) + Transgender (${trans}) = ${sum} ≠ Total (${total})`,
      )
      return false
    }
    return true
  }

  // Validation: Social category totals should not exceed total students
  function validateSocialCategory() {
    const total = Number.parseInt(document.querySelector('input[name="totalStudents"]').value) || 0
    const sc = Number.parseInt(document.querySelector('input[name="scStudents"]').value) || 0
    const st = Number.parseInt(document.querySelector('input[name="stStudents"]').value) || 0
    const obc = Number.parseInt(document.querySelector('input[name="obcStudents"]').value) || 0
    const general = Number.parseInt(document.querySelector('input[name="generalStudents"]').value) || 0
    const sum = sc + st + obc + general

    if (sum > total) {
      alert(`Sum of social categories (${sum}) cannot exceed total students (${total})!`)
      return false
    }
    return true
  }

  // Validation: CWSN by disability type should not exceed total CWSN
  function validateCWSN() {
    const total = Number.parseInt(document.querySelector('input[name="totalCWSN"]').value) || 0
    const blind = Number.parseInt(document.querySelector('input[name="cwsnBlind"]').value) || 0
    const lowVision = Number.parseInt(document.querySelector('input[name="cwsnLowVision"]').value) || 0
    const hearing = Number.parseInt(document.querySelector('input[name="cwsnHearing"]').value) || 0
    const speech = Number.parseInt(document.querySelector('input[name="cwsnSpeech"]').value) || 0
    const locomotor = Number.parseInt(document.querySelector('input[name="cwsnLocomotor"]').value) || 0
    const intellectual = Number.parseInt(document.querySelector('input[name="cwsnIntellectual"]').value) || 0
    const learning = Number.parseInt(document.querySelector('input[name="cwsnLearning"]').value) || 0
    const autism = Number.parseInt(document.querySelector('input[name="cwsnAutism"]').value) || 0
    const multiple = Number.parseInt(document.querySelector('input[name="cwsnMultiple"]').value) || 0

    const sum = blind + lowVision + hearing + speech + locomotor + intellectual + learning + autism + multiple

    if (sum > total) {
      alert(`Sum of CWSN by disability type (${sum}) cannot exceed total CWSN (${total})!`)
      return false
    }
    return true
  }

  // Add validation listeners
  const genderInputs = ["totalStudents", "totalBoys", "totalGirls", "totalTransgender"]
  genderInputs.forEach((name) => {
    const input = document.querySelector(`input[name="${name}"]`)
    if (input) {
      input.addEventListener("change", validateGenderTotal)
    }
  })

  const socialInputs = ["totalStudents", "scStudents", "stStudents", "obcStudents", "generalStudents"]
  socialInputs.forEach((name) => {
    const input = document.querySelector(`input[name="${name}"]`)
    if (input) {
      input.addEventListener("change", validateSocialCategory)
    }
  })

  const cwsnInputs = [
    "totalCWSN",
    "cwsnBlind",
    "cwsnLowVision",
    "cwsnHearing",
    "cwsnSpeech",
    "cwsnLocomotor",
    "cwsnIntellectual",
    "cwsnLearning",
    "cwsnAutism",
    "cwsnMultiple",
  ]
  cwsnInputs.forEach((name) => {
    const input = document.querySelector(`input[name="${name}"]`)
    if (input) {
      input.addEventListener("change", validateCWSN)
    }
  })

  // Form submission handler
  form.addEventListener("submit", (e) => {
    e.preventDefault()

    // Run all validations
    const validations = [validateGenderTotal(), validateSocialCategory(), validateCWSN()]

    if (validations.some((v) => !v)) {
      alert("Please check the validation warnings and ensure all totals match correctly.")
      return
    }

    // Collect form data
    const formData = new FormData(form)
    const data = Object.fromEntries(formData.entries())

    console.log("[v0] Students form data collected:", data)

    // Show success message
    alert(
      "Student enrollment data saved successfully!\n\nNote: In a production system, this data would be sent to the server for processing.",
    )

    // In production, you would send data to server:
    // fetch('/api/students', {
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
        console.log("[v0] Auto-saving student data...")
        const formData = new FormData(form)
        const data = Object.fromEntries(formData.entries())
        localStorage.setItem("studentsDraft", JSON.stringify(data))
      }, 2000)
    })
  })

  // Load draft data if available
  const draftData = localStorage.getItem("studentsDraft")
  if (draftData) {
    try {
      const data = JSON.parse(draftData)
      Object.keys(data).forEach((key) => {
        const input = form.elements[key]
        if (input && !input.readOnly) {
          input.value = data[key]
          // Trigger calculation for enrollment tables
          if (key.includes("Boys") || key.includes("Girls") || key.includes("Trans")) {
            const prefix = key.replace(/Boys|Girls|Trans/, "")
            calculateRowTotal(prefix)
          }
        }
      })
      console.log("[v0] Draft data loaded from localStorage")
    } catch (e) {
      console.error("[v0] Error loading draft data:", e)
    }
  }
})
