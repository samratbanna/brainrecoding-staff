"use client";
import { MainLayout } from "@/layouts/MainLayouts";
import { MyFormsList } from "@/component/formSubmit/MyFormsList";

export default function Page() {
  return (
    <MainLayout>
      <MyFormsList />
    </MainLayout>
  );
}
