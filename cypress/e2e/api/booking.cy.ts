import credentials from '../../fixtures/api/auth.json'
import booking from '../../fixtures/api/booking.json'
import { authService } from '../../services/AuthService'
import { bookingService } from '../../services/BookingService'
import type { Booking } from '../../types'

describe('Booking API (Restful-Booker)', () => {
  const updatedBooking: Booking = {
    ...booking,
    bookingdates: { ...booking.bookingdates, checkout: '2019-01-15' },
  }

  it('runs the full lifecycle: auth, create, read, update and delete', () => {
    let token: string
    let bookingId: number

    authService
      .createToken(credentials)
      .then(({ status, body }) => {
        expect(status, 'POST /auth').to.eq(200)
        expect(body.token, 'token').to.be.a('string').and.have.length.greaterThan(0)
        token = body.token
        return bookingService.create(booking)
      })
      .then(({ status, body }) => {
        expect(status, 'POST /booking').to.eq(200)
        expect(body.bookingid, 'bookingid').to.be.a('number')
        expect(body.booking, 'created booking').to.deep.equal(booking)
        bookingId = body.bookingid
        return bookingService.get(bookingId)
      })
      .then(({ status, body }) => {
        expect(status, 'GET /booking/:id').to.eq(200)
        expect(body, 'retrieved booking').to.deep.equal(booking)
        return bookingService.update(bookingId, updatedBooking, token)
      })
      .then(({ status, body }) => {
        expect(status, 'PUT /booking/:id').to.eq(200)
        expect(body, 'updated booking').to.deep.equal(updatedBooking)
        return bookingService.get(bookingId)
      })
      .then(({ body }) => {
        expect(body, 'booking after the update').to.deep.equal(updatedBooking)
        return bookingService.delete(bookingId, token)
      })
      .then(({ status }) => {
        expect(status, 'DELETE /booking/:id').to.eq(201)
        return bookingService.get(bookingId, { failOnStatusCode: false })
      })
      .then(({ status }) => {
        expect(status, 'GET /booking/:id after the delete').to.eq(404)
      })
  })

  it('rejects an update with an invalid token and keeps the booking unchanged', () => {
    bookingService.create(booking).then(({ body: { bookingid } }) => {
      bookingService
        .update(bookingid, updatedBooking, 'invalid-token', { failOnStatusCode: false })
        .its('status')
        .should('eq', 403)
      bookingService.get(bookingid).its('body').should('deep.equal', booking)
    })
  })
})
