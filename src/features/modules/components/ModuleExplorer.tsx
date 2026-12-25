import { useState } from "react";
import { Link } from "react-router-dom";
import { Search } from "lucide-react";
import { PageIntro } from "@/shared/components/ui/PageIntro";
import { linkClasses } from "@/shared/components/ui/link-classes";
import { buildManifest } from "@/features/stack-builder/capabilities";
import { useStackBuilderStore } from "@/features/stack-builder/store/stackBuilderStore";
import { validateModuleCompatibility } from "../module-compatibility";
import { MODULE_LIST, MODULE_CATEGORIES } from "../modules-data";
import type { ModuleCategory, ModuleDefinition } from "../types";
import { ModuleCard } from "./ModuleCard";
import { ModuleDetailsPanel } from "./ModuleDetailsPanel";

const CATEGORY_FILTERS: (ModuleCategory | "All")[] = [
  "All",
  ...MODULE_CATEGORIES,
];

export const ModuleExplorer = () => {
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedCategory, setSelectedCategory] = useState<
    ModuleCategory | "All"
  >("All");
  const [selectedModule, setSelectedModule] = useState<ModuleDefinition>(
    MODULE_LIST[0],
  );
  const config = useStackBuilderStore((state) => state.config);
  const manifest = buildManifest(config);

  const query = searchQuery.trim().toLowerCase();
  const filteredModules = MODULE_LIST.filter(
    (mod) =>
      (selectedCategory === "All" || mod.category === selectedCategory) &&
      [mod.name, mod.description, mod.id, ...mod.includes].some((text) =>
        text.toLowerCase().includes(query),
      ),
  );

  return (
    <div className="w-full space-y-6">
      <PageIntro
        title="Modules"
        aside={
          <Link to="/docs/feature-vs-module" className={linkClasses}>
            Feature or module?
          </Link>
        }
      >
        Ready-made parts of an application: database, handlers, endpoints and
        the screens to manage them. Install one with a single command.
      </PageIntro>

      <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
        <div className="relative flex-1 max-w-md">
          <Search aria-hidden="true" className="absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-text-muted" />
          <input
            type="search"
            aria-label="Search modules"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Name or capability"
            className="w-full rounded-lg border border-border-hover bg-surface py-2 pl-10 pr-3.5 text-sm text-text-primary placeholder:text-text-muted focus:border-accent focus:ring-2 focus:ring-accent/30 focus:bg-surface transition-colors"
          />
        </div>

        <div
          role="group"
          aria-label="Filter by category"
          className="flex flex-wrap items-center gap-1.5"
        >
          {CATEGORY_FILTERS.map((category) => {
            const active = selectedCategory === category;
            return (
              <button
                key={category}
                type="button"
                aria-pressed={active}
                onClick={() => setSelectedCategory(category)}
                className={`min-h-10 cursor-pointer rounded-lg border px-3 text-sm transition-colors ${
                  active
                    ? "border-accent bg-accent-subtle font-medium text-text-primary"
                    : "border-transparent text-text-secondary hover:bg-surface-hover hover:text-text-primary"
                }`}
              >
                {category}
              </button>
            );
          })}
        </div>
      </div>

      <p role="status" className="sr-only">
        {`${filteredModules.length} modules shown`}
      </p>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12 items-start">
        <div className="lg:col-span-8">
          {filteredModules.length === 0 ? (
            <div className="border-y border-border-main py-8 text-sm">
              <p className="font-semibold">No module matches</p>
              <p className="mt-1 text-text-muted">Try another word or show all categories.</p>
            </div>
          ) : (
            <div className="divide-y divide-border-subtle border-y border-border-main">
              {filteredModules.map((mod) => (
                <ModuleCard
                  key={mod.id}
                  module={mod}
                  isSelected={selectedModule.id === mod.id}
                  isCompatible={
                    validateModuleCompatibility(mod.id, manifest).compatible
                  }
                  onSelect={setSelectedModule}
                />
              ))}
            </div>
          )}
        </div>

        <div className="lg:sticky lg:top-20 lg:col-span-4">
          <ModuleDetailsPanel module={selectedModule} />
        </div>
      </div>
    </div>
  );
};
