import type { AuthToken, Credentials } from '../types'
import { BaseService } from './BaseService'

class AuthService extends BaseService {
  constructor() {
    super('/auth')
  }

  createToken(credentials: Credentials) {
    return this.request<AuthToken>({ method: 'POST', body: credentials })
  }
}

export const authService = new AuthService()
