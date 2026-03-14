"use client";

import { cn } from "@/lib/utils";

interface Step {
  id: number;
  title: string;
  description: string;
}

interface WizardProgressProps {
  steps: Step[];
  currentStep: number;
}

export function WizardProgress({ steps, currentStep }: WizardProgressProps) {
  return (
    <nav aria-label="Progress" className="mb-8">
      <ol className="flex items-center justify-between">
        {steps.map((step, index) => {
          const isCompleted = currentStep > step.id;
          const isCurrent = currentStep === step.id;

          return (
            <li
              key={step.id}
              className={cn(
                "flex flex-col items-center relative",
                index < steps.length - 1 && "flex-1"
              )}
            >
              {/* Connector line */}
              {index < steps.length - 1 && (
                <div
                  className={cn(
                    "absolute top-4 left-1/2 w-full h-0.5 -translate-y-1/2",
                    isCompleted ? "bg-indigo-600" : "bg-gray-200"
                  )}
                />
              )}

              {/* Step circle */}
              <div
                className={cn(
                  "relative z-10 flex items-center justify-center w-8 h-8 rounded-full text-sm font-semibold border-2 transition-all",
                  isCompleted
                    ? "bg-indigo-600 border-indigo-600 text-white"
                    : isCurrent
                      ? "bg-white border-indigo-600 text-indigo-600"
                      : "bg-white border-gray-300 text-gray-500"
                )}
              >
                {isCompleted ? (
                  <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 20 20">
                    <path
                      fillRule="evenodd"
                      d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z"
                      clipRule="evenodd"
                    />
                  </svg>
                ) : (
                  step.id
                )}
              </div>

              {/* Step label */}
              <div className="mt-2 text-center hidden md:block">
                <p
                  className={cn(
                    "text-xs font-medium",
                    isCurrent
                      ? "text-indigo-600"
                      : isCompleted
                        ? "text-gray-700"
                        : "text-gray-400"
                  )}
                >
                  {step.title}
                </p>
              </div>
            </li>
          );
        })}
      </ol>

      {/* Mobile current step indicator */}
      <div className="mt-4 md:hidden">
        <p className="text-sm text-gray-500">
          Step {currentStep} of {steps.length}:{" "}
          <span className="font-medium text-gray-900">
            {steps.find((s) => s.id === currentStep)?.title}
          </span>
        </p>
        <div className="mt-2 w-full bg-gray-200 rounded-full h-2">
          <div
            className="bg-indigo-600 h-2 rounded-full transition-all"
            style={{
              width: `${((currentStep - 1) / (steps.length - 1)) * 100}%`,
            }}
          />
        </div>
      </div>
    </nav>
  );
}
