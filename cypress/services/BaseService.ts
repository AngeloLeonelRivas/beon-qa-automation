type ServiceRequest = Omit<Partial<Cypress.RequestOptions>, 'url'> & { path?: string }

export abstract class BaseService {
  protected constructor(private readonly basePath: string) {}

  protected request<T>({ path = '', headers, ...options }: ServiceRequest) {
    return cy.request<T>({
      url: `${Cypress.expose('apiUrl')}${this.basePath}${path}`,
      headers: { Accept: 'application/json', ...headers },
      ...options,
    })
  }
}
