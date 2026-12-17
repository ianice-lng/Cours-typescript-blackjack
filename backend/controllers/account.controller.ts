import { type FastifyInstance } from 'fastify'
import * as accountService from '../services/account.service.ts'
import { toAccountPresenter, toSessionPresenter } from '../presenters/account.presenter.ts'
import { type AccountDto, type SessionDto } from '../dto/account.dto.ts'
import { CredentialsDto } from '../dto/account.request.ts'
import { validateDto } from '../utils/validateDto.ts'

/**
 * Plugin Fastify qui déclare les routes du compte :
 * - `POST /auth/register` crée un compte et renvoie un jeton de session ;
 * - `POST /auth/login` renvoie un jeton de session ;
 * - `GET /auth/me` renvoie le compte connecté et ses jetons ;
 * - `POST /auth/logout` ferme la session.
 *
 * @param server - Instance Fastify sur laquelle les routes sont enregistrées.
 */
export const accountController = async (server: FastifyInstance) => {

  server.post('/auth/register', async (request, reply): Promise<SessionDto> => {
    const body = await validateDto(CredentialsDto, request.body ?? {})
    const { token, account } = await accountService.register(body)
    reply.code(201)
    return toSessionPresenter(token, account)
  })

  server.post('/auth/login', async (request): Promise<SessionDto> => {
    const body = await validateDto(CredentialsDto, request.body ?? {})
    const { token, account } = await accountService.login(body)
    return toSessionPresenter(token, account)
  })

  server.get('/auth/me', async (request): Promise<AccountDto> => {
    const account = await accountService.authenticate(request.headers.authorization)
    return toAccountPresenter(account)
  })

  server.post('/auth/logout', async (request, reply) => {
    await accountService.logout(request.headers.authorization)
    return reply.code(204).send()
  })
}
