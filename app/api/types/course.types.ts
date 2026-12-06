export type CourseData = {
  title: string;
  description: string;
  category: string;
  published: boolean;
};

export type Course = Omit<CourseData, 'published'> & {
  id: string;
  published: 0 | 1;
  created_at: number;
};

export type CatalogCourse = Course & {
  chapter_count: number;
};

export type ChapterData = {
  title: string;
  notes: string;
  video_url: string;
  homework: string;
  published: boolean;
};

export type CourseDetailsResponse = {
  course: Course;
  enrolled: boolean;
  chapters: {
    id: string;
    title: string;
  }[];
};

export type CreatedResourceResponse = {
  id: string;
};
