import { Header } from "@/components/shared/header";
import { Footer } from "@/components/landing/footer";
import { InterviewConfigForm } from "@/components/setup/interview-config-form";

export default function SetupPage() {
  return (
    <div className="flex min-h-screen flex-col">
      <Header />
      <main className="flex-1 py-12">
        <div className="container mx-auto px-4">
          <div className="mx-auto mb-8 max-w-2xl text-center">
            <h1 className="mb-2 text-3xl font-bold">Configure Your Interview</h1>
            <p className="text-muted-foreground">
              Customize your practice session to match your target role and goals.
            </p>
          </div>
          <InterviewConfigForm />
        </div>
      </main>
      <Footer />
    </div>
  );
}
