"use server";

import { apiFetch } from "@/server/api/fetch";
import { createClient } from "@/server/supabase/server";
import type { StudentsSemester } from "@/features/students/api";

export type StudentImportRow = {
  row_number: number;
  student_number: string;
  full_name: string;
  program_code: string;
  year_level: number;
};

async function postStudents(
  endpoint: string,
  body: unknown,
  semester?: StudentsSemester,
) {
  const supabase = await createClient();
  const query = semester
    ? `?${new URLSearchParams({ semester: semester.schoolYear, term: semester.term })}`
    : "";
  const response = await apiFetch(supabase, `${endpoint}${query}`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
    cache: "no-store",
  });

  return response.json();
}

export async function checkStudentImport(
  rows: StudentImportRow[],
  semester: StudentsSemester,
) {
  return postStudents("/students/import/check", { rows }, semester);
}

export async function commitStudentImport(
  rows: StudentImportRow[],
  updateExisting: boolean,
  semester: StudentsSemester,
) {
  const rowsWithConfirmation = rows.map((row) => ({
    ...row,
    confirm_update: updateExisting,
  }));
  return postStudents("/students/import/commit", { rows: rowsWithConfirmation }, semester);
}

export async function createStudent(row: Omit<StudentImportRow, "row_number">) {
  return postStudents("/students", row);
}

export async function deleteStudent(studentNumber: string) {
  const supabase = await createClient();
  const response = await apiFetch(
    supabase,
    `/students/delete?student_number=${encodeURIComponent(studentNumber)}`,
    {
      method: "DELETE",
      cache: "no-store",
    },
  );

  return response.json();
}
