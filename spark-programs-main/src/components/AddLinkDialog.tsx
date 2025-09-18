import { useState } from "react";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "@/hooks/use-toast";

interface AddLinkDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  programId: string;
  onAddSuccess: (link: any) => void;
}

export const AddLinkDialog = ({
  open,
  onOpenChange,
  programId,
  onAddSuccess,
}: AddLinkDialogProps) => {
  const [url, setUrl] = useState("");
  const [linkType, setLinkType] = useState<string>("");
  const [description, setDescription] = useState("");
  const [isAdding, setIsAdding] = useState(false);

  const validateUrl = (url: string): boolean => {
    try {
      new URL(url);
      return true;
    } catch {
      return false;
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!url.trim() || !linkType) return;

    if (!validateUrl(url)) {
      toast({
        title: "Invalid URL",
        description: "Please enter a valid URL",
        variant: "destructive",
      });
      return;
    }

    setIsAdding(true);
    try {
      const { data, error } = await supabase
        .from("media_links")
        .insert([{
          program_id: programId,
          link_url: url.trim(),
          link_type: linkType,
          description: description.trim() || null,
        }])
        .select()
        .single();

      if (error) throw error;

      onAddSuccess(data);
      setUrl("");
      setLinkType("");
      setDescription("");
      onOpenChange(false);
      toast({
        title: "Success",
        description: "Media link added successfully",
      });
    } catch (error) {
      console.error("Error adding link:", error);
      toast({
        title: "Error",
        description: "Failed to add media link",
        variant: "destructive",
      });
    } finally {
      setIsAdding(false);
    }
  };

  const handleClose = () => {
    setUrl("");
    setLinkType("");
    setDescription("");
    onOpenChange(false);
  };

  return (
    <Dialog open={open} onOpenChange={handleClose}>
      <DialogContent className="sm:max-w-[425px]">
        <form onSubmit={handleSubmit}>
          <DialogHeader>
            <DialogTitle>Add Media Link</DialogTitle>
            <DialogDescription>
              Add links to audio, video, or image files stored on Google Drive or YouTube.
            </DialogDescription>
          </DialogHeader>
          <div className="grid gap-4 py-4">
            <div className="grid gap-2">
              <Label htmlFor="link-type">Media Type</Label>
              <Select value={linkType} onValueChange={setLinkType} required>
                <SelectTrigger>
                  <SelectValue placeholder="Select media type" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="audio">Audio</SelectItem>
                  <SelectItem value="video">Video</SelectItem>
                  <SelectItem value="image">Image</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="grid gap-2">
              <Label htmlFor="url">Link URL</Label>
              <Input
                id="url"
                type="url"
                placeholder="https://drive.google.com/... or https://youtube.com/..."
                value={url}
                onChange={(e) => setUrl(e.target.value)}
                required
              />
            </div>
            <div className="grid gap-2">
              <Label htmlFor="description">Description (optional)</Label>
              <Textarea
                id="description"
                placeholder="Brief description of the media..."
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                rows={2}
              />
            </div>
          </div>
          <DialogFooter>
            <Button type="button" variant="outline" onClick={handleClose}>
              Cancel
            </Button>
            <Button type="submit" disabled={!url.trim() || !linkType || isAdding}>
              {isAdding ? "Adding..." : "Add Link"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
};