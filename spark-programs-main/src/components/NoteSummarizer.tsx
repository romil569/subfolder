import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Sparkles, Loader2 } from "lucide-react";
import { GoogleGenerativeAI } from "@google/generative-ai";
import { toast } from "@/hooks/use-toast";

interface NoteSummarizerProps {
  noteContent: string;
}

const GEMINI_API_KEY = "AIzaSyA8hJQdAJBVLIZaQ1yoLH3auH27TQ5Ek6g";

export const NoteSummarizer = ({ noteContent }: NoteSummarizerProps) => {
  const [summary, setSummary] = useState<string>("");
  const [isLoading, setIsLoading] = useState(false);
  const [isExpanded, setIsExpanded] = useState(false);

  const summarizeNotes = async () => {
    if (!noteContent.trim()) {
      toast({
        title: "No content",
        description: "Cannot summarize empty notes",
        variant: "destructive",
      });
      return;
    }

    setIsLoading(true);
    try {
      const genAI = new GoogleGenerativeAI(GEMINI_API_KEY);
      const model = genAI.getGenerativeModel({ model: "gemini-pro" });
      
      const prompt = `Please provide a concise summary of the following text in 2-3 sentences:\n\n${noteContent}`;
      const result = await model.generateContent(prompt);
      const response = await result.response;
      const text = response.text();
      
      setSummary(text);
      setIsExpanded(true);
      toast({
        title: "Summary generated",
        description: "AI summary has been created successfully",
      });
    } catch (error) {
      console.error("Error generating summary:", error);
      toast({
        title: "Error",
        description: "Failed to generate summary. Please try again.",
        variant: "destructive",
      });
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="mt-3 space-y-2">
      <Button
        size="sm"
        variant="outline"
        onClick={summarizeNotes}
        disabled={isLoading}
        className="text-xs"
      >
        {isLoading ? (
          <Loader2 className="mr-1 h-3 w-3 animate-spin" />
        ) : (
          <Sparkles className="mr-1 h-3 w-3" />
        )}
        {isLoading ? "Generating..." : "Summarize Notes"}
      </Button>

      {summary && isExpanded && (
        <Card className="bg-muted/50">
          <CardContent className="p-3">
            <div className="flex items-start justify-between">
              <div className="flex-1">
                <p className="text-xs font-medium text-muted-foreground mb-1">
                  AI Summary:
                </p>
                <p className="text-sm">{summary}</p>
              </div>
              <Button
                size="sm"
                variant="ghost"
                onClick={() => setIsExpanded(false)}
                className="text-xs h-6 w-6 p-0"
              >
                ×
              </Button>
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
};