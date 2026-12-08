export interface Credentials {
  username: string
  password: string
}

export interface AuthToken {
  token: string
}

export interface BookingDates {
  checkin: string
  checkout: string
}

export interface Booking {
  firstname: string
  lastname: string
  totalprice: number
  depositpaid: boolean
  bookingdates: BookingDates
  additionalneeds?: string
}

export interface CreatedBooking {
  bookingid: number
  booking: Booking
}

export interface Customer {
  firstName: string
  lastName: string
  postalCode: string
}

export interface Product {
  name: string
  price: number
}

export interface CartLine extends Product {
  quantity: number
}
