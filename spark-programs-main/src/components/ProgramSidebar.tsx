import { Program } from "./Dashboard";
import { cn } from "@/lib/utils";

interface ProgramSidebarProps {
  programs: Program[];
  selectedProgram: Program | null;
  onSelectProgram: (program: Program) => void;
}

export const ProgramSidebar = ({ 
  programs, 
  selectedProgram, 
  onSelectProgram 
}: ProgramSidebarProps) => {
  if (programs.length === 0) {
    return (
      <div className="text-center text-muted-foreground py-8">
        No programs yet. Create your first program to get started!
      </div>
    );
  }

  return (
    <div className="space-y-2">
      {programs.map((program) => (
        <div
          key={program.id}
          onClick={() => onSelectProgram(program)}
          className={cn(
            "p-3 rounded-lg border cursor-pointer transition-colors",
            "hover:bg-accent hover:text-accent-foreground",
            selectedProgram?.id === program.id
              ? "bg-primary text-primary-foreground"
              : "bg-background border-border"
          )}
        >
          <h3 className="font-medium truncate">{program.name}</h3>
          {program.summary && (
            <p className="text-sm opacity-70 truncate mt-1">
              {program.summary}
            </p>
          )}
        </div>
      ))}
    </div>
  );
};