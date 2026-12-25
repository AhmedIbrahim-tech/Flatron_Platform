import React from "react";
import { Link } from "react-router-dom";
import {
  FolderTree,
  FileCode2,
  Terminal,
  AlertOctagon,
} from "lucide-react";
import { useStackBuilderStore } from "@/features/stack-builder/store/stackBuilderStore";
import { PageIntro } from "@/shared/components/ui/PageIntro";
import { linkClasses } from "@/shared/components/ui/link-classes";
import {
  BuilderTabs,
  PreviewPanel,
  StatusBadge,
  PresetBar,
  StackSummaryBar,
} from "./ui";
import { ProjectSection } from "./ProjectSection";
import { BackendSection } from "./BackendSection";
import { FrontendSection } from "./FrontendSection";
import { ProjectToolingSection } from "./ProjectToolingSection";
import { ArchitectureTree } from "./ArchitectureTree";
import { ConfigPreview } from "./ConfigPreview";
import { CliPreview } from "./CliPreview";
import { BuilderActions } from "./BuilderActions";

export const StackBuilderPreview: React.FC<{ heading?: "h1" | "h2" }> = ({
  heading = "h2",
}) => {
  const {
    config,
    validation,
    activeInspectorTab,
    expandedSections,
    setProjectName,
    setProjectType,
    setBackendPresentation,
    setBackendArchitecture,
    setBackendOrm,
    setBackendDatabase,
    setBackendAuth,
    setBackendMapping,
    setBackendLogging,
    toggleSignalR,
    toggleHangfire,
    toggleSwagger,
    toggleHealthChecks,
    setFrontendFramework,
    setFrontendTooling,
    setFrontendLanguage,
    setFrontendStyling,
    setFrontendState,
    setFrontendHttpClient,
    setFrontendForms,
    setFrontendUi,
    toggleFrontendI18n,
    setPackageManager,
    setActiveInspectorTab,
    toggleSectionExpanded,
    applyPreset,
  } = useStackBuilderStore();

  return (
    <section
      id="builder"
      className="py-10"
    >
      <div className="app-container">
        <PageIntro
          title="Stack Builder"
          heading={heading}
          aside={
            <Link to="/docs/stack-builder" className={linkClasses}>
              How the options work
            </Link>
          }
        >
          Pick the parts of your application. Combinations that do not work
          together are switched off, and the command updates as you go.
        </PageIntro>

        <div className="mb-5">
          <PresetBar config={config} onSelectPreset={applyPreset} />
        </div>

        <div className="mb-6">
          <StackSummaryBar config={config} />
        </div>

        <div className="grid grid-cols-1 items-start gap-6 lg:grid-cols-12">
          <div className="space-y-4 lg:col-span-7 xl:col-span-7">
            <ProjectSection
              config={config}
              validation={validation}
              expanded={expandedSections.project}
              onToggle={() => toggleSectionExpanded("project")}
              onSetName={setProjectName}
              onSetType={setProjectType}
            />

            <BackendSection
              config={config}
              expanded={expandedSections.backend}
              onToggle={() => toggleSectionExpanded("backend")}
              onSetProjectType={setProjectType}
              onSetPresentation={setBackendPresentation}
              onSetArchitecture={setBackendArchitecture}
              onSetOrm={setBackendOrm}
              onSetDatabase={setBackendDatabase}
              onSetAuth={setBackendAuth}
              onSetMapping={setBackendMapping}
              onSetLogging={setBackendLogging}
              onToggleSignalR={toggleSignalR}
              onToggleHangfire={toggleHangfire}
              onToggleSwagger={toggleSwagger}
              onToggleHealthChecks={toggleHealthChecks}
            />

            <FrontendSection
              config={config}
              expanded={expandedSections.frontend}
              onToggle={() => toggleSectionExpanded("frontend")}
              onSetProjectType={setProjectType}
              onSetFramework={setFrontendFramework}
              onSetTooling={setFrontendTooling}
              onSetLanguage={setFrontendLanguage}
              onSetStyling={setFrontendStyling}
              onSetState={setFrontendState}
              onSetHttpClient={setFrontendHttpClient}
              onSetForms={setFrontendForms}
              onSetUi={setFrontendUi}
              onToggleI18n={toggleFrontendI18n}
            />

            <ProjectToolingSection
              config={config}
              expanded={expandedSections.tooling ?? false}
              onToggle={() => toggleSectionExpanded("tooling")}
              onSetPackageManager={setPackageManager}
            />

            <BuilderActions config={config} validation={validation} />
          </div>

          <div className="space-y-4 lg:sticky lg:top-20 lg:col-span-5 xl:col-span-5">
            {!validation.isValid ? (
              <div role="alert" className="rounded-lg border border-danger/40 bg-danger/10 p-4 text-xs text-danger">
                <div className="mb-1.5 flex items-center gap-1.5 font-semibold">
                  <AlertOctagon className="h-4 w-4 shrink-0" />
                  <span>This combination needs a change</span>
                </div>
                <ul className="list-disc space-y-1 pl-4 text-xs">
                  {validation.errors.map((err, idx) => (
                    <li key={idx}>{err}</li>
                  ))}
                </ul>
              </div>
            ) : (
              <StatusBadge valid>
                These options work together.
              </StatusBadge>
            )}

            <PreviewPanel
              id="builder-preview-panel"
              labelledBy={`builder-preview-tab-${activeInspectorTab}`}
              header={
                <BuilderTabs
                  label="Project preview"
                  idPrefix="builder-preview"
                  tabs={[
                    {
                      id: "tree" as const,
                      label: "Architecture",
                      icon: <FolderTree className="h-3.5 w-3.5" />,
                    },
                    {
                      id: "config" as const,
                      label: "Config",
                      icon: <FileCode2 className="h-3.5 w-3.5" />,
                    },
                    {
                      id: "cli" as const,
                      label: "CLI",
                      icon: <Terminal className="h-3.5 w-3.5" />,
                    },
                  ]}
                  active={activeInspectorTab}
                  onChange={setActiveInspectorTab}
                />
              }
            >
              {!validation.isValid ? (
                <div className="p-8 text-center text-xs text-danger bg-surface">
                  <AlertOctagon className="mx-auto mb-2 h-7 w-7 text-danger" />
                  <p className="font-semibold text-xs">Cannot render architecture preview</p>
                  <p className="text-text-muted text-xs mt-1">
                    Resolve compatibility constraints to view filesystem output.
                  </p>
                </div>
              ) : (
                <>
                  {activeInspectorTab === "tree" && (
                    <ArchitectureTree config={config} />
                  )}

                  {activeInspectorTab === "config" && (
                    <ConfigPreview config={config} />
                  )}

                  {activeInspectorTab === "cli" && (
                    <CliPreview config={config} />
                  )}
                </>
              )}
            </PreviewPanel>
          </div>
        </div>
      </div>
    </section>
  );
};
