import { generateQrSvg } from './qrCode'

export interface UpiUriParams {
  upiId: string
  payeeName: string
  amount?: number
  note?: string
  mcc?: string
}

/**
 * Builds standard NPCI UPI Deep Link URI:
 * upi://pay?pa={upiId}&pn={payeeName}&mc={mcc}&tn={note}&am={amount}&cu=INR
 */
export function buildUpiUri(params: UpiUriParams): string {
  const vpa = (params.upiId || '').trim()
  const name = encodeURIComponent((params.payeeName || 'Studio Incubator').trim())
  let uri = `upi://pay?pa=${vpa}&pn=${name}&cu=INR`

  if (params.amount && params.amount > 0) {
    uri += `&am=${params.amount}`
  }
  if (params.note) {
    uri += `&tn=${encodeURIComponent(params.note.trim())}`
  }
  if (params.mcc && params.mcc.trim()) {
    uri += `&mc=${params.mcc.trim()}`
  }
  return uri
}

/**
 * Generates branded high-resolution SVG string for a UPI payment QR code
 */
export function generateUpiQrSvg(params: UpiUriParams, size = 240): string {
  const uri = buildUpiUri(params)
  return generateQrSvg(uri, size)
}

/**
 * Formats WhatsApp direct click-to-chat URL with pre-filled payment confirmation message
 */
export function buildPaymentWhatsappLink(params: {
  phone?: string
  studentName?: string
  cohortName?: string
  depositAmount?: number
  utrNumber?: string
}): string {
  const cleanPhone = (params.phone || '+91 70305 08822').replace(/[^0-9]/g, '')
  const name = params.studentName || 'Student'
  const cohort = params.cohortName || 'Cohort 1'
  const amount = params.depositAmount ? `₹${params.depositAmount.toLocaleString('en-IN')}` : '₹10,000'
  const utrPart = params.utrNumber ? ` My UTR / Ref Number is: ${params.utrNumber}.` : ''

  const message = `Hi Studio Incubator Admissions,\n\nI am ${name}. I have confirmed my seat in ${cohort} and completed the seat deposit payment of ${amount}.${utrPart}\n\nAttaching my payment transaction screenshot here for verification.`

  return `https://wa.me/${cleanPhone}?text=${encodeURIComponent(message)}`
}
