import { randomUUID } from 'node:crypto';
import { CourseFactory } from '../factories/CourseFactory';
import { ChapterFactory } from '../factories/ChapterFactory';

export const prefix = `AT07-${randomUUID().slice(0, 8)}`;

export const courseA = CourseFactory.create({
  title: `${prefix} Course A`,
  published: true,
});

export const courseB = CourseFactory.create({
  title: `${prefix} Course B`,
  published: false,
});

export const chapterA1 = ChapterFactory.create({
  title: 'Chapter A1',
  published: true,
});

export const chapterA2 = ChapterFactory.create({
  title: 'Chapter A2',
  published: false,
});

export const chapterA3 = ChapterFactory.create({
  title: 'Chapter A3',
  published: true,
});
