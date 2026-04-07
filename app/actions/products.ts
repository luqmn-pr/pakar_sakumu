"use server";

import { createClient } from "@/lib/supabase/server";
import { revalidatePath } from "next/cache";

export async function getProducts() {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("products")
    .select("*")
    .order("created_at", { ascending: false });

  if (error) throw error;
  return data;
}

export async function createProduct(formData: FormData) {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) throw new Error("Unauthorized");

  const { error } = await supabase.from("products").insert({
    user_id: user.id,
    name: formData.get("name") as string,
    sku: formData.get("sku") as string,
    category: formData.get("category") as string,
    price: parseFloat(formData.get("price") as string),
    cost_price: parseFloat(formData.get("cost_price") as string),
    stock: parseInt(formData.get("stock") as string),
    unit: formData.get("unit") as string,
  });

  if (error) throw error;
  revalidatePath("/products");
}

export async function updateProduct(id: string, formData: FormData) {
  const supabase = await createClient();

  const { error } = await supabase
    .from("products")
    .update({
      name: formData.get("name") as string,
      sku: formData.get("sku") as string,
      category: formData.get("category") as string,
      price: parseFloat(formData.get("price") as string),
      cost_price: parseFloat(formData.get("cost_price") as string),
      stock: parseInt(formData.get("stock") as string),
      unit: formData.get("unit") as string,
    })
    .eq("id", id);

  if (error) throw error;
  revalidatePath("/products");
}

export async function deleteProduct(id: string) {
  const supabase = await createClient();
  const { error } = await supabase.from("products").delete().eq("id", id);
  if (error) throw error;
  revalidatePath("/products");
}

export async function updateStock(id: string, quantity: number) {
  const supabase = await createClient();
  const { data: product } = await supabase
    .from("products")
    .select("stock")
    .eq("id", id)
    .single();

  if (!product) throw new Error("Produk tidak ditemukan");

  const newStock = product.stock + quantity;
  if (newStock < 0) throw new Error("Stok tidak mencukupi");

  const { error } = await supabase
    .from("products")
    .update({ stock: newStock })
    .eq("id", id);

  if (error) throw error;
  revalidatePath("/products");
  revalidatePath("/transactions");
}
