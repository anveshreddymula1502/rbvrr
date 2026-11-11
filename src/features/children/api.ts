import { supabase } from '@/lib/supabase';

export type Child = {
  id: string;
  fullName: string;
  admissionNo: string;
  rollNo: number | null;
  dob: string | null; // yyyy-MM-dd
  classId: string;
  className: string; // e.g. "Class 5-A", "UKG-A"
  relation: 'father' | 'mother' | 'guardian'; // how the logged-in parent is related
};

// The logged-in parent's current children, in name order.
export async function fetchMyChildren(parentId: string): Promise<Child[]> {
  const { data, error } = await supabase
    .from('parent_students')
    .select(
      'relation, student:students!inner(id, full_name, admission_no, roll_no, dob, class_id, is_active, class:classes!inner(name, section))',
    )
    .eq('parent_id', parentId)
    .eq('student.is_active', true);
  if (error) throw error;

  return data
    .map(({ relation, student }) => ({
      id: student.id,
      fullName: student.full_name,
      admissionNo: student.admission_no,
      rollNo: student.roll_no,
      dob: student.dob,
      classId: student.class_id,
      className: `${student.class.name}-${student.class.section}`,
      relation: relation as Child['relation'],
    }))
    .sort((a, b) => a.fullName.localeCompare(b.fullName));
}

// Which child to show: the one picked last time if still linked, otherwise the first.
export function pickSelectedChild(children: Child[], rememberedId: string | null): Child | null {
  return children.find((c) => c.id === rememberedId) ?? children[0] ?? null;
}
