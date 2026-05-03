export default function SubmitCta({
  onClick,
}) {
  return (
    <div className="flex justify-center pt-8">
      <button
        type="button"
        onClick={onClick}
        className="rounded-lg bg-green-600 px-8 py-4 text-lg font-semibold text-white transition-colors duration-200 hover:bg-green-700 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-green-600 disabled:cursor-not-allowed disabled:opacity-50"
      >
        견적 생성하기
      </button>
    </div>
  );
}
