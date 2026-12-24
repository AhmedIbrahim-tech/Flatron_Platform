import React from "react";
import {
  Server,
  Workflow,
  Box,
  Database,
  ShieldCheck,
  Cpu,
  Layers,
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

export interface BackendSectionProps {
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
      icon={<Server className="h-4 w-4 text-accent" />}
      title="Backend Architecture"
      summaryBadges={summaryBadges}
      expanded={expanded}
      onToggle={onToggle}
      notIncluded={isFrontendOnly}
      notIncludedMessage="Backend is omitted in Frontend Only projects."
      actionText="Enable Backend (Full Stack)"
      onIncludeAction={() => onSetProjectType("fullstack")}
      badge={
        !isFrontendOnly ? (
          <span className="inline-flex items-center gap-1 rounded-md bg-surface-secondary border border-border-subtle px-2 py-0.5 font-mono text-[11px] text-text-muted font-medium">
            <Cpu className="h-3 w-3 text-info" /> .NET 10
          </span>
        ) : null
      }
    >
      <div className="space-y-5">
        {/* 1. Architecture Group */}
        <div className="space-y-3">
          <div className="flex items-center gap-2 border-b border-border-subtle pb-2">
            <Layers className="h-4 w-4 text-accent" />
            <h4 className="text-xs font-mono font-semibold uppercase tracking-wider text-text-secondary">
              Architecture &amp; Pattern
            </h4>
          </div>

          <OptionGroup
            label="Presentation Layer"
            options={BACKEND_PRESENTATIONS}
            value={b.presentation}
            onChange={onSetPresentation}
            config={config}
          />

          <OptionGroup
            label="Application Pattern"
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
            label="Object Mapping"
            options={BACKEND_MAPPINGS}
            value={b.mapping}
            onChange={onSetMapping}
            config={config}
          />
        </div>

        {/* 2. Data Group */}
        <div className="space-y-3 border-t border-border-subtle pt-4">
          <div className="flex items-center gap-2 border-b border-border-subtle pb-2">
            <Database className="h-4 w-4 text-info" />
            <h4 className="text-xs font-mono font-semibold uppercase tracking-wider text-text-secondary">
              Data &amp; Persistence
            </h4>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <OptionGroup
            label="Data Access & ORM"
            options={BACKEND_ORMS}
            value={b.orm}
            onChange={onSetOrm}
            config={config}
          />
          <OptionGroup
            label="Database Engine"
            options={BACKEND_DATABASES}
            value={b.database}
            onChange={onSetDatabase}
            config={config}
          />
          </div>
        </div>

        {/* 3. Security Group */}
        <div className="space-y-3 border-t border-border-subtle pt-4">
          <div className="flex items-center gap-2 border-b border-border-subtle pb-2">
            <ShieldCheck className="h-4 w-4 text-success" />
            <h4 className="text-xs font-mono font-semibold uppercase tracking-wider text-text-secondary">
              Security &amp; Auth
            </h4>
          </div>

          <OptionGroup
            label="Authentication Strategy"
            options={BACKEND_AUTHS}
            value={b.auth}
            onChange={onSetAuth}
            config={config}
          />
        </div>

        {/* 4. Logging & Extensions */}
        <div className="space-y-3 border-t border-border-subtle pt-4">
          <div className="flex items-center gap-2 border-b border-border-subtle pb-2">
            <Cpu className="h-4 w-4 text-warning" />
            <h4 className="text-xs font-mono font-semibold uppercase tracking-wider text-text-secondary">
              Extensions &amp; Tooling
            </h4>
          </div>

          <OptionGroup
            label="Logging Provider"
            options={BACKEND_LOGGINGS}
            value={b.logging ?? "Serilog"}
            onChange={onSetLogging}
            config={config}
          />

          <div role="group" aria-label="Runtime Features">
            <span className="mb-1.5 block text-xs font-semibold text-text-secondary">
              Runtime Features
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
