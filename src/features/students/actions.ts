"use server";

import { apiFetch } from "@/server/api/fetch";
import { createClient } from "@/server/supabase/server";

export type StudentImportRow = {
  row_number: number;
  student_number: string;
  full_name: string;
  program_code: string;
  year_level: number;
};

async function postStudents(endpoint: string, body: unknown) {
  const supabase = await createClient();
  const response = await apiFetch(supabase, endpoint, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
    cache: "no-store",
  });

  return response.json();
}

export async function checkStudentImport(rows: StudentImportRow[]) {
  return postStudents("/students/import/check", { rows });
}

export async function commitStudentImport(
  rows: StudentImportRow[],
  updateExisting: boolean,
) {
  return postStudents("/students/import/commit", { rows, updateExisting });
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
