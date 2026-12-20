import { BadRequestException, PipeTransform } from '@nestjs/common';

/** 4a. Pipe: turns a route param like "5" into the number 5 (or rejects it). */
export class ParsePositiveIntPipe implements PipeTransform<string, number> {
  transform(value: string): number {
    const id = Number(value);
    if (!Number.isInteger(id) || id < 1) {
      throw new BadRequestException('ID must be a positive integer');
    }
    return id;
  }
}
