"use client";
import { PublicFormPage } from "@/component/publicForm/PublicFormPage";

export default function Page({ params }) {
  return <PublicFormPage token={params.token} />;
}
