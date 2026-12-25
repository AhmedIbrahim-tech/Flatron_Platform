import React from "react";
import {
  Workflow,
  Box,
  Radio,
  Flame,
  FileText,
  HeartPulse,
} from "lucide-react";
import {
  CollapsibleSection,
  OptionGroup,
  ToggleCard,
} from "./ui";
import {
  BACKEND_PRESENTATIONS,
  BACKEND_ARCHITECTURES,
  BACKEND_ORMS,
  BACKEND_DATABASES,
  BACKEND_AUTHS,
  BACKEND_MAPPINGS,
  BACKEND_LOGGINGS,
  isApiPresentation,
} from "../capabilities";
import type {
  BackendPresentation,
  BackendArchitecture,
  BackendOrm,
  BackendDatabase,
  BackendAuth,
  BackendMapping,
  BackendLogging,
  StackConfiguration,
  ProjectType,
} from "../types";

interface BackendSectionProps {
  config: StackConfiguration;
  expanded: boolean;
  onToggle: () => void;
  onSetProjectType: (type: ProjectType) => void;
  onSetPresentation: (p: BackendPresentation) => void;
  onSetArchitecture: (a: BackendArchitecture) => void;
  onSetOrm: (o: BackendOrm) => void;
  onSetDatabase: (d: BackendDatabase) => void;
  onSetAuth: (a: BackendAuth) => void;
  onSetMapping: (m: BackendMapping) => void;
  onSetLogging: (l: BackendLogging) => void;
  onToggleSignalR: () => void;
  onToggleHangfire: () => void;
  onToggleSwagger: () => void;
  onToggleHealthChecks: () => void;
}

export const BackendSection: React.FC<BackendSectionProps> = ({
  config,
  expanded,
  onToggle,
  onSetProjectType,
  onSetPresentation,
  onSetArchitecture,
  onSetOrm,
  onSetDatabase,
  onSetAuth,
  onSetMapping,
  onSetLogging,
  onToggleSignalR,
  onToggleHangfire,
  onToggleSwagger,
  onToggleHealthChecks,
}) => {
  const isFrontendOnly = config.projectType === "frontend";
  const b = config.backend;

  const summaryBadges = isFrontendOnly
    ? []
    : [
        b.presentation,
        b.architecture === "CQRS + MediatR" ? "CQRS" : "Services",
        b.orm,
        b.database,
        b.auth,
        b.signalR ? "SignalR" : null,
        b.hangfire ? "Hangfire" : null,
      ].filter((item): item is string => Boolean(item));

  return (
    <CollapsibleSection
      id="backend-section"
      title="Backend Architecture"
      summaryBadges={summaryBadges}
      expanded={expanded}
      onToggle={onToggle}
      notIncluded={isFrontendOnly}
      notIncludedMessage="Backend is omitted in Frontend Only projects."
      actionText="Enable Backend (Full Stack)"
      onIncludeAction={() => onSetProjectType("fullstack")}
    >
      <div className="space-y-5">
        <div className="space-y-3">
          <h3 className="text-base font-semibold">Architecture &amp; Pattern</h3>

          <OptionGroup
            label="Presentation"
            options={BACKEND_PRESENTATIONS}
            value={b.presentation}
            onChange={onSetPresentation}
            config={config}
          />

          <OptionGroup
            label="Architecture"
            options={BACKEND_ARCHITECTURES}
            value={b.architecture}
            onChange={onSetArchitecture}
            config={config}
            variant="card"
            icons={{
              "CQRS + MediatR": <Workflow className="h-4 w-4" />,
              "Application Services": <Box className="h-4 w-4" />,
            }}
          />

          <OptionGroup
            label="Object mapping"
            options={BACKEND_MAPPINGS}
            value={b.mapping}
            onChange={onSetMapping}
            config={config}
          />
        </div>

        <div className="space-y-4 border-t border-border-subtle pt-5">
          <h3 className="text-base font-semibold">Data &amp; Persistence</h3>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <OptionGroup
            label="Data access"
            options={BACKEND_ORMS}
            value={b.orm}
            onChange={onSetOrm}
            config={config}
          />
          <OptionGroup
            label="Database"
            options={BACKEND_DATABASES}
            value={b.database}
            onChange={onSetDatabase}
            config={config}
          />
          </div>
        </div>

        <div className="space-y-4 border-t border-border-subtle pt-5">
          <h3 className="text-base font-semibold">Security &amp; Auth</h3>

          <OptionGroup
            label="Authentication"
            options={BACKEND_AUTHS}
            value={b.auth}
            onChange={onSetAuth}
            config={config}
          />
        </div>

        <div className="space-y-4 border-t border-border-subtle pt-5">
          <h3 className="text-base font-semibold">Extensions &amp; Tooling</h3>

          <OptionGroup
            label="Logging"
            options={BACKEND_LOGGINGS}
            value={b.logging ?? "Serilog"}
            onChange={onSetLogging}
            config={config}
          />

          <div role="group" aria-label="Also include">
            <span className="mb-2 block text-sm font-medium text-text-primary">
              Also include
            </span>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              {isApiPresentation(b.presentation) && (
                <ToggleCard
                  checked={b.signalR}
                  onToggle={onToggleSignalR}
                  icon={<Radio className="h-3.5 w-3.5" />}
                  title="SignalR"
                />
              )}
              <ToggleCard
                checked={b.hangfire}
                onToggle={onToggleHangfire}
                icon={<Flame className="h-3.5 w-3.5" />}
                title="Hangfire"
              />
              {isApiPresentation(b.presentation) && (
                <ToggleCard
                  checked={b.swagger !== false}
                  onToggle={onToggleSwagger}
                  icon={<FileText className="h-3.5 w-3.5" />}
                  title="Swagger UI"
                />
              )}
              <ToggleCard
                checked={b.healthChecks !== false}
                onToggle={onToggleHealthChecks}
                icon={<HeartPulse className="h-3.5 w-3.5" />}
                title="Health checks"
              />
            </div>
          </div>
        </div>
      </div>
    </CollapsibleSection>
  );
};
