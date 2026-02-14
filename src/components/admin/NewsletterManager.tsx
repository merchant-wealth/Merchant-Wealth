"use client";

import { useState, useEffect } from "react";
import {
    Table,
    TableBody,
    TableCell,
    TableHead,
    TableHeader,
    TableRow,
} from "@/components/ui/table";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Search, Trash2, Download, RefreshCw, Mail } from "lucide-react";
import { format } from "date-fns";
import { useToast } from "@/hooks/use-toast";
import { getNewsletterSubscribers, deleteSubscriber } from "@/app/actions/newsletter";

interface Subscriber {
    id: string;
    email: string;
    name: string;
    phone: string;
    preference: string;
    status: string;
    created_at: string;
}

const NewsletterManager = () => {
    const [subscribers, setSubscribers] = useState<Subscriber[]>([]);
    const [loading, setLoading] = useState(true);
    const [searchTerm, setSearchTerm] = useState("");
    const { toast } = useToast();

    useEffect(() => {
        fetchSubscribers();
    }, []);

    const fetchSubscribers = async () => {
        setLoading(true);
        try {
            const result = await getNewsletterSubscribers();
            if (result.success && result.data) {
                setSubscribers(result.data as unknown as Subscriber[]);
            } else {
                toast({
                    title: "Error",
                    description: result.error || "Failed to fetch subscribers",
                    variant: "destructive",
                });
            }
        } catch (error) {
            console.error("Error fetching subscribers:", error);
        } finally {
            setLoading(false);
        }
    };

    const handleDelete = async (id: string, email: string) => {
        if (!confirm(`Are you sure you want to remove ${email} from the list?`)) return;

        try {
            const result = await deleteSubscriber(id);
            if (result.success) {
                toast({ title: "Subscriber removed", description: `${email} has been removed.` });
                fetchSubscribers();
            } else {
                toast({ title: "Error", description: result.error, variant: "destructive" });
            }
        } catch (error) {
            console.error("Error deleting subscriber:", error);
        }
    };

    const handleExport = () => {
        const headers = ["Name", "Email", "Phone", "Preference", "Joined Date"];
        const csvContent = [
            headers.join(","),
            ...subscribers.map(sub =>
                [
                    `"${sub.name || ''}"`,
                    `"${sub.email}"`,
                    `"${sub.phone || ''}"`,
                    `"${sub.preference}"`,
                    `"${format(new Date(sub.created_at), "yyyy-MM-dd")}"`
                ].join(",")
            )
        ].join("\n");

        const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" });
        const link = document.createElement("a");
        const url = URL.createObjectURL(blob);
        link.setAttribute("href", url);
        link.setAttribute("download", `subscribers_${format(new Date(), "yyyy-MM-dd")}.csv`);
        link.style.visibility = "hidden";
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
    };

    const filteredSubscribers = subscribers.filter(sub =>
        sub.email.toLowerCase().includes(searchTerm.toLowerCase()) ||
        (sub.name && sub.name.toLowerCase().includes(searchTerm.toLowerCase()))
    );

    return (
        <div className="space-y-6">
            <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
                <div>
                    <h2 className="text-3xl font-bold tracking-tight">Newsletter Subscribers</h2>
                    <p className="text-muted-foreground">Manage your email list and export for campaigns.</p>
                </div>
                <div className="flex items-center gap-2">
                    <Button variant="outline" onClick={fetchSubscribers}>
                        <RefreshCw className={`w-4 h-4 mr-2 ${loading ? 'animate-spin' : ''}`} />
                        Refresh
                    </Button>
                    <Button variant="outline" onClick={handleExport} disabled={subscribers.length === 0}>
                        <Download className="w-4 h-4 mr-2" />
                        Export CSV
                    </Button>
                </div>
            </div>

            <Card>
                <CardHeader>
                    <div className="flex items-center justify-between">
                        <div>
                            <CardTitle>Subscriber List</CardTitle>
                            <CardDescription>Total Subscribers: {subscribers.length}</CardDescription>
                        </div>
                        <div className="relative w-64">
                            <Search className="absolute left-2 top-2.5 h-4 w-4 text-muted-foreground" />
                            <Input
                                placeholder="Search email or name..."
                                value={searchTerm}
                                onChange={(e) => setSearchTerm(e.target.value)}
                                className="pl-8"
                            />
                        </div>
                    </div>
                </CardHeader>
                <CardContent>
                    <div className="rounded-md border">
                        <Table>
                            <TableHeader>
                                <TableRow>
                                    <TableHead>No.</TableHead>
                                    <TableHead>Name</TableHead>
                                    <TableHead>Email</TableHead>
                                    <TableHead>Preference</TableHead>
                                    <TableHead>Joined</TableHead>
                                    <TableHead className="text-right">Actions</TableHead>
                                </TableRow>
                            </TableHeader>
                            <TableBody>
                                {loading ? (
                                    <TableRow>
                                        <TableCell colSpan={6} className="text-center py-8 text-muted-foreground">
                                            Loading subscribers...
                                        </TableCell>
                                    </TableRow>
                                ) : filteredSubscribers.length === 0 ? (
                                    <TableRow>
                                        <TableCell colSpan={6} className="text-center py-8 text-muted-foreground">
                                            No subscribers found.
                                        </TableCell>
                                    </TableRow>
                                ) : (
                                    filteredSubscribers.map((sub, index) => (
                                        <TableRow key={sub.id}>
                                            <TableCell>{index + 1}</TableCell>
                                            <TableCell className="font-medium">{sub.name || "N/A"}</TableCell>
                                            <TableCell>
                                                <div className="flex flex-col">
                                                    <span>{sub.email}</span>
                                                    {sub.phone && <span className="text-xs text-muted-foreground">{sub.phone}</span>}
                                                </div>
                                            </TableCell>
                                            <TableCell>
                                                <Badge variant="outline" className="capitalize">
                                                    {sub.preference}
                                                </Badge>
                                            </TableCell>
                                            <TableCell>{format(new Date(sub.created_at), "MMM d, yyyy")}</TableCell>
                                            <TableCell className="text-right">
                                                <Button
                                                    variant="ghost"
                                                    size="icon"
                                                    onClick={() => handleDelete(sub.id, sub.email)}
                                                    className="text-red-500 hover:text-red-600 hover:bg-red-50"
                                                >
                                                    <Trash2 className="w-4 h-4" />
                                                </Button>
                                            </TableCell>
                                        </TableRow>
                                    ))
                                )}
                            </TableBody>
                        </Table>
                    </div>
                </CardContent>
            </Card>
        </div>
    );
};

export default NewsletterManager;
