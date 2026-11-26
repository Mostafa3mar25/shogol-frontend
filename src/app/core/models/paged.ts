/** شكل أي رد فيه ترقيم صفحات (هنستخدمه في الطلبات والإعلانات والمشتغلين) */
export interface Paged<T> {
  items: T[];
  total: number; // العدد الكلي بعد الفلترة، مش عدد عناصر الصفحة
  page: number;
  pageSize: number;
}
