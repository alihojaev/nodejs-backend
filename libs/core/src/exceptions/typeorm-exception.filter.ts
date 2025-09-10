import { ArgumentsHost, BadRequestException, Catch, ExceptionFilter } from '@nestjs/common';
import { QueryFailedError } from 'typeorm';

@Catch(QueryFailedError)
export class TypeOrmExceptionFilter implements ExceptionFilter {
  catch(exception: QueryFailedError, host: ArgumentsHost) {
    const ctx = host.switchToHttp();
    const response = ctx.getResponse();

    const message = (exception as any)?.message ?? 'Database error';
    const code = (exception as any)?.code;

    const error = new BadRequestException({ message, code });
    const res: any = error.getResponse();
    response.status(400).json(res);
  }
}


