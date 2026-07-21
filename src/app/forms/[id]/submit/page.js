"use client";
import { MainLayout } from "@/layouts/MainLayouts";
import { SubmitFormPage } from "@/component/formSubmit/SubmitFormPage";

export default function Page({ params }) {
  return (
    <MainLayout>
      <SubmitFormPage formId={params.id} />
    </MainLayout>
  );
}
