import ResultPageShell from "@/components/result/result-page-shell";

export default async function ResultPage({ searchParams }) {
  const params = await searchParams;

  return <ResultPageShell searchParams={params} />;
}
