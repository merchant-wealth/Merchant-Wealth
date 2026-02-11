'use client';

import {
    Linkedin,
    Twitter,
    Facebook,
    Link as LinkIcon,
    Share2
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useToast } from '@/hooks/use-toast';
import {
    Tooltip,
    TooltipContent,
    TooltipProvider,
    TooltipTrigger
} from '@/components/ui/tooltip';

interface StickyShareButtonsProps {
    url: string;
    title: string;
}

const StickyShareButtons = ({ url, title }: StickyShareButtonsProps) => {
    const { toast } = useToast();
    const encodedUrl = encodeURIComponent(url);
    const encodedTitle = encodeURIComponent(title);

    const shareLinks = [
        {
            name: 'LinkedIn',
            icon: <Linkedin className="h-5 w-5" />,
            href: `https://www.linkedin.com/sharing/share-offsite/?url=${encodedUrl}`,
            color: 'hover:text-[#0077b5] hover:bg-[#0077b5]/10'
        },
        {
            name: 'Twitter',
            icon: <Twitter className="h-5 w-5" />,
            href: `https://twitter.com/intent/tweet?url=${encodedUrl}&text=${encodedTitle}`,
            color: 'hover:text-[#1DA1F2] hover:bg-[#1DA1F2]/10'
        },
        {
            name: 'Facebook',
            icon: <Facebook className="h-5 w-5" />,
            href: `https://www.facebook.com/sharer/sharer.php?u=${encodedUrl}`,
            color: 'hover:text-[#4267B2] hover:bg-[#4267B2]/10'
        }
    ];

    const copyToClipboard = async () => {
        try {
            await navigator.clipboard.writeText(url);
            toast({
                title: "Link copied!",
                description: "The article link has been copied to your clipboard.",
            });
        } catch (err) {
            toast({
                title: "Failed to copy",
                description: "Please copy the URL manually.",
                variant: "destructive"
            });
        }
    };

    return (
        <TooltipProvider>
            <div className="fixed bottom-6 left-1/2 -translate-x-1/2 md:left-8 md:bottom-auto md:top-32 md:translate-x-0 z-40 flex md:flex-col items-center gap-3 p-2 rounded-full bg-background/80 backdrop-blur-md border shadow-lg transition-all duration-300">
                <div className="hidden md:flex flex-col items-center mb-2">
                    <span className="text-[10px] uppercase font-bold text-muted-foreground tracking-wider mb-1">Share</span>
                    <div className="w-px h-8 bg-border"></div>
                </div>

                {shareLinks.map((link) => (
                    <Tooltip key={link.name}>
                        <TooltipTrigger asChild>
                            <Button
                                variant="ghost"
                                size="icon"
                                className={`rounded-full transition-colors ${link.color}`}
                                onClick={() => window.open(link.href, '_blank', 'width=600,height=400')}
                            >
                                {link.icon}
                            </Button>
                        </TooltipTrigger>
                        <TooltipContent side="right">
                            <p>Share on {link.name}</p>
                        </TooltipContent>
                    </Tooltip>
                ))}

                <Tooltip>
                    <TooltipTrigger asChild>
                        <Button
                            variant="ghost"
                            size="icon"
                            className="rounded-full hover:bg-primary/10 hover:text-primary transition-colors"
                            onClick={copyToClipboard}
                        >
                            <LinkIcon className="h-5 w-5" />
                        </Button>
                    </TooltipTrigger>
                    <TooltipContent side="right">
                        <p>Copy Link</p>
                    </TooltipContent>
                </Tooltip>
            </div>
        </TooltipProvider>
    );
};

export default StickyShareButtons;
