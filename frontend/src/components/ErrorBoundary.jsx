import { useRouteError } from 'react-router-dom';

export default function ErrorBoundary() {
    const error = useRouteError();

    return (
        <div className="min-h-screen bg-gray-50 flex flex-col justify-center py-12 sm:px-6 lg:px-8">
            <div className="mt-8 sm:mx-auto sm:w-full sm:max-w-md">
                <div className="bg-white py-8 px-4 shadow sm:rounded-lg sm:px-10">
                    <div className="text-center">
                        <h1 className="text-4xl font-bold text-red-600 mb-4">
                            {error.status === 404 ? '404' : 'Oops!'}
                        </h1>
                        <h2 className="text-2xl font-semibold text-gray-900 mb-4">
                            {error.status === 404
                                ? 'Page Not Found'
                                : 'Something went wrong!'}
                        </h2>
                        <p className="text-gray-600 mb-6">
                            {error.status === 404
                                ? "The page you're looking for doesn't exist or has been moved."
                                : error.message || 'An unexpected error occurred.'}
                        </p>
                        <a
                            href="/"
                            className="inline-flex items-center px-4 py-2 border border-transparent text-base font-medium rounded-md text-white bg-blue-600 hover:bg-blue-700"
                        >
                            Go back home
                        </a>
                    </div>
                </div>
            </div>
        </div>
    );
}