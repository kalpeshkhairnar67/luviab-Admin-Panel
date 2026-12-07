import {api, apiForm} from '../api'

const base = '/api/auth/business'

// Step 1: business details -> returns {applicationToken}
export const startBusinessApi = f =>
  api(`${base}/start`, {
    method: 'POST',
    body: {
      name: f.name.trim(),
      email: f.email.trim(),
      phone: (f.phone || '').trim(),
      password: f.pw,
      businessName: (f.biz || '').trim(),
      businessType: f.type || '',
      registrationNo: (f.reg || '').trim(),
      country: (f.country || '').trim(),
      city: (f.city || '').trim(),
      address: (f.address || '').trim(),
    },
  })

// Step 2: documents -> backend sends the 6-digit code and returns {email, phone, demoCode?}
export const uploadBusinessDocsApi = (token, files) => {
  const fd = new FormData()
  fd.append('tradeLicense', files.trade)
  if (files.reg) fd.append('businessRegistration', files.reg)
  fd.append('idProof', files.id)
  return apiForm(`${base}/${token}/documents`, fd)
}

export const resendBusinessCodeApi = token => api(`${base}/${token}/resend`, {method: 'POST'})

// Step 3: verify code -> application goes to admin review
export const verifyBusinessApi = (token, code) =>
  api(`${base}/${token}/verify`, {method: 'POST', body: {code: code.trim()}})
