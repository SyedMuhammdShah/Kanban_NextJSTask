export default function Footer() {
  return (
    <footer className="border-t border-slate-200 bg-white py-6">
      <div className="mx-auto max-w-7xl px-6 text-center font-['Inter'] text-xs text-slate-500">
        © {new Date().getFullYear()} Kanban Flow. All rights reserved.
      </div>
    </footer>
  );
}
