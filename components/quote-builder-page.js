"use client";

import { useRouter } from "next/navigation";
import { useEffect, useMemo, useState } from "react";
import AppHeader from "@/components/app-header";
import AdditionalInfoField from "@/components/additional-info-field";
import OptionGrid from "@/components/option-grid";
import SectionTitle from "@/components/section-title";
import SubmitCta from "@/components/submit-cta";
import { industryOptions, projectTypeOptions } from "@/data/options";

const RESULT_CONTEXT_STORAGE_KEY = "mazigle-result-context";

export default function QuoteBuilderPage() {
  const router = useRouter();
  const [selectedIndustry, setSelectedIndustry] = useState(null);
  const [selectedProjectType, setSelectedProjectType] = useState(null);
  const [additionalInstructions, setAdditionalInstructions] = useState("");
  const [validationMessage, setValidationMessage] = useState("");

  useEffect(() => {
    if (typeof window === "undefined") {
      return;
    }
    window.sessionStorage.removeItem(RESULT_CONTEXT_STORAGE_KEY);
  }, []);

  const isFormValid = useMemo(() => {
    return Boolean(selectedIndustry && selectedProjectType);
  }, [selectedIndustry, selectedProjectType]);

  const handleSubmit = () => {
    if (!selectedIndustry || !selectedProjectType) {
      setValidationMessage("산업 분야와 프로젝트 유형을 각각 1개씩 선택해주세요.");
      return;
    }

    const resultContext = {
      industryId: selectedIndustry.id,
      industry: selectedIndustry.title,
      customer: `${selectedIndustry.title} 대기업`,
      projectTypeId: selectedProjectType.id,
      projectType: selectedProjectType.title,
      additionalInstructions: additionalInstructions.trim(),
    };

    if (typeof window !== "undefined") {
      window.sessionStorage.setItem(
        RESULT_CONTEXT_STORAGE_KEY,
        JSON.stringify(resultContext)
      );
    }

    const query = new URLSearchParams({
      industryId: resultContext.industryId,
      industry: resultContext.industry,
      customer: resultContext.customer,
      projectTypeId: resultContext.projectTypeId,
      projectType: resultContext.projectType,
      additionalInstructions: resultContext.additionalInstructions,
    });

    router.push(`/result?${query.toString()}`);
  };

  const handleIndustrySelect = (option) => {
    setSelectedIndustry(option);
    setValidationMessage("");
  };

  const handleProjectTypeSelect = (option) => {
    setSelectedProjectType(option);
    setValidationMessage("");
  };

  const handleInstructionsChange = (value) => {
    setAdditionalInstructions(value);
  };

  return (
    <div className="flex min-h-screen flex-col bg-gray-50">
      <AppHeader />

      <div className="flex-1">
        <main className="min-h-screen bg-white p-8">
          <div className="mx-auto flex max-w-6xl flex-1 flex-col">
            <div className="mb-8 text-center">
              <h1 className="mb-2 text-3xl font-bold text-gray-900">
                IT 프로젝트 견적 생성
              </h1>
              <p className="text-gray-600">
                고객사 산업 분야와 IT 프로젝트 유형을 선택하여 견적을 생성하세요
              </p>
            </div>

            <div className="space-y-8">
              <section>
                <SectionTitle>고객사 산업 분야</SectionTitle>
                <OptionGrid
                  options={industryOptions}
                  group="industry"
                  selectedId={selectedIndustry?.id ?? null}
                  onSelect={handleIndustrySelect}
                />
              </section>

              <section>
                <SectionTitle>IT 프로젝트 유형</SectionTitle>
                <OptionGrid
                  options={projectTypeOptions}
                  group="project"
                  selectedId={selectedProjectType?.id ?? null}
                  onSelect={handleProjectTypeSelect}
                />
              </section>

              <section>
                <AdditionalInfoField
                  value={additionalInstructions}
                  onChange={handleInstructionsChange}
                />
              </section>

              <div>
                {validationMessage ? (
                  <p
                    aria-live="polite"
                    className={`mb-3 text-center text-sm ${
                      isFormValid ? "text-green-700" : "text-red-600"
                    }`}
                  >
                    {validationMessage}
                  </p>
                ) : null}
                <SubmitCta onClick={handleSubmit} />
              </div>
            </div>
          </div>
        </main>
      </div>
    </div>
  );
}
