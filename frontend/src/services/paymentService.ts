import api from './api'

export type PaymentMethod = 'pix'
export type PaymentResourceType = 'message' | 'page'

export interface PaymentTarget {
  resourceType: PaymentResourceType
  resourceId: string
}

export interface PixPaymentResponse {
  paymentMethod: 'pix'
  paymentProvider?: 'pagbank' | string
  paymentId: string
  status: string
  pixQrCode: string | null
  pixQrCodeBase64: string | null
  pixQrCodeUrl?: string | null
  pixExpiresAt?: string | null
  preferenceId?: string | null
  checkoutUrl?: string | null
  amount?: number
}

export type PaymentCreateResponse = PixPaymentResponse

export interface PaymentStatusResponse {
  status: 'pending' | 'paid'
  paymentId: string | null
  paymentProvider: 'pagbank' | null
  paymentMethod: PaymentMethod | null
}


function buildCreatePayload(target: PaymentTarget, paymentMethod: PaymentMethod, turnstileToken?: string) {
  const base: Record<string, unknown> = {
    paymentMethod,
    resourceType: target.resourceType,
    resourceId: target.resourceId,
  }

  if (turnstileToken) {
    base.turnstileToken = turnstileToken
  }

  if (target.resourceType === 'message') {
    base.messageId = target.resourceId
  }

  return base
}

export interface SubscriptionStatusResponse {
  isSubscribed: boolean
  status: string
  plan: string | null
  expiresAt: string | null
  daysRemaining: number
  history?: Array<{
    id: string
    planId: string
    status: string
    amount: number
    startsAt: string
    expiresAt: string
  }>
}

export interface CustomerData {
  name?: string
  email?: string
  tax_id?: string
}

export const paymentService = {
  createPix(target: PaymentTarget, turnstileToken?: string, customer?: CustomerData) {
    const payload = buildCreatePayload(target, 'pix', turnstileToken)
    if (customer) {
      payload.customer = customer
    }
    return turnstileToken
      ? api.post<PixPaymentResponse>('/payments/create', payload, { headers: { 'cf-turnstile-response': turnstileToken } })
      : api.post<PixPaymentResponse>('/payments/create', payload)
  },

  getStatus(target: PaymentTarget) {
    return api.get<PaymentStatusResponse>(`/payments/status/${target.resourceType}/${target.resourceId}`)
  },

  simulateApproval(target: PaymentTarget) {
    return api.post<{ success: boolean; message: string }>('/payments/simulate-approval', {
      resourceType: target.resourceType,
      resourceId: target.resourceId,
    })
  },

  createSubscriptionPix(turnstileToken?: string, customer?: CustomerData) {
    const payload: Record<string, unknown> = {
      paymentMethod: 'pix',
      planId: 'monthly_unlimited',
    }
    if (turnstileToken) {
      payload.turnstileToken = turnstileToken
    }
    if (customer) {
      payload.customer = customer
    }

    return turnstileToken
      ? api.post<PixPaymentResponse & { amount: number; planId: string }>(
          '/payments/subscription/checkout',
          payload,
          { headers: { 'cf-turnstile-response': turnstileToken } }
        )
      : api.post<PixPaymentResponse & { amount: number; planId: string }>(
          '/payments/subscription/checkout',
          payload
        )
  },

  getSubscriptionStatus() {
    return api.get<SubscriptionStatusResponse>('/payments/subscription/status')
  },

  simulateSubscriptionApproval() {
    return api.post<{ success: boolean; message: string; isSubscribed: boolean; expiresAt: string; daysRemaining: number }>(
      '/payments/simulate-subscription',
      {}
    )
  },
}
