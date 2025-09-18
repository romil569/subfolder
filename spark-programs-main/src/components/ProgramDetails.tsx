import { useState, useEffect } from "react";
import { Program } from "./Dashboard";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Upload, Link, FileText, Download, ExternalLink } from "lucide-react";
import { UploadDocumentDialog } from "./UploadDocumentDialog";
import { AddLinkDialog } from "./AddLinkDialog";
import { AddNotesDialog } from "./AddNotesDialog";
import { NoteSummarizer } from "./NoteSummarizer";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "@/hooks/use-toast";

interface Material {
  id: string;
  file_name: string;
  file_path: string;
  file_size: number;
  created_at: string;
}

interface MediaLink {
  id: string;
  link_url: string;
  link_type: string;
  description: string | null;
  created_at: string;
}

interface Note {
  id: string;
  content: string;
  created_at: string;
  updated_at: string;
}

interface ProgramDetailsProps {
  program: Program;
  onProgramUpdate: (program: Program) => void;
}

export const ProgramDetails = ({ program, onProgramUpdate }: ProgramDetailsProps) => {
  const [materials, setMaterials] = useState<Material[]>([]);
  const [mediaLinks, setMediaLinks] = useState<MediaLink[]>([]);
  const [notes, setNotes] = useState<Note[]>([]);
  const [isUploadOpen, setIsUploadOpen] = useState(false);
  const [isLinkOpen, setIsLinkOpen] = useState(false);
  const [isNotesOpen, setIsNotesOpen] = useState(false);

  const fetchProgramData = async () => {
    try {
      // Fetch materials
      const { data: materialsData, error: materialsError } = await supabase
        .from("materials")
        .select("*")
        .eq("program_id", program.id)
        .order("created_at", { ascending: false });

      if (materialsError) throw materialsError;

      // Fetch media links
      const { data: linksData, error: linksError } = await supabase
        .from("media_links")
        .select("*")
        .eq("program_id", program.id)
        .order("created_at", { ascending: false });

      if (linksError) throw linksError;

      // Fetch notes
      const { data: notesData, error: notesError } = await supabase
        .from("notes")
        .select("*")
        .eq("program_id", program.id)
        .order("created_at", { ascending: false });

      if (notesError) throw notesError;

      setMaterials(materialsData || []);
      setMediaLinks(linksData || []);
      setNotes(notesData || []);
    } catch (error) {
      console.error("Error fetching program data:", error);
      toast({
        title: "Error",
        description: "Failed to fetch program data",
        variant: "destructive",
      });
    }
  };

  const downloadFile = async (filePath: string, fileName: string) => {
    try {
      const { data, error } = await supabase.storage
        .from("documents")
        .download(filePath);

      if (error) throw error;

      const url = URL.createObjectURL(data);
      const a = document.createElement("a");
      a.href = url;
      a.download = fileName;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);
    } catch (error) {
      console.error("Error downloading file:", error);
      toast({
        title: "Error",
        description: "Failed to download file",
        variant: "destructive",
      });
    }
  };

  const handleDeleteMaterial = async (materialId: string, filePath: string) => {
    try {
      // Delete from storage
      await supabase.storage.from("documents").remove([filePath]);
      
      // Delete from database
      const { error } = await supabase
        .from("materials")
        .delete()
        .eq("id", materialId);

      if (error) throw error;

      setMaterials(materials.filter(m => m.id !== materialId));
      toast({
        title: "Success",
        description: "Document deleted successfully",
      });
    } catch (error) {
      console.error("Error deleting material:", error);
      toast({
        title: "Error",
        description: "Failed to delete document",
        variant: "destructive",
      });
    }
  };

  const handleDeleteLink = async (linkId: string) => {
    try {
      const { error } = await supabase
        .from("media_links")
        .delete()
        .eq("id", linkId);

      if (error) throw error;

      setMediaLinks(mediaLinks.filter(l => l.id !== linkId));
      toast({
        title: "Success",
        description: "Link deleted successfully",
      });
    } catch (error) {
      console.error("Error deleting link:", error);
      toast({
        title: "Error",
        description: "Failed to delete link",
        variant: "destructive",
      });
    }
  };

  const handleDeleteNote = async (noteId: string) => {
    try {
      const { error } = await supabase
        .from("notes")
        .delete()
        .eq("id", noteId);

      if (error) throw error;

      setNotes(notes.filter(n => n.id !== noteId));
      toast({
        title: "Success",
        description: "Note deleted successfully",
      });
    } catch (error) {
      console.error("Error deleting note:", error);
      toast({
        title: "Error",
        description: "Failed to delete note",
        variant: "destructive",
      });
    }
  };

  useEffect(() => {
    fetchProgramData();
  }, [program.id]);

  return (
    <div className="space-y-6">
      {/* Program Header */}
      <div>
        <h1 className="text-3xl font-bold">{program.name}</h1>
        {program.summary && (
          <p className="text-muted-foreground mt-2">{program.summary}</p>
        )}
      </div>

      {/* Action Buttons */}
      <div className="flex gap-4">
        <Button onClick={() => setIsUploadOpen(true)} className="flex-1">
          <Upload className="mr-2 h-4 w-4" />
          Upload PDF/Docs
        </Button>
        <Button onClick={() => setIsLinkOpen(true)} variant="outline" className="flex-1">
          <Link className="mr-2 h-4 w-4" />
          Add Audio/Video/Image Link
        </Button>
        <Button onClick={() => setIsNotesOpen(true)} variant="outline" className="flex-1">
          <FileText className="mr-2 h-4 w-4" />
          Add Notes/Text
        </Button>
      </div>

      {/* Materials Section */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center">
            <Upload className="mr-2 h-5 w-5" />
            Documents ({materials.length})
          </CardTitle>
        </CardHeader>
        <CardContent>
          {materials.length === 0 ? (
            <p className="text-muted-foreground text-center py-4">No documents uploaded yet.</p>
          ) : (
            <div className="space-y-2">
              {materials.map((material) => (
                <div key={material.id} className="flex items-center justify-between p-3 border rounded-lg">
                  <div>
                    <p className="font-medium">{material.file_name}</p>
                    <p className="text-sm text-muted-foreground">
                      {(material.file_size / 1024 / 1024).toFixed(2)} MB
                    </p>
                  </div>
                  <div className="flex gap-2">
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() => downloadFile(material.file_path, material.file_name)}
                    >
                      <Download className="h-4 w-4" />
                    </Button>
                    <Button
                      size="sm"
                      variant="destructive"
                      onClick={() => handleDeleteMaterial(material.id, material.file_path)}
                    >
                      Delete
                    </Button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>

      {/* Media Links Section */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center">
            <Link className="mr-2 h-5 w-5" />
            Media Links ({mediaLinks.length})
          </CardTitle>
        </CardHeader>
        <CardContent>
          {mediaLinks.length === 0 ? (
            <p className="text-muted-foreground text-center py-4">No media links added yet.</p>
          ) : (
            <div className="space-y-2">
              {mediaLinks.map((link) => (
                <div key={link.id} className="flex items-center justify-between p-3 border rounded-lg">
                  <div className="flex-1">
                    <div className="flex items-center gap-2">
                      <span className="text-xs bg-secondary px-2 py-1 rounded uppercase">
                        {link.link_type}
                      </span>
                      <a
                        href={link.link_url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-primary hover:underline flex items-center gap-1"
                      >
                        View Link <ExternalLink className="h-3 w-3" />
                      </a>
                    </div>
                    {link.description && (
                      <p className="text-sm text-muted-foreground mt-1">{link.description}</p>
                    )}
                  </div>
                  <Button
                    size="sm"
                    variant="destructive"
                    onClick={() => handleDeleteLink(link.id)}
                  >
                    Delete
                  </Button>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>

      {/* Notes Section */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center">
            <FileText className="mr-2 h-5 w-5" />
            Notes ({notes.length})
          </CardTitle>
        </CardHeader>
        <CardContent>
          {notes.length === 0 ? (
            <p className="text-muted-foreground text-center py-4">No notes added yet.</p>
          ) : (
            <div className="space-y-4">
              {notes.map((note) => (
                <div key={note.id} className="border rounded-lg p-4">
                  <div className="flex justify-between items-start mb-2">
                    <p className="text-sm text-muted-foreground">
                      Added {new Date(note.created_at).toLocaleDateString()}
                    </p>
                    <Button
                      size="sm"
                      variant="destructive"
                      onClick={() => handleDeleteNote(note.id)}
                    >
                      Delete
                    </Button>
                  </div>
                  <p className="whitespace-pre-wrap">{note.content}</p>
                  <NoteSummarizer noteContent={note.content} />
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>

      {/* Dialogs */}
      <UploadDocumentDialog
        open={isUploadOpen}
        onOpenChange={setIsUploadOpen}
        programId={program.id}
        onUploadSuccess={(newMaterial) => {
          setMaterials([newMaterial, ...materials]);
        }}
      />

      <AddLinkDialog
        open={isLinkOpen}
        onOpenChange={setIsLinkOpen}
        programId={program.id}
        onAddSuccess={(newLink) => {
          setMediaLinks([newLink, ...mediaLinks]);
        }}
      />

      <AddNotesDialog
        open={isNotesOpen}
        onOpenChange={setIsNotesOpen}
        programId={program.id}
        onAddSuccess={(newNote) => {
          setNotes([newNote, ...notes]);
        }}
      />
    </div>
  );
};