import * as z from 'zod';
import type { Request, Response, NextFunction } from 'express';
import { ValidationError } from '../utils/errors';


type ReqPart = 'body' | 'query' | 'params';

export const validate =
  <Schema extends z.ZodTypeAny>(schema: Schema, part: ReqPart = 'body') =>
    (req: Request, res: Response, next: NextFunction) => {
      const target = (req as any)[part];
      const result = schema.safeParse(target);

      if (!result.success) {

        const error = new ValidationError('Validation failed');
        (error as any).errors = z.flattenError(result.error);
        return next(error);
      }


      if (part === 'body') {
        (req as Request & { validatedBody: z.infer<Schema> }).validatedBody = result.data;
      } else if (part === 'query') {
        (req as Request & { validatedQuery: z.infer<Schema> }).validatedQuery = result.data;
      } else {
        (req as Request & { validatedParams: z.infer<Schema> }).validatedParams = result.data;
      }

      next();
    };