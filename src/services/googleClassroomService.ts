const CLASSROOM_API_BASE = 'https://classroom.googleapis.com/v1';

export interface ClassroomCourse {
  id: string;
  name: string;
  section?: string;
  descriptionHeading?: string;
  description?: string;
  room?: string;
  ownerId?: string;
  creationTime?: string;
  updateTime?: string;
  enrollmentCode?: string;
  courseState?: 'ACTIVE' | 'ARCHIVED' | 'PROVISIONED' | 'DECLINED' | 'SUSPENDED';
  alternateLink?: string;
}

export interface ClassroomMaterial {
  driveFile?: {
    driveFile?: {
      id: string;
      title: string;
      alternateLink?: string;
      thumbnailUrl?: string;
    };
    shareMode?: string;
  };
  youtubeVideo?: {
    id: string;
    title: string;
    alternateLink?: string;
    thumbnailUrl?: string;
  };
  link?: {
    url: string;
    title?: string;
    thumbnailUrl?: string;
  };
  form?: {
    formUrl: string;
    responseUrl?: string;
    title?: string;
    thumbnailUrl?: string;
  };
}

export interface ClassroomAnnouncement {
  id: string;
  courseId: string;
  text: string;
  materials?: ClassroomMaterial[];
  state?: string;
  creationTime?: string;
  updateTime?: string;
  alternateLink?: string;
  creatorUserId?: string;
}

export interface ClassroomTopic {
  courseId: string;
  topicId: string;
  name: string;
  updateTime?: string;
}

export interface ClassroomCourseWork {
  id: string;
  courseId: string;
  title: string;
  description?: string;
  materials?: ClassroomMaterial[];
  state?: 'PUBLISHED' | 'DRAFT' | 'DELETED';
  alternateLink?: string;
  creationTime?: string;
  updateTime?: string;
  dueDate?: { year: number; month: number; day: number };
  dueTime?: { hours?: number; minutes?: number };
  maxPoints?: number;
  workType?: 'ASSIGNMENT' | 'SHORT_ANSWER_QUESTION' | 'MULTIPLE_CHOICE_QUESTION';
  topicId?: string;
}

export interface ClassroomCourseWorkMaterial {
  id: string;
  courseId: string;
  title: string;
  description?: string;
  materials?: ClassroomMaterial[];
  state?: string;
  alternateLink?: string;
  creationTime?: string;
  updateTime?: string;
  topicId?: string;
}

export interface ClassroomStudentSubmission {
  id: string;
  courseId: string;
  courseWorkId: string;
  userId: string;
  state: 'NEW' | 'CREATED' | 'TURNED_IN' | 'RETURNED' | 'RECLAIMED_BY_STUDENT';
  late?: boolean;
  assignedGrade?: number;
  draftGrade?: number;
  alternateLink?: string;
  updateTime?: string;
}

export interface ClassroomUserProfile {
  id: string;
  name?: {
    givenName?: string;
    familyName?: string;
    fullName?: string;
  };
  emailAddress?: string;
  photoUrl?: string;
}

export interface ClassroomParticipant {
  courseId: string;
  userId: string;
  profile: ClassroomUserProfile;
}

async function classroomFetch<T>(
  accessToken: string,
  path: string,
  options: RequestInit = {}
): Promise<T> {
  const res = await fetch(`${CLASSROOM_API_BASE}${path}`, {
    ...options,
    headers: {
      Authorization: `Bearer ${accessToken}`,
      'Content-Type': 'application/json',
      ...(options.headers || {}),
    },
  });

  if (res.status === 401) {
    const err = new Error('Google Classroom oturumunuzun süresi doldu. Lütfen tekrar Google ile giriş yapın.');
    (err as any).code = 'CLASSROOM_AUTH_EXPIRED';
    throw err;
  }

  const rawText = await res.text();
  let data: any = {};
  if (rawText) {
    try {
      data = JSON.parse(rawText);
    } catch {
      data = {};
    }
  }

  if (!res.ok) {
    const apiMessage = data?.error?.message || `Google Classroom API hatası (${res.status})`;
    throw new Error(apiMessage);
  }

  return data as T;
}

export async function listCourses(accessToken: string): Promise<ClassroomCourse[]> {
  const data = await classroomFetch<{ courses?: ClassroomCourse[] }>(
    accessToken,
    '/courses?pageSize=30&courseStates=ACTIVE&courseStates=ARCHIVED'
  );
  return data.courses || [];
}

export async function createCourse(
  accessToken: string,
  input: {
    name: string;
    section?: string;
    descriptionHeading?: string;
    description?: string;
    room?: string;
  }
): Promise<ClassroomCourse> {
  return classroomFetch<ClassroomCourse>(accessToken, '/courses', {
    method: 'POST',
    body: JSON.stringify({
      name: input.name,
      section: input.section || undefined,
      descriptionHeading: input.descriptionHeading || undefined,
      description: input.description || undefined,
      room: input.room || undefined,
      ownerId: 'me',
      courseState: 'ACTIVE',
    }),
  });
}

export async function deleteCourse(accessToken: string, courseId: string): Promise<void> {
  await classroomFetch(accessToken, `/courses/${encodeURIComponent(courseId)}`, {
    method: 'DELETE',
  });
}

export async function listAnnouncements(
  accessToken: string,
  courseId: string
): Promise<ClassroomAnnouncement[]> {
  const data = await classroomFetch<{ announcements?: ClassroomAnnouncement[] }>(
    accessToken,
    `/courses/${encodeURIComponent(courseId)}/announcements?pageSize=25`
  );
  return data.announcements || [];
}

