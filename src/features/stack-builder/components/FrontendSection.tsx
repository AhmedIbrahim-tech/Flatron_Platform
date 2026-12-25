import React from "react";
import { Globe, } from "lucide-react";
import {
  CollapsibleSection,
  OptionGroup,
  ToggleCard,
} from "./ui";
import {
  FRONTEND_FRAMEWORKS,
  FRONTEND_TOOLINGS,
  FRONTEND_LANGUAGES,
  FRONTEND_STYLINGS,
  FRONTEND_STATES,
  FRONTEND_HTTP_CLIENTS,
  FRONTEND_FORMS,
  FRONTEND_UIS,
} from "../capabilities";
import type {
  FrontendFramework,
  FrontendTooling,
  FrontendLanguage,
  FrontendStyling,
  FrontendState,
  FrontendHttpClient,
  FrontendForms,
  FrontendUi,
  StackConfiguration,
  ProjectType,
} from "../types";

interface FrontendSectionProps {
  config: StackConfiguration;
  expanded: boolean;
  onToggle: () => void;
  onSetProjectType: (type: ProjectType) => void;
  onSetFramework: (f: FrontendFramework) => void;
  onSetTooling: (t: FrontendTooling) => void;
  onSetLanguage: (l: FrontendLanguage) => void;
  onSetStyling: (s: FrontendStyling) => void;
  onSetState: (st: FrontendState) => void;
  onSetHttpClient: (h: FrontendHttpClient) => void;
  onSetForms: (fo: FrontendForms) => void;
  onSetUi: (ui: FrontendUi) => void;
  onToggleI18n: () => void;
}

