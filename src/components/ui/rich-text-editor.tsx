"use client";

import { useEditor, EditorContent } from '@tiptap/react';
import StarterKit from '@tiptap/starter-kit';
import Link from '@tiptap/extension-link';
import Image from '@tiptap/extension-image';
import { Toggle } from "@/components/ui/toggle";
import {
    Bold,
    Italic,
    List,
    ListOrdered,
    Heading1,
    Heading2,
    Heading3,
    Quote,
    Undo,
    Redo,
    Link as LinkIcon,
    Image as ImageIcon,
    Code,
    Sparkles,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { useState, useEffect, useMemo } from 'react';

interface RichTextEditorProps {
    value: string;
    onChange: (value: string) => void;
    placeholder?: string;
    className?: string;
}

const RichTextEditor = ({ value, onChange, className }: RichTextEditorProps) => {
    const [linkUrl, setLinkUrl] = useState('');
    const [imageUrl, setImageUrl] = useState('');

    const editor = useEditor({
        immediatelyRender: false,
        extensions: [
            StarterKit.configure({
                heading: {
                    levels: [1, 2, 3],
                },
            }),
            Link.configure({
                openOnClick: false,
                HTMLAttributes: {
                    class: 'text-primary underline font-medium hover:text-primary/80 cursor-pointer',
                },
            }),
            Image.configure({
                HTMLAttributes: {
                    class: 'rounded-xl border border-border/80 my-4 max-w-full shadow-sm',
                },
            }),
        ],
        content: value,
        editorProps: {
            attributes: {
                class: 'prose prose-sm sm:prose-base dark:prose-invert focus:outline-none max-w-none min-h-[350px] p-5 leading-relaxed text-foreground',
            },
        },
        onUpdate: ({ editor }) => {
            onChange(editor.getHTML());
        },
    });

    useEffect(() => {
        if (editor && value !== undefined && editor.getHTML() !== value) {
            editor.commands.setContent(value);
        }
    }, [value, editor]);

    const stats = useMemo(() => {
        if (!value) return { words: 0, chars: 0 };
        const clean = value.replace(/<[^>]*>/g, '').trim();
        const words = clean ? clean.split(/\s+/).length : 0;
        const chars = clean.length;
        return { words, chars };
    }, [value]);

    if (!editor) {
        return null;
    }

    const setLink = () => {
        if (linkUrl) {
            editor.chain().focus().extendMarkRange('link').setLink({ href: linkUrl }).run();
            setLinkUrl('');
        } else {
            editor.chain().focus().unsetLink().run();
        }
    };

    const addImage = () => {
        if (imageUrl) {
            editor.chain().focus().setImage({ src: imageUrl }).run();
            setImageUrl('');
        }
    };

    return (
        <div className={`border border-border/80 rounded-xl overflow-hidden bg-card/60 backdrop-blur-sm shadow-sm transition-all focus-within:border-primary/50 focus-within:ring-1 focus-within:ring-primary/20 ${className}`}>
            {/* Toolbar */}
            <div className="border-b border-border/70 bg-muted/30 p-2 flex flex-wrap gap-1 sticky top-0 z-10 items-center">
                <Toggle
                    size="sm"
                    pressed={editor.isActive('bold')}
                    onPressedChange={() => editor.chain().focus().toggleBold().run()}
                    aria-label="Toggle bold"
                    className="data-[state=on]:bg-primary/20 data-[state=on]:text-primary"
                >
                    <Bold className="h-4 w-4" />
                </Toggle>
                <Toggle
                    size="sm"
                    pressed={editor.isActive('italic')}
                    onPressedChange={() => editor.chain().focus().toggleItalic().run()}
                    aria-label="Toggle italic"
                    className="data-[state=on]:bg-primary/20 data-[state=on]:text-primary"
                >
                    <Italic className="h-4 w-4" />
                </Toggle>

                <div className="w-px h-5 bg-border/80 mx-1" />

                <Toggle
                    size="sm"
                    pressed={editor.isActive('heading', { level: 2 })}
                    onPressedChange={() => editor.chain().focus().toggleHeading({ level: 2 }).run()}
                    aria-label="Toggle H2"
                    className="data-[state=on]:bg-primary/20 data-[state=on]:text-primary text-xs font-bold"
                >
                    <Heading2 className="h-4 w-4" />
                </Toggle>
                <Toggle
                    size="sm"
                    pressed={editor.isActive('heading', { level: 3 })}
                    onPressedChange={() => editor.chain().focus().toggleHeading({ level: 3 }).run()}
                    aria-label="Toggle H3"
                    className="data-[state=on]:bg-primary/20 data-[state=on]:text-primary text-xs font-bold"
                >
                    <Heading3 className="h-4 w-4" />
                </Toggle>

                <div className="w-px h-5 bg-border/80 mx-1" />

                <Toggle
                    size="sm"
                    pressed={editor.isActive('bulletList')}
                    onPressedChange={() => editor.chain().focus().toggleBulletList().run()}
                    aria-label="Toggle bullet list"
                    className="data-[state=on]:bg-primary/20 data-[state=on]:text-primary"
                >
                    <List className="h-4 w-4" />
                </Toggle>
                <Toggle
                    size="sm"
                    pressed={editor.isActive('orderedList')}
                    onPressedChange={() => editor.chain().focus().toggleOrderedList().run()}
                    aria-label="Toggle ordered list"
                    className="data-[state=on]:bg-primary/20 data-[state=on]:text-primary"
                >
                    <ListOrdered className="h-4 w-4" />
                </Toggle>
                <Toggle
                    size="sm"
                    pressed={editor.isActive('blockquote')}
                    onPressedChange={() => editor.chain().focus().toggleBlockquote().run()}
                    aria-label="Toggle quote"
                    className="data-[state=on]:bg-primary/20 data-[state=on]:text-primary"
                >
                    <Quote className="h-4 w-4" />
                </Toggle>
                <Toggle
                    size="sm"
                    pressed={editor.isActive('code')}
                    onPressedChange={() => editor.chain().focus().toggleCode().run()}
                    aria-label="Toggle code"
                    className="data-[state=on]:bg-primary/20 data-[state=on]:text-primary"
                >
                    <Code className="h-4 w-4" />
                </Toggle>

                <div className="w-px h-5 bg-border/80 mx-1" />

                {/* Link Popover */}
                <Popover>
                    <PopoverTrigger asChild>
                        <Button
                            variant="ghost"
                            size="sm"
                            className={`h-8 px-2 text-xs gap-1 ${editor.isActive('link') ? 'bg-primary/20 text-primary' : ''}`}
                        >
                            <LinkIcon className="h-3.5 w-3.5" />
                        </Button>
                    </PopoverTrigger>
                    <PopoverContent className="w-80 p-3" align="start">
                        <div className="space-y-2">
                            <p className="text-xs font-semibold text-foreground">Insert Hyperlink</p>
                            <div className="flex gap-2">
                                <Input
                                    placeholder="https://example.com"
                                    value={linkUrl}
                                    onChange={e => setLinkUrl(e.target.value)}
                                    className="h-8 text-xs"
                                />
                                <Button size="sm" className="h-8 text-xs" onClick={setLink}>Apply</Button>
                            </div>
                        </div>
                    </PopoverContent>
                </Popover>

                {/* Image Popover */}
                <Popover>
                    <PopoverTrigger asChild>
                        <Button
                            variant="ghost"
                            size="sm"
                            className="h-8 px-2 text-xs gap-1"
                        >
                            <ImageIcon className="h-3.5 w-3.5" />
                        </Button>
                    </PopoverTrigger>
                    <PopoverContent className="w-80 p-3" align="start">
                        <div className="space-y-2">
                            <p className="text-xs font-semibold text-foreground">Insert Image URL</p>
                            <div className="flex gap-2">
                                <Input
                                    placeholder="https://example.com/image.jpg"
                                    value={imageUrl}
                                    onChange={e => setImageUrl(e.target.value)}
                                    className="h-8 text-xs"
                                />
                                <Button size="sm" className="h-8 text-xs" onClick={addImage}>Insert</Button>
                            </div>
                        </div>
                    </PopoverContent>
                </Popover>

                <div className="w-px h-5 bg-border/80 mx-1 ml-auto" />

                {/* Undo / Redo */}
                <Button
                    variant="ghost"
                    size="icon"
                    className="h-7 w-7 text-muted-foreground hover:text-foreground"
                    onClick={() => editor.chain().focus().undo().run()}
                    disabled={!editor.can().undo()}
                >
                    <Undo className="h-3.5 w-3.5" />
                </Button>
                <Button
                    variant="ghost"
                    size="icon"
                    className="h-7 w-7 text-muted-foreground hover:text-foreground"
                    onClick={() => editor.chain().focus().redo().run()}
                    disabled={!editor.can().redo()}
                >
                    <Redo className="h-3.5 w-3.5" />
                </Button>
            </div>

            {/* Editable Content */}
            <div className="relative min-h-[350px] bg-background/50">
                {(!value || value === '<p></p>') && (
                    <div className="absolute top-5 left-5 text-muted-foreground/50 pointer-events-none text-sm italic select-none">
                        Start crafting your wealth insight here, or click "Write with AI" above to generate a draft...
                    </div>
                )}
                <EditorContent
                    editor={editor}
                    className="min-h-[350px] max-h-[650px] overflow-y-auto"
                />
            </div>

            {/* Editor Footer Stats */}
            <div className="border-t border-border/60 bg-muted/20 px-4 py-2 flex items-center justify-between text-[11px] text-muted-foreground">
                <div className="flex items-center gap-3">
                    <span>{stats.words.toLocaleString()} words</span>
                    <span>•</span>
                    <span>{stats.chars.toLocaleString()} characters</span>
                </div>
                <div className="hidden sm:flex items-center gap-1.5 text-muted-foreground/70">
                    <Sparkles className="size-3 text-primary/70" />
                    <span>Markdown & Semantic HTML supported</span>
                </div>
            </div>
        </div>
    );
};

export default RichTextEditor;
