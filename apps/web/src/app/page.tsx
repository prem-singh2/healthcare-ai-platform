import Link from "next/link";

export default function Home() {
  return (
    <main className="flex min-h-screen flex-col items-center justify-center gap-6 bg-gray-50 p-8 text-center text-gray-900">
      <h1 className="text-4xl font-bold">Healthcare Appointments</h1>

      <p className="max-w-md text-gray-600">
        Find a doctor, choose an available time and manage your appointments.
      </p>

      <div className="flex gap-3">
        <Link
          href="/login"
          className="rounded-lg bg-blue-600 px-5 py-3 text-white hover:bg-blue-700"
        >
          Sign in
        </Link>
        <Link
          href="/register"
          className="rounded-lg border border-gray-300 bg-white px-5 py-3"
        >
          Create account
        </Link>
      </div>
    </main>
  );
}