export const FrontendSection: React.FC<FrontendSectionProps> = ({
  config,
  expanded,
  onToggle,
  onSetProjectType,
  onSetFramework,
  onSetTooling,
  onSetLanguage,
  onSetStyling,
  onSetState,
  onSetHttpClient,
  onSetForms,
  onSetUi,
  onToggleI18n,
}) => {
  const isBackendOnly = config.projectType === "backend";
  const f = config.frontend;

  const summaryBadges = isBackendOnly
    ? []
    : f.framework === "React"
      ? [
          "React",
          f.tooling,
          f.styling === "Tailwind CSS" ? "Tailwind" : "Bootstrap",
          f.state !== "None" ? (f.state === "Redux Toolkit" ? "Redux" : f.state) : "No Store",
          f.httpClient,
          f.ui !== "None" ? f.ui : "No UI Kit",
        ]
      : [
          "Angular",
          f.styling === "Tailwind CSS" ? "Tailwind" : "Bootstrap",
          f.state !== "None" ? "NgRx" : "No Store",
          f.ui !== "None" ? (f.ui === "Ant Design Angular" ? "NG-ZORRO" : "Material") : "No UI Kit",
        ];

  const reactToolings = FRONTEND_TOOLINGS.filter((t) => t.value !== "Angular CLI");
  const reactStates = FRONTEND_STATES.filter((s) => s.value !== "NgRx");
  const reactHttpClients = FRONTEND_HTTP_CLIENTS.filter((h) => h.value !== "Angular Http");
  const reactForms = FRONTEND_FORMS.filter((fo) => fo.value !== "Angular Reactive Forms");
  const reactUis = FRONTEND_UIS.filter(
    (u) => u.value !== "Angular Material" && u.value !== "Ant Design Angular",
  );

  const angularStates = FRONTEND_STATES.filter(
    (s) => s.value === "NgRx" || s.value === "None",
  );
  const angularUis = FRONTEND_UIS.filter(
    (u) =>
      u.value === "Angular Material" ||
      u.value === "Ant Design Angular" ||
      u.value === "None",
  );

  return (
    <CollapsibleSection
      id="frontend-section"
      title="Frontend Stack"
      summaryBadges={summaryBadges}
      expanded={expanded}
      onToggle={onToggle}
      notIncluded={isBackendOnly}
      notIncludedMessage="Frontend is omitted in Backend Only projects."
      actionText="Enable Frontend (Full Stack)"
      onIncludeAction={() => onSetProjectType("fullstack")}
    >
      <div className="space-y-5">
        <div className="space-y-3">
          <h3 className="text-base font-semibold">Frontend</h3>

          <OptionGroup
            label="Framework"
            options={FRONTEND_FRAMEWORKS}
            value={f.framework}
            onChange={onSetFramework}
            config={config}
            variant="card"
          />
        </div>

        {f.framework === "React" ? (
          <div className="space-y-4 border-t border-border-subtle pt-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <OptionGroup
                label="Tooling"
                options={reactToolings}
                value={f.tooling}
                onChange={onSetTooling}
                config={config}
              />
              <OptionGroup
                label="Language"
                options={FRONTEND_LANGUAGES}
                value={f.language}
                onChange={onSetLanguage}
                config={config}
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <OptionGroup
                label="Styling"
                options={FRONTEND_STYLINGS}
                value={f.styling}
                onChange={onSetStyling}
                config={config}
              />
              <OptionGroup
                label="State"
                options={reactStates}
                value={f.state}
                onChange={onSetState}
                config={config}
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <OptionGroup
                label="HTTP client"
                options={reactHttpClients}
                value={f.httpClient}
                onChange={onSetHttpClient}
                config={config}
              />
              <OptionGroup
                label="Forms"
                options={reactForms}
                value={f.forms}
                onChange={onSetForms}
                config={config}
              />
            </div>

            <OptionGroup
              label="Component library"
              options={reactUis}
              value={f.ui}
              onChange={onSetUi}
              config={config}
            />
          </div>
        ) : (
          <div className="space-y-4 border-t border-border-subtle pt-4">
            <div className="rounded-lg border border-border-subtle bg-surface-secondary/60 p-4 space-y-3">
              <div className="flex items-center justify-between pb-2 border-b border-border-subtle">
                <span className="text-xs font-semibold text-text-muted">
                  Framework Presets
                </span>
                <span className="text-xs text-info bg-info/10 px-2 py-0.5 rounded-md border border-info/20 font-medium">
                  Framework-defined
                </span>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
                <div className="flex items-center justify-between p-2 rounded-lg bg-surface border border-border-subtle">
                  <span className="text-text-muted">Tooling</span>
                  <span className="font-semibold text-text-primary">Angular CLI</span>
                </div>
                <div className="flex items-center justify-between p-2 rounded-lg bg-surface border border-border-subtle">
                  <span className="text-text-muted">Language</span>
                  <span className="font-semibold text-text-primary">TypeScript</span>
                </div>
                <div className="flex items-center justify-between p-2 rounded-lg bg-surface border border-border-subtle">
                  <span className="text-text-muted">HTTP client</span>
                  <span className="font-semibold text-text-primary">Angular HttpClient</span>
                </div>
                <div className="flex items-center justify-between p-2 rounded-lg bg-surface border border-border-subtle">
                  <span className="text-text-muted">Forms</span>
                  <span className="font-semibold text-text-primary">Reactive forms</span>
                </div>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <OptionGroup
                label="Styling"
                options={FRONTEND_STYLINGS}
                value={f.styling}
                onChange={onSetStyling}
                config={config}
              />
              <OptionGroup
                label="State"
                options={angularStates}
                value={f.state}
                onChange={onSetState}
                config={config}
              />
            </div>

            <OptionGroup
              label="Component library"
              options={angularUis}
              value={f.ui}
              onChange={onSetUi}
              config={config}
            />
          </div>
        )}

        <div className="border-t border-border-subtle pt-4">
          <ToggleCard
            checked={f.includeI18n}
            onToggle={onToggleI18n}
            icon={<Globe className="h-4 w-4" />}
            title="Localization"
            description="English and Arabic message catalogs with RTL support."
          />
        </div>
      </div>
    </CollapsibleSection>
  );
};
