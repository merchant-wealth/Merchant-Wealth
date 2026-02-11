'use client';

import { useState } from 'react';
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetDescription, SheetFooter } from '@/components/ui/sheet';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Sparkles, Loader2, CheckCircle2 } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import { ScrollArea } from '@/components/ui/scroll-area';

interface AIBlogWriterProps {
    isOpen: boolean;
    onClose: () => void;
    onApply: (data: any) => void;
}

const AIBlogWriter = ({ isOpen, onClose, onApply }: AIBlogWriterProps) => {
    const { toast } = useToast();
    const [prompt, setPrompt] = useState('');
    const [tone, setTone] = useState('professional');
    const [isGenerating, setIsGenerating] = useState(false);
    const [generatedData, setGeneratedData] = useState<any>(null);

    const handleGenerate = async () => {
        if (!prompt.trim()) {
            toast({
                title: 'Error',
                description: 'Please enter a topic or prompt.',
                variant: 'destructive',
            });
            return;
        }

        setIsGenerating(true);
        setGeneratedData(null);

        try {
            const response = await fetch('/api/ai/generate-blog', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ prompt, tone }),
            });

            const result = await response.json();

            if (!response.ok) {
                throw new Error(result.error || 'Generation failed');
            }

            setGeneratedData(result.data);
            toast({
                title: 'Success',
                description: 'Content generated! Review and apply.',
            });
        } catch (error: any) {
            console.error('Generation logic error:', error);
            toast({
                title: 'Error',
                description: error.message || 'Failed to generate content',
                variant: 'destructive',
            });
        } finally {
            setIsGenerating(false);
        }
    };

    const handleApply = () => {
        if (generatedData) {
            onApply(generatedData);
            onClose();
            // Reset for next time? Maybe keep it.
        }
    };

    return (
        <Sheet open={isOpen} onOpenChange={onClose}>
            <SheetContent className="sm:max-w-md md:max-w-lg lg:max-w-xl w-full overflow-y-auto">
                <SheetHeader>
                    <SheetTitle className="flex items-center gap-2">
                        <Sparkles className="h-5 w-5 text-purple-600" />
                        AI Blog Writer
                    </SheetTitle>
                    <SheetDescription>
                        Generate a complete blog post with SEO tags and a thumbnail.
                    </SheetDescription>
                </SheetHeader>

                <div className="space-y-6 py-6">
                    <div className="space-y-2">
                        <Label>Topic / Prompt</Label>
                        <Textarea
                            placeholder="e.g. The benefits of compound interest for young investors..."
                            value={prompt}
                            onChange={(e) => setPrompt(e.target.value)}
                            rows={4}
                            className="resize-none"
                        />
                    </div>

                    <div className="space-y-2">
                        <Label>Tone</Label>
                        <Select value={tone} onValueChange={setTone}>
                            <SelectTrigger>
                                <SelectValue />
                            </SelectTrigger>
                            <SelectContent>
                                <SelectItem value="professional">Professional & Authoritative</SelectItem>
                                <SelectItem value="educational">Educational & Beginner Friendly</SelectItem>
                                <SelectItem value="casual">Casual & Conversational</SelectItem>
                                <SelectItem value="persuasive">Persuasive & Sales-focused</SelectItem>
                            </SelectContent>
                        </Select>
                    </div>

                    <Button
                        onClick={handleGenerate}
                        disabled={isGenerating || !prompt.trim()}
                        className="w-full bg-gradient-to-r from-purple-600 to-blue-600 hover:from-purple-700 hover:to-blue-700 text-white"
                    >
                        {isGenerating ? (
                            <>
                                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                                Generating Magic...
                            </>
                        ) : (
                            <>
                                <Sparkles className="mr-2 h-4 w-4" />
                                Generate Content
                            </>
                        )}
                    </Button>

                    {generatedData && (
                        <div className="space-y-4 border rounded-lg p-4 bg-muted/30">
                            <div className="flex items-center gap-2 text-green-600 font-medium">
                                <CheckCircle2 className="h-5 w-5" />
                                Generation Complete
                            </div>

                            <div className="space-y-2 text-sm">
                                <p><span className="font-semibold">Title:</span> {generatedData.title}</p>
                                <p><span className="font-semibold">Slug:</span> {generatedData.slug}</p>
                                <p><span className="font-semibold">SEO Description:</span> {generatedData.meta_description}</p>
                                <div className="aspect-video w-full bg-muted rounded overflow-hidden relative border">
                                    <img src={generatedData.thumbnail_url} alt="Generated Thumbnail" className="w-full h-full object-cover" />
                                    <div className="absolute bottom-2 right-2 bg-black/60 text-white text-[10px] px-2 py-1 rounded">
                                        Preview
                                    </div>
                                </div>
                            </div>
                        </div>
                    )}
                </div>

                <SheetFooter>
                    <Button variant="outline" onClick={onClose} className="mr-2">Cancel</Button>
                    <Button onClick={handleApply} disabled={!generatedData}>
                        Apply to Editor
                    </Button>
                </SheetFooter>
            </SheetContent>
        </Sheet>
    );
};

export default AIBlogWriter;
