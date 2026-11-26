export interface RequestItem {
  id: number;
  title: string;
  description: string;
  tags: string[];
  skillIds: string[]; // معرّفات المهارات (نفس IDs في skills.ts)
  city: string;
  offersCount: number;
  budget: number;
  createdAt: string; // ISO، والـ Pipe بيحوّله لـ "قبل 30 دقيقة"
}

export interface RequestFilters {
  q: string;
  skills: string[];
  city: string;
  page: number;
}
