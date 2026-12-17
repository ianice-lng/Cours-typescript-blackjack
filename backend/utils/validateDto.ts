import { plainToInstance, type ClassConstructor } from 'class-transformer'
import { validate } from 'class-validator'
import { BadRequestError } from '../errors.ts'

/**
 * Transforme des données brutes en instance de DTO, puis la valide avec class-validator.
 * Les propriétés que le DTO ne déclare pas sont refusées.
 *
 * @param cls - Classe du DTO, décorée avec class-validator.
 * @param input - Données brutes, par exemple `request.body` ou `request.params`.
 * @returns L'instance du DTO, validée.
 * @throws {@link BadRequestError} si `input` n'est pas un objet ou si la validation échoue.
 * Le message liste alors les contraintes non respectées.
 */
export const validateDto = async <T extends object>(cls: ClassConstructor<T>, input: unknown): Promise<T> => {
  if(typeof input !== 'object' || input === null || Array.isArray(input)) {
    throw new BadRequestError('Invalid request data')
  }

  const dto = plainToInstance(cls, input)
  const errors = await validate(dto, { whitelist: true, forbidNonWhitelisted: true })

  if(errors.length > 0) {
    const messages = errors.flatMap((error) => Object.values(error.constraints ?? {}))
    throw new BadRequestError(messages.join(', '))
  }

  return dto
}
