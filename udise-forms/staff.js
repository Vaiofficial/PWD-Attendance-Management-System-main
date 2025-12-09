// Staff Form JavaScript
document.addEventListener("DOMContentLoaded", () => {
  const form = document.getElementById("staffForm")

  // Validation: Male + Female teachers should equal total teachers
  function validateTeacherGender() {
    const total = Number.parseInt(document.querySelector('input[name="totalTeachers"]').value) || 0
    const male = Number.parseInt(document.querySelector('input[name="maleTeachers"]').value) || 0
    const female = Number.parseInt(document.querySelector('input[name="femaleTeachers"]').value) || 0
    const sum = male + female

    if (sum !== total && total > 0) {
      console.log(`[v0] Warning: Male (${male}) + Female (${female}) = ${sum} does not equal Total (${total})`)
      return false
    }
    return true
  }

  // Validation: Non-teaching staff by category should sum to total
  function validateNonTeachingTotal() {
    const total = Number.parseInt(document.querySelector('input[name="totalNonTeaching"]').value) || 0
    const peon = Number.parseInt(document.querySelector('input[name="peon"]').value) || 0
    const watchman = Number.parseInt(document.querySelector('input[name="watchman"]').value) || 0
    const librarian = Number.parseInt(document.querySelector('input[name="librarian"]').value) || 0
    const labAssistant = Number.parseInt(document.querySelector('input[name="labAssistant"]').value) || 0
    const clerk = Number.parseInt(document.querySelector('input[name="clerk"]').value) || 0
    const others = Number.parseInt(document.querySelector('input[name="otherNonTeaching"]').value) || 0

    const sum = peon + watchman + librarian + labAssistant + clerk + others

    if (sum !== total && total > 0) {
      console.log(`[v0] Warning: Sum of non-teaching categories (${sum}) does not equal Total (${total})`)
      return false
    }
    return true
  }

  // Validation: Male + Female non-teaching should equal total non-teaching
  function validateNonTeachingGender() {
    const total = Number.parseInt(document.querySelector('input[name="totalNonTeaching"]').value) || 0
    const male = Number.parseInt(document.querySelector('input[name="maleNonTeaching"]').value) || 0
    const female = Number.parseInt(document.querySelector('input[name="femaleNonTeaching"]').value) || 0
    const sum = male + female

    if (sum !== total && total > 0) {
      console.log(
        `[v0] Warning: Male (${male}) + Female (${female}) non-teaching = ${sum} does not equal Total (${total})`,
      )
      return false
    }
    return true
  }

  // Validation: Training duration categories should not exceed in-service training total
  function validateTrainingDuration() {
    const total = Number.parseInt(document.querySelector('input[name="inServiceTraining"]').value) || 0
    const less5 = Number.parseInt(document.querySelector('input[name="trainingLess5Days"]').value) || 0
    const days5to10 = Number.parseInt(document.querySelector('input[name="training5to10Days"]').value) || 0
    const days11to20 = Number.parseInt(document.querySelector('input[name="training11to20Days"]').value) || 0
    const more20 = Number.parseInt(document.querySelector('input[name="trainingMore20Days"]').value) || 0

    const sum = less5 + days5to10 + days11to20 + more20

    if (sum > total) {
      alert(`Sum of training duration categories (${sum}) cannot exceed total in-service training (${total})!`)
      return false
    }
    return true
  }

  // Validation: Vacant positions by subject should not exceed total vacant positions
  function validateVacantPositions() {
    const total = Number.parseInt(document.querySelector('input[name="vacantPositions"]').value) || 0
    const math = Number.parseInt(document.querySelector('input[name="vacantMath"]').value) || 0
    const science = Number.parseInt(document.querySelector('input[name="vacantScience"]').value) || 0
    const english = Number.parseInt(document.querySelector('input[name="vacantEnglish"]').value) || 0
    const social = Number.parseInt(document.querySelector('input[name="vacantSocialScience"]').value) || 0
    const language = Number.parseInt(document.querySelector('input[name="vacantLanguage"]').value) || 0
    const others = Number.parseInt(document.querySelector('input[name="vacantOthers"]').value) || 0

    const sum = math + science + english + social + language + others

    if (sum > total) {
      alert(`Sum of vacant positions by subject (${sum}) cannot exceed total vacant positions (${total})!`)
      return false
    }
    return true
  }

  // Add validation listeners
  const teacherInputs = ["totalTeachers", "maleTeachers", "femaleTeachers"]
  teacherInputs.forEach((name) => {
    const input = document.querySelector(`input[name="${name}"]`)
    if (input) {
      input.addEventListener("change", validateTeacherGender)
    }
  })

  const nonTeachingInputs = [
    "totalNonTeaching",
    "peon",
    "watchman",
    "librarian",
    "labAssistant",
    "clerk",
    "otherNonTeaching",
  ]
  nonTeachingInputs.forEach((name) => {
    const input = document.querySelector(`input[name="${name}"]`)
    if (input) {
      input.addEventListener("change", validateNonTeachingTotal)
    }
  })

  const nonTeachingGenderInputs = ["totalNonTeaching", "maleNonTeaching", "femaleNonTeaching"]
  nonTeachingGenderInputs.forEach((name) => {
    const input = document.querySelector(`input[name="${name}"]`)
    if (input) {
      input.addEventListener("change", validateNonTeachingGender)
    }
  })

  const trainingInputs = [
    "inServiceTraining",
    "trainingLess5Days",
    "training5to10Days",
    "training11to20Days",
    "trainingMore20Days",
  ]
  trainingInputs.forEach((name) => {
    const input = document.querySelector(`input[name="${name}"]`)
    if (input) {
      input.addEventListener("change", validateTrainingDuration)
    }
  })

  const vacantInputs = [
    "vacantPositions",
    "vacantMath",
    "vacantScience",
    "vacantEnglish",
    "vacantSocialScience",
    "vacantLanguage",
    "vacantOthers",
  ]
  vacantInputs.forEach((name) => {
    const input = document.querySelector(`input[name="${name}"]`)
    if (input) {
      input.addEventListener("change", validateVacantPositions)
    }
  })

  // Form submission handler
  form.addEventListener("submit", (e) => {
    e.preventDefault()

    // Run all validations
    const validations = [
      validateTeacherGender(),
      validateNonTeachingTotal(),
      validateNonTeachingGender(),
      validateTrainingDuration(),
      validateVacantPositions(),
    ]

    if (validations.some((v) => !v)) {
      alert("Please check the validation warnings and ensure all totals match correctly.")
      return
    }

    // Collect form data
    const formData = new FormData(form)
    const data = Object.fromEntries(formData.entries())

    console.log("[v0] Staff form data collected:", data)

    // Show success message
    alert(
      "Staff data saved successfully!\n\nNote: In a production system, this data would be sent to the server for processing.",
    )

    // In production, you would send data to server:
    // fetch('/api/staff', {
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
        console.log("[v0] Auto-saving staff data...")
        const formData = new FormData(form)
        const data = Object.fromEntries(formData.entries())
        localStorage.setItem("staffDraft", JSON.stringify(data))
      }, 2000)
    })
  })

  // Load draft data if available
  const draftData = localStorage.getItem("staffDraft")
  if (draftData) {
    try {
      const data = JSON.parse(draftData)
      Object.keys(data).forEach((key) => {
        const input = form.elements[key]
        if (input) {
          input.value = data[key]
        }
      })
      console.log("[v0] Draft data loaded from localStorage")
    } catch (e) {
      console.error("[v0] Error loading draft data:", e)
    }
  }
})
