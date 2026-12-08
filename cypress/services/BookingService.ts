import type { Booking, CreatedBooking } from '../types'
import { BaseService } from './BaseService'

type RequestOverrides = Partial<Pick<Cypress.RequestOptions, 'failOnStatusCode'>>

// Restful-Booker reads the token from a cookie, not from an Authorization header.
const authCookie = (token: string) => ({ Cookie: `token=${token}` })

class BookingService extends BaseService {
  constructor() {
    super('/booking')
  }

  create(booking: Booking) {
    return this.request<CreatedBooking>({ method: 'POST', body: booking })
  }

  get(id: number, overrides: RequestOverrides = {}) {
    return this.request<Booking>({ method: 'GET', path: `/${id}`, ...overrides })
  }

  update(id: number, booking: Booking, token: string, overrides: RequestOverrides = {}) {
    return this.request<Booking>({
      method: 'PUT',
      path: `/${id}`,
      headers: authCookie(token),
      body: booking,
      ...overrides,
    })
  }

  delete(id: number, token: string) {
    return this.request({ method: 'DELETE', path: `/${id}`, headers: authCookie(token) })
  }
}

export const bookingService = new BookingService()
