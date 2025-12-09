## Aadhaar OTP Endpoints (Onboarding / Students)

Environment variables to add in `.env.local`:

```
SUREPASS_API_KEY=Bearer YOUR_SUREPASS_TOKEN
GENERATE_OTP_URL=https://aadharverification.womenrider.com/aadhar/send-otp
SUBMIT_OTP_URL=https://aadharverification.womenrider.com/aadhar/verifi-otp
```

### Endpoints

- POST `/api/onboarding/students/aadhaar/send-otp`
  - Body: `{ "aadhaar_number": "123412341234" }`
  - Response: `{ success: true, client_id: "..." }`

- POST `/api/onboarding/students/aadhaar/verify-otp`
  - Body: `{ "client_id": "...", "otp": "123456", "aadhaar_number": "123412341234" }`
  - Response: `{ success: true, data: { ... } }`

These route handlers live under `app/api/onboarding/students/aadhaar/`.


