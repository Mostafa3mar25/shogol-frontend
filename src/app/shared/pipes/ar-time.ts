import { Pipe, PipeTransform } from '@angular/core';

/** الساعة بالتوقيت المحلي للمستخدم، مثلاً "10:42 ص" */
@Pipe({ name: 'arTime' })
export class ArTime implements PipeTransform {
  private readonly format = new Intl.DateTimeFormat('ar', { hour: 'numeric', minute: '2-digit' });

  transform(value: string | number | Date | null | undefined): string {
    if (value == null) return '';
    const d = new Date(value);
    return Number.isNaN(d.getTime()) ? '' : this.format.format(d);
  }
}
