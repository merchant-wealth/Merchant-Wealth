"use server";

import { createClient } from "@supabase/supabase-js";
import { sendEmail } from "@/lib/mail";
import { generateEmailHtml } from "@/lib/email-templates";

// Initialize Supabase Client
const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL!;
const supabaseKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!;
const supabase = createClient(supabaseUrl, supabaseKey);

// Initialize Admin Supabase Client (bypassing RLS)
const serviceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY;
const adminSupabase = serviceRoleKey ? createClient(supabaseUrl, serviceRoleKey) : null;

interface SubscriberData {
    name: string;
    email: string;
    phone: string;
    preference: string;
}

export async function subscribeToNewsletter(data: SubscriberData) {
    try {
        // 1. Insert into Database
        // We use adminSupabase if available to ensure we can write even if RLS is strict, 
        // though for 'insert' usually 'anon' is allowed if configured.
        // However, to check for duplicates without exposing data, service role is safer.
        const client = adminSupabase || supabase;

        // Check if already exists
        const { data: existing } = await client
            .from("newsletter_subscribers")
            .select("id")
            .eq("email", data.email)
            .single();

        if (existing) {
            return { success: false, error: "This email is already subscribed." };
        }

        const { error: dbError } = await client
            .from("newsletter_subscribers")
            .insert({
                name: data.name,
                email: data.email,
                phone: data.phone,
                preference: data.preference,
                status: "active",
            });

        if (dbError) throw new Error(`Database Error: ${dbError.message}`);

        // 2. Send Admin Notification
        const adminEmail = process.env.ADMIN_EMAIL;
        console.log("Attempting to send notification. Admin Email:", adminEmail ? "Set" : "Not Set");

        if (adminEmail) {
            const emailHtml = generateEmailHtml({
                heading: "New Newsletter Subscriber",
                subheading: "A new user has joined the list",
                content: `<strong>${data.name}</strong> has subscribed to the newsletter.`,
                infoTable: {
                    "Name": data.name,
                    "Email": data.email,
                    "Phone": data.phone,
                    "Preference": data.preference
                },
                action: {
                    text: "Manage Subscribers",
                    url: "https://merchantwealth.in/admin?tab=newsletter"
                },
                footerText: "Merchant Wealth Automated System"
            });

            const emailResult = await sendEmail({
                to: adminEmail,
                subject: `New Subscriber: ${data.name}`,
                html: emailHtml,
            });

            console.log("Email Sending Result:", emailResult);
        } else {
            console.warn("ADMIN_EMAIL is not set in environment variables. Skipping notification.");
        }

        return { success: true };
    } catch (error: any) {
        console.error("Newsletter Subscription Error:", error);
        return { success: false, error: error.message };
    }
}

export async function getNewsletterSubscribers() {
    try {
        if (!adminSupabase) {
            return { success: false, error: "Service Role Key missing. Cannot fetch subscribers." };
        }

        const { data, error } = await adminSupabase
            .from("newsletter_subscribers")
            .select("*")
            .order("created_at", { ascending: false });

        if (error) throw new Error(error.message);

        return { success: true, data };
    } catch (error: any) {
        console.error("Fetch Subscribers Error:", error);
        return { success: false, error: error.message };
    }
}

export async function deleteSubscriber(id: string) {
    try {
        if (!adminSupabase) {
            return { success: false, error: "Service Role Key missing." };
        }

        const { error } = await adminSupabase
            .from("newsletter_subscribers")
            .delete()
            .eq("id", id);

        if (error) throw new Error(error.message);

        return { success: true };
    } catch (error: any) {
        return { success: false, error: error.message };
    }
}
