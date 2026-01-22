'use client'

export default function GlobalError({
  error,
  reset,
}: {
  error: Error & { digest?: string }
  reset: () => void
}) {
  return (
    <html>
      <body>
        <div className="min-h-screen flex items-center justify-center bg-background">
          <div className="text-center">
            <h2 className="text-xl font-bold mb-4">Щось пішло не так!</h2>
            <button
              onClick={() => reset()}
              className="px-4 py-2 bg-primary text-white rounded-lg"
            >
              Спробувати знову
            </button>
          </div>
        </div>
      </body>
    </html>
  )
}
