import { JDList } from "@/components/admin/jd-list";

export default function AdminPage() {
  return (
    <div className="mx-auto max-w-3xl">
      <div className="mb-6">
        <h1 className="text-2xl font-bold">Job Descriptions</h1>
        <p className="text-muted-foreground">
          Manage job descriptions for interview practice
        </p>
      </div>
      <JDList />
    </div>
  );
}
