import { supabase } from '@/lib/supabase';

export type TeachingClass = {
  id: string;
  name: string; // e.g. "Class 5-A"
  isClassTeacher: boolean; // the logged-in teacher is its class teacher
  classTeacher: string | null; // the class teacher's name, if one is set
  subjects: string[]; // the subjects this teacher teaches there
};

type ClassRow = {
  id: string;
  name: string;
  section: string;
  grade: number;
  class_teacher: { full_name: string | null } | null;
};

const CLASS_FIELDS = 'id, name, section, grade, class_teacher:staff_names(full_name)';

// Every class the teacher is class teacher of or teaches a subject in, youngest first.
export async function fetchTeachingClasses(teacherId: string): Promise<TeachingClass[]> {
  const [own, taught] = await Promise.all([
    supabase.from('classes').select(CLASS_FIELDS).eq('class_teacher_id', teacherId),
    supabase
      .from('subjects')
      .select(`name, class:classes!inner(${CLASS_FIELDS})`)
      .eq('teacher_id', teacherId),
  ]);
  if (own.error) throw own.error;
  if (taught.error) throw taught.error;

  const byId = new Map<string, TeachingClass & { grade: number }>();
  const entry = (c: ClassRow) => {
    if (!byId.has(c.id)) {
      byId.set(c.id, {
        id: c.id,
        name: `${c.name}-${c.section}`,
        grade: c.grade,
        isClassTeacher: false,
        classTeacher: c.class_teacher?.full_name ?? null,
        subjects: [],
      });
    }
    return byId.get(c.id)!;
  };
  for (const c of own.data) entry(c).isClassTeacher = true;
  for (const s of taught.data) entry(s.class).subjects.push(s.name);

  return [...byId.values()]
    .sort((a, b) => a.grade - b.grade || a.name.localeCompare(b.name))
    .map(({ grade: _grade, ...c }) => ({ ...c, subjects: c.subjects.sort() }));
}

// How many homework items the teacher has posted since a moment (ISO timestamp).
export async function countHomeworkPostedSince(teacherId: string, since: string) {
  const { data, error } = await supabase
    .from('homework')
    .select('id')
    .eq('created_by', teacherId)
    .gte('created_at', since);
  if (error) throw error;
  return data.length;
}
