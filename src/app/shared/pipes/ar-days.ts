import { Pipe, PipeTransform } from '@angular/core';

/** يوم، يومين، 5 أيام، 11 يوماً (قواعد العدد في العربي) */
@Pipe({ name: 'arDays' })
export class ArDays implements PipeTransform {
  transform(n: number): string {
    return n === 1 ? 'يوم' : n === 2 ? 'يومين' : n <= 10 ? `${n} أيام` : `${n} يوماً`;
  }
}