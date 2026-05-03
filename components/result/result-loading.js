import { LoaderCircle } from "lucide-react";

export default function ResultLoading({
  title,
  description,
  variant = "spinner",
}) {
  if (variant === "placeholder") {
    return (
      <div className="flex h-full items-center justify-center">
        <div className="w-full rounded-xl border border-gray-200 px-6 py-16 text-center">
          <div className="mx-auto mb-5 h-11 w-11 rounded-full border border-blue-200" />
          <h3 className="mb-2 text-lg font-medium text-gray-500">{title}</h3>
          <p className="text-gray-400">{description}</p>
        </div>
      </div>
    );
  }

  return (
    <div className="flex h-full items-center justify-center">
      <div className="py-8 text-center">
        <LoaderCircle className="mx-auto mb-4 h-12 w-12 animate-spin text-blue-500" />
        <h3 className="mb-2 text-lg font-medium text-gray-700">{title}</h3>
        <p className="text-gray-500">{description}</p>
      </div>
    </div>
  );
}
