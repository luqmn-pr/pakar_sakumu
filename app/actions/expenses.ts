"use server";

import { createClient } from "@/lib/supabase/server";
import { revalidatePath } from "next/cache";

export async function getExpenses() {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("expenses")
    .select("*")
    .order("expense_date", { ascending: false });

  if (error) throw error;
  return data;
}

export async function createExpense(formData: FormData) {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) throw new Error("Unauthorized");

  const { error } = await supabase.from("expenses").insert({
    user_id: user.id,
    category: formData.get("category") as string,
    expense_type: formData.get("expense_type") as string,
    amount: parseFloat(formData.get("amount") as string),
    description: formData.get("description") as string,
    expense_date: formData.get("expense_date") as string,
  });

  if (error) throw error;
  revalidatePath("/expenses");
  revalidatePath("/overview");
}

export async function updateExpense(id: string, formData: FormData) {
  const supabase = await createClient();

  const { error } = await supabase
    .from("expenses")
    .update({
      category: formData.get("category") as string,
      expense_type: formData.get("expense_type") as string,
      amount: parseFloat(formData.get("amount") as string),
      description: formData.get("description") as string,
      expense_date: formData.get("expense_date") as string,
    })
    .eq("id", id);

  if (error) throw error;
  revalidatePath("/expenses");
  revalidatePath("/overview");
}

export async function deleteExpense(id: string) {
  const supabase = await createClient();
  const { error } = await supabase.from("expenses").delete().eq("id", id);
  if (error) throw error;
  revalidatePath("/expenses");
  revalidatePath("/overview");
}