export async function createAnnouncement(
  accessToken: string,
  courseId: string,
  text: string
): Promise<ClassroomAnnouncement> {
  return classroomFetch<ClassroomAnnouncement>(
    accessToken,
    `/courses/${encodeURIComponent(courseId)}/announcements`,
    {
      method: 'POST',
      body: JSON.stringify({ text, state: 'PUBLISHED' }),
    }
  );
}

export async function deleteAnnouncement(
  accessToken: string,
  courseId: string,
  announcementId: string
): Promise<void> {
  await classroomFetch(
    accessToken,
    `/courses/${encodeURIComponent(courseId)}/announcements/${encodeURIComponent(announcementId)}`,
    { method: 'DELETE' }
  );
}

export async function listTopics(
  accessToken: string,
  courseId: string
): Promise<ClassroomTopic[]> {
  const data = await classroomFetch<{ topic?: ClassroomTopic[] }>(
    accessToken,
    `/courses/${encodeURIComponent(courseId)}/topics?pageSize=30`
  );
  return data.topic || [];
}

export async function createTopic(
  accessToken: string,
  courseId: string,
  name: string
): Promise<ClassroomTopic> {
  return classroomFetch<ClassroomTopic>(
    accessToken,
    `/courses/${encodeURIComponent(courseId)}/topics`,
    {
      method: 'POST',
      body: JSON.stringify({ name }),
    }
  );
}

export async function listCourseWork(
  accessToken: string,
  courseId: string
): Promise<ClassroomCourseWork[]> {
  const data = await classroomFetch<{ courseWork?: ClassroomCourseWork[] }>(
    accessToken,
    `/courses/${encodeURIComponent(courseId)}/courseWork?pageSize=30`
  );
  return data.courseWork || [];
}

export async function createCourseWork(
  accessToken: string,
  courseId: string,
  input: {
    title: string;
    description?: string;
    maxPoints?: number;
    topicId?: string;
    dueDateStr?: string; // YYYY-MM-DD
  }
): Promise<ClassroomCourseWork> {
  const payload: Record<string, any> = {
    title: input.title,
    description: input.description || undefined,
    workType: 'ASSIGNMENT',
    state: 'PUBLISHED',
    topicId: input.topicId || undefined,
  };

  if (typeof input.maxPoints === 'number' && !Number.isNaN(input.maxPoints)) {
    payload.maxPoints = input.maxPoints;
  }

  if (input.dueDateStr) {
    const parts = input.dueDateStr.split('-').map(Number);
    if (parts.length === 3 && parts.every((n) => !Number.isNaN(n))) {
      payload.dueDate = { year: parts[0], month: parts[1], day: parts[2] };
      payload.dueTime = { hours: 23, minutes: 59 };
    }
  }

  return classroomFetch<ClassroomCourseWork>(
    accessToken,
    `/courses/${encodeURIComponent(courseId)}/courseWork`,
    {
      method: 'POST',
      body: JSON.stringify(payload),
    }
  );
}

export async function deleteCourseWork(
  accessToken: string,
  courseId: string,
  courseWorkId: string
): Promise<void> {
  await classroomFetch(
    accessToken,
    `/courses/${encodeURIComponent(courseId)}/courseWork/${encodeURIComponent(courseWorkId)}`,
    { method: 'DELETE' }
  );
}

export async function listCourseWorkMaterials(
  accessToken: string,
  courseId: string
): Promise<ClassroomCourseWorkMaterial[]> {
  const data = await classroomFetch<{ courseWorkMaterial?: ClassroomCourseWorkMaterial[] }>(
    accessToken,
    `/courses/${encodeURIComponent(courseId)}/courseWorkMaterials?pageSize=30`
  );
  return data.courseWorkMaterial || [];
}

export async function listMySubmissions(
  accessToken: string,
  courseId: string,
  courseWorkId: string
): Promise<ClassroomStudentSubmission[]> {
  const data = await classroomFetch<{ studentSubmissions?: ClassroomStudentSubmission[] }>(
    accessToken,
    `/courses/${encodeURIComponent(courseId)}/courseWork/${encodeURIComponent(courseWorkId)}/studentSubmissions?userId=me`
  );
  return data.studentSubmissions || [];
}

export async function turnInSubmission(
  accessToken: string,
  courseId: string,
  courseWorkId: string,
  submissionId: string
): Promise<void> {
  await classroomFetch(
    accessToken,
    `/courses/${encodeURIComponent(courseId)}/courseWork/${encodeURIComponent(courseWorkId)}/studentSubmissions/${encodeURIComponent(submissionId)}:turnIn`,
    {
      method: 'POST',
      body: JSON.stringify({}),
    }
  );
}

export async function listTeachers(
  accessToken: string,
  courseId: string
): Promise<ClassroomParticipant[]> {
  const data = await classroomFetch<{ teachers?: ClassroomParticipant[] }>(
    accessToken,
    `/courses/${encodeURIComponent(courseId)}/teachers?pageSize=30`
  );
  return data.teachers || [];
}

export async function listStudents(
  accessToken: string,
  courseId: string
): Promise<ClassroomParticipant[]> {
  const data = await classroomFetch<{ students?: ClassroomParticipant[] }>(
    accessToken,
    `/courses/${encodeURIComponent(courseId)}/students?pageSize=50`
  );
  return data.students || [];
}
