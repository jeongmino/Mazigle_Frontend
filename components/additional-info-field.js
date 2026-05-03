export default function AdditionalInfoField({
  value,
  onChange,
}) {
  return (
    <div>
      <label
        htmlFor="additionalInstructions"
        className="mb-4 block text-xl font-semibold text-gray-900"
      >
        추가 정보
      </label>
      <textarea
        id="additionalInstructions"
        rows={4}
        value={value}
        onChange={(event) => onChange(event.target.value)}
        placeholder="프로젝트에 대한 추가 정보나 특별한 요구사항을 입력해주세요..."
        className="w-full resize-none rounded-lg border border-gray-300 px-4 py-3 text-gray-900 focus:border-transparent focus:outline-none focus:ring-2 focus:ring-blue-500"
      />
    </div>
  );
}
