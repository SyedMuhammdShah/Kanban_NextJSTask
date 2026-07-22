import Footer from "@/components/shared/footer";

export default function AuthLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="flex flex-1 flex-col">
      <main className="flex flex-1 items-center justify-center p-6">{children}</main>
      <Footer />
    </div>
  );
}
