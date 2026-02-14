"use client";

import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import {
    Table,
    TableBody,
    TableCell,
    TableHead,
    TableHeader,
    TableRow,
} from "@/components/ui/table";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
    Dialog,
    DialogContent,
    DialogHeader,
    DialogTitle,
    DialogDescription,
    DialogFooter,
} from "@/components/ui/dialog";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { useToast } from "@/hooks/use-toast";
import { format } from "date-fns";
import { Mail, Phone, Eye, Reply, Loader2, Send } from "lucide-react";
import { replyToMessage } from "@/app/actions/contact";

interface ContactSubmission {
    id: string;
    name: string;
    email: string;
    phone: string | null;
    subject: string;
    message: string;
    preferred_contact: string | null;
    status: 'new' | 'read' | 'replied' | 'archived';
    created_at: string;
}

const ContactManager = () => {
    const [submissions, setSubmissions] = useState<ContactSubmission[]>([]);
    const [loading, setLoading] = useState(true);
    const [selectedSubmission, setSelectedSubmission] = useState<ContactSubmission | null>(null);
    const [isViewOpen, setIsViewOpen] = useState(false);
    const [isReplyOpen, setIsReplyOpen] = useState(false);
    const [replyText, setReplyText] = useState("");
    const [sendingReply, setSendingReply] = useState(false);

    const { toast } = useToast();

    useEffect(() => {
        fetchSubmissions();

        const channel = supabase
            .channel('contact_changes_manager')
            .on(
                'postgres_changes',
                { event: '*', schema: 'public', table: 'contact_submissions' },
                () => {
                    fetchSubmissions();
                }
            )
            .subscribe();

        return () => {
            supabase.removeChannel(channel);
        };
    }, []);

    const fetchSubmissions = async () => {
        try {
            // Use Server Action to bypass RLS
            // We optimize by dynamially importing to avoid build issues if mixed environment
            const { getContactSubmissions } = await import("@/app/actions/contact");
            const result = await getContactSubmissions();

            if (result.success && result.data) {
                setSubmissions(result.data as unknown as ContactSubmission[]);
            } else {
                console.error("Failed to fetch submissions:", result.error);
                if (result.error?.includes("Service Role Key missing")) {
                    toast({
                        title: "Configuration Error",
                        description: "SUPABASE_SERVICE_ROLE_KEY is missing in .env. Admin features limited.",
                        variant: "destructive"
                    });
                }
            }
        } catch (error) {
            console.error('Error fetching submissions:', error);
        } finally {
            setLoading(false);
        }
    };

    const handleView = async (submission: ContactSubmission) => {
        setSelectedSubmission(submission);
        setIsViewOpen(true);
        // Mark as read if status is new
        if (submission.status === 'new') {
            await updateStatus(submission.id, 'read');
        }
    };

    const handleOpenReply = (submission: ContactSubmission) => {
        setSelectedSubmission(submission);
        setIsReplyOpen(true);
        // Pre-fill? No
    };

    const handleSendReply = async () => {
        if (!selectedSubmission || !replyText.trim()) return;

        setSendingReply(true);
        try {
            const result = await replyToMessage(
                selectedSubmission.id,
                selectedSubmission.email,
                selectedSubmission.name,
                replyText
            );

            if (!result.success) throw new Error(result.error);

            toast({
                title: "Reply Sent",
                description: `Email sent to ${selectedSubmission.name}`,
            });

            setIsReplyOpen(false);
            setReplyText("");
            // Update local state - Status should update via subscription, but we can do optimistic active update
            setSubmissions(prev =>
                prev.map(s => s.id === selectedSubmission.id ? { ...s, status: 'replied' } : s)
            );

        } catch (error: any) {
            console.error("Error sending reply:", error);
            toast({
                title: "Failed to send reply",
                description: error.message,
                variant: "destructive",
            });
        } finally {
            setSendingReply(false);
        }
    };

    const updateStatus = async (id: string, newStatus: ContactSubmission['status']) => {
        try {
            const { updateSubmissionStatus } = await import("@/app/actions/contact");
            const result = await updateSubmissionStatus(id, newStatus);

            if (!result.success) {
                throw new Error(result.error);
            }

            // Updating local state to reflect change immediately
            setSubmissions(prev =>
                prev.map(s => s.id === id ? { ...s, status: newStatus } : s)
            );
        } catch (error) {
            console.error('Error updating status:', error);
            toast({
                title: "Update Failed",
                description: "Could not update status",
                variant: "destructive"
            });
        }
    };

    const getStatusBadge = (status: string) => {
        switch (status) {
            case 'new': return <Badge className="bg-blue-500 hover:bg-blue-600">New</Badge>;
            case 'read': return <Badge variant="outline" className="text-gray-500">Read</Badge>;
            case 'replied': return <Badge className="bg-green-500 hover:bg-green-600">Replied</Badge>;
            default: return <Badge variant="secondary">{status}</Badge>;
        }
    };

    return (
        <div className="space-y-6">
            <Card>
                <CardHeader>
                    <CardTitle>Contact Submissions</CardTitle>
                </CardHeader>
                <CardContent>
                    {loading ? (
                        <div className="flex justify-center p-8">Loading...</div>
                    ) : submissions.length === 0 ? (
                        <div className="text-center p-8 text-muted-foreground">No messages found.</div>
                    ) : (
                        <Table>
                            <TableHeader>
                                <TableRow>
                                    <TableHead>Date</TableHead>
                                    <TableHead>Client</TableHead>
                                    <TableHead>Subject</TableHead>
                                    <TableHead>Contact</TableHead>
                                    <TableHead>Status</TableHead>
                                    <TableHead className="text-right">Actions</TableHead>
                                </TableRow>
                            </TableHeader>
                            <TableBody>
                                {submissions.map((sub) => (
                                    <TableRow key={sub.id}>
                                        <TableCell className="whitespace-nowrap">
                                            {format(new Date(sub.created_at), 'MMM d, yyyy')}
                                        </TableCell>
                                        <TableCell>
                                            <div className="font-medium">{sub.name}</div>
                                            <div className="text-xs text-muted-foreground">{sub.email}</div>
                                        </TableCell>
                                        <TableCell>
                                            <div className="font-medium truncate max-w-[150px]">{sub.subject}</div>
                                        </TableCell>
                                        <TableCell>
                                            {sub.preferred_contact && (
                                                <div className="flex items-center gap-1 text-sm capitalize">
                                                    {sub.preferred_contact === 'email' && <Mail className="w-3 h-3" />}
                                                    {sub.preferred_contact === 'phone' && <Phone className="w-3 h-3" />}
                                                    {sub.preferred_contact}
                                                </div>
                                            )}
                                        </TableCell>
                                        <TableCell>{getStatusBadge(sub.status)}</TableCell>
                                        <TableCell className="text-right">
                                            <div className="flex justify-end gap-2">
                                                <Button size="sm" variant="outline" onClick={() => handleView(sub)}>
                                                    <Eye className="w-4 h-4 mr-1" /> View
                                                </Button>
                                                <Button size="sm" onClick={() => handleOpenReply(sub)}>
                                                    <Reply className="w-4 h-4 mr-1" /> Reply
                                                </Button>
                                            </div>
                                        </TableCell>
                                    </TableRow>
                                ))}
                            </TableBody>
                        </Table>
                    )}
                </CardContent>
            </Card>

            {/* View Message Dialog */}
            <Dialog open={isViewOpen} onOpenChange={setIsViewOpen}>
                <DialogContent className="sm:max-w-md">
                    <DialogHeader>
                        <DialogTitle>Message Details</DialogTitle>
                    </DialogHeader>
                    {selectedSubmission && (
                        <div className="space-y-4">
                            <div className="grid grid-cols-2 gap-4 text-sm">
                                <div>
                                    <span className="font-semibold block text-muted-foreground">Name</span>
                                    {selectedSubmission.name}
                                </div>
                                <div>
                                    <span className="font-semibold block text-muted-foreground">Email</span>
                                    {selectedSubmission.email}
                                </div>
                                <div>
                                    <span className="font-semibold block text-muted-foreground">Phone</span>
                                    {selectedSubmission.phone || '-'}
                                </div>
                                <div>
                                    <span className="font-semibold block text-muted-foreground">Preferred Contact</span>
                                    {selectedSubmission.preferred_contact}
                                </div>
                                <div className="col-span-2">
                                    <span className="font-semibold block text-muted-foreground">Subject</span>
                                    {selectedSubmission.subject}
                                </div>
                            </div>
                            <div className="bg-muted p-4 rounded-md text-sm whitespace-pre-wrap">
                                {selectedSubmission.message}
                            </div>
                        </div>
                    )}
                    <DialogFooter>
                        <Button variant="outline" onClick={() => setIsViewOpen(false)}>Close</Button>
                        <Button onClick={() => {
                            setIsViewOpen(false);
                            if (selectedSubmission) handleOpenReply(selectedSubmission);
                        }}>
                            Reply
                        </Button>
                    </DialogFooter>
                </DialogContent>
            </Dialog>

            {/* Reply Dialog */}
            <Dialog open={isReplyOpen} onOpenChange={setIsReplyOpen}>
                <DialogContent className="sm:max-w-lg">
                    <DialogHeader>
                        <DialogTitle>Reply to {selectedSubmission?.name}</DialogTitle>
                        <DialogDescription>
                            This will send an email to {selectedSubmission?.email} from support@merchantwealth.in
                        </DialogDescription>
                    </DialogHeader>
                    <div className="space-y-4 py-4">
                        <div className="space-y-2">
                            <Label>Message</Label>
                            <Textarea
                                value={replyText}
                                onChange={(e) => setReplyText(e.target.value)}
                                placeholder="Write your reply here..."
                                rows={8}
                            />
                        </div>
                    </div>
                    <DialogFooter>
                        <Button variant="outline" onClick={() => setIsReplyOpen(false)}>Cancel</Button>
                        <Button onClick={handleSendReply} disabled={sendingReply}>
                            {sendingReply ? (
                                <>
                                    <Loader2 className="w-4 h-4 mr-2 animate-spin" /> Sending...
                                </>
                            ) : (
                                <>
                                    <Send className="w-4 h-4 mr-2" /> Send Reply
                                </>
                            )}
                        </Button>
                    </DialogFooter>
                </DialogContent>
            </Dialog>
        </div>
    );
};

export default ContactManager;
