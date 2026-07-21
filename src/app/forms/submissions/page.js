"use client";
import { MainLayout } from "@/layouts/MainLayouts";
import { MyFormSubmissionsList } from "@/component/formSubmit/MyFormSubmissionsList";

export default function Page() {
  return (
    <MainLayout>
      <MyFormSubmissionsList />
    </MainLayout>
  );
}
