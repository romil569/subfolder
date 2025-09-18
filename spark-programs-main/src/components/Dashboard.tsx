import { useState, useEffect } from "react";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "@/hooks/use-toast";
import { ProgramSidebar } from "./ProgramSidebar";
import { ProgramDetails } from "./ProgramDetails";
import { AddProgramDialog } from "./AddProgramDialog";
import { Button } from "@/components/ui/button";
import { Plus, Zap, Sparkles } from "lucide-react";

export interface Program {
  id: string;
  name: string;
  summary: string | null;
  created_at: string;
  updated_at: string;
}

export const Dashboard = () => {
  const [programs, setPrograms] = useState<Program[]>([]);
  const [selectedProgram, setSelectedProgram] = useState<Program | null>(null);
  const [isAddDialogOpen, setIsAddDialogOpen] = useState(false);
  const [loading, setLoading] = useState(true);

  const fetchPrograms = async () => {
    try {
      const { data, error } = await supabase
        .from("programs")
        .select("*")
        .order("created_at", { ascending: false });

      if (error) throw error;
      setPrograms(data || []);
    } catch (error) {
      console.error("Error fetching programs:", error);
      toast({
        title: "Error",
        description: "Failed to fetch programs",
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  const handleAddProgram = async (name: string, summary: string) => {
    try {
      const { data, error } = await supabase
        .from("programs")
        .insert([{ name, summary }])
        .select()
        .single();

      if (error) throw error;

      setPrograms([data, ...programs]);
      setSelectedProgram(data);
      setIsAddDialogOpen(false);
      toast({
        title: "Success",
        description: "Program added successfully",
      });
    } catch (error) {
      console.error("Error adding program:", error);
      toast({
        title: "Error",
        description: "Failed to add program",
        variant: "destructive",
      });
    }
  };

  useEffect(() => {
    fetchPrograms();
  }, []);

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center">
        <div className="text-lg">Loading...</div>
      </div>
    );
  }

  return (
    <div className="flex min-h-screen bg-gradient-to-br from-gray-50 to-gray-100 dark:from-gray-900 dark:to-gray-950">
      {/* Left Sidebar */}
      <div className="w-80 border-r border-border bg-gray-100 dark:bg-gray-800 p-4 flex flex-col shadow-lg">
        <div className="mb-4 flex items-center justify-between">
          <h1 className="text-2xl font-bold text-gray-800 dark:text-gray-100">Your Programs</h1>
        </div>
        <div className="flex-1 overflow-y-auto">
          <ProgramSidebar
            programs={programs}
            selectedProgram={selectedProgram}
            onSelectProgram={setSelectedProgram}
          />
        </div>
        <div className="mt-4">
          <Button
            onClick={() => setIsAddDialogOpen(true)}
            className="w-full bg-blue-600 hover:bg-blue-700 text-white font-bold py-2 px-4 rounded-lg shadow-md transition-all duration-300 ease-in-out transform hover:scale-105"
          >
            <Plus className="mr-2 h-4 w-4" />
            Add New Program
          </Button>
        </div>
      </div>

      {/* Main Content */}
      <div className="flex-1 p-8 bg-white dark:bg-gray-900">
        {selectedProgram ? (
          <ProgramDetails
            program={selectedProgram}
            onProgramUpdate={(updatedProgram) => {
              setPrograms(programs.map(p =>
                p.id === updatedProgram.id ? updatedProgram : p
              ));
              setSelectedProgram(updatedProgram);
            }}
          />
        ) : (
          <div className="flex flex-col items-center justify-center h-full text-center bg-white dark:bg-gray-800 rounded-xl p-10 shadow-xl border border-gray-200 dark:border-gray-700">
            <Zap className="h-16 w-16 text-blue-500 mb-6 animate-pulse" />
            <h2 className="text-4xl font-extrabold text-gray-900 dark:text-gray-50 mb-4 leading-tight">
              Ignite Your Workflow!
            </h2>
            <p className="text-lg text-gray-600 dark:text-gray-300 mb-8 max-w-md">
              Select a program from the left sidebar to dive in, or effortlessly create a new one to
              kickstart your journey.
            </p>
            <Button
              onClick={() => setIsAddDialogOpen(true)}
              className="bg-green-500 hover:bg-green-600 text-white font-bold py-3 px-6 rounded-full shadow-lg transition-all duration-300 ease-in-out transform hover:scale-105 flex items-center"
            >
              <Sparkles className="mr-2 h-5 w-5" />
              Create Your First Program
            </Button>
          </div>
        )}
      </div>

      <AddProgramDialog
        open={isAddDialogOpen}
        onOpenChange={setIsAddDialogOpen}
        onAddProgram={handleAddProgram}
      />
    </div>
  );
};