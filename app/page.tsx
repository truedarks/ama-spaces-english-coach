import Link from 'next/link'

export default function Home() {
  return (
    <main className="min-h-screen flex flex-col items-center justify-center p-8">
      <div className="max-w-2xl w-full text-center">
        <h1 className="text-4xl font-bold mb-4">
          AMA & Spaces English Coach
        </h1>
        <p className="text-xl text-gray-700 mb-8 font-medium">
          Master the art of hosting engaging conversations
        </p>
        <div className="space-y-4">
          <Link
            href="/onboarding"
            className="block w-full bg-primary-600 text-white py-3 px-6 rounded-lg hover:bg-primary-700 transition"
          >
            Get Started
          </Link>
          <Link
            href="/login"
            className="block w-full bg-gray-200 text-gray-800 py-3 px-6 rounded-lg hover:bg-gray-300 transition"
          >
            Login
          </Link>
        </div>
      </div>
    </main>
  )
}

