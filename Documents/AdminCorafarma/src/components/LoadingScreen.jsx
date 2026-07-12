import React from 'react'

const LoadingScreen = () => {
    return (
        <div className="min-h-screen flex items-center justify-center bg-white dark:bg-gray-900">
            <div className="flex flex-col items-center">
                <div className="flex gap-2">
                    <span className="w-3 h-3 rounded-full bg-blue-600 animate-bounce"></span>
                    <span
                        className="w-3 h-3 rounded-full bg-blue-600 animate-bounce"
                        style={{ animationDelay: "0.15s" }}
                    ></span>
                    <span
                        className="w-3 h-3 rounded-full bg-blue-600 animate-bounce"
                        style={{ animationDelay: "0.3s" }}
                    ></span>
                </div>

                <h2 className="mt-6 text-xl font-semibold text-gray-800 dark:text-white">
                    Cargando...
                </h2>

                <p className="mt-2 text-gray-500 dark:text-gray-400">
                    Estamos preparando todo para ti.
                </p>
            </div>
        </div>
    )
}

export default LoadingScreen