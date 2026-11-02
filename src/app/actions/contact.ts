"use server";

import { createClient } from "@supabase/supabase-js";
import { sendEmail, sendSupportEmail } from "@/lib/mail";
import { generateEmailHtml } from "@/lib/email-templates";

// Initialize Supabase Client for Public Actions
const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL!;
const supabaseKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!;
const supabase = createClient(supabaseUrl, supabaseKey);

// Initialize Supabase Admin Client for Privileged Actions (bypassing RLS)
// Note: This requires SUPABASE_SERVICE_ROLE_KEY to be set in .env
const serviceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY;
const adminSupabase = serviceRoleKey ? createClient(supabaseUrl, serviceRoleKey) : null;

interface ContactData {
  name: string;
  email: string;
  phone: string;
  subject: string;
  message: string;
  preferredContact: string; // matches form data (not snake_case)
}

export async function submitContactForm(data: ContactData) {
  try {
    // 0. Validate Required Fields
    if (!data.name?.trim() || !data.email?.trim() || !data.phone?.trim() || !data.subject?.trim() || !data.message?.trim()) {
      throw new Error("All fields (Name, Email, Phone, Subject, and Message) are required.");
    }

    // 1. Insert into Database
    const { error: dbError } = await supabase
      .from("contact_submissions")
      .insert({
        name: data.name,
        email: data.email,
        phone: data.phone,
        subject: data.subject,
        message: data.message,
        preferred_contact: data.preferredContact,
        status: "new",
      });

    if (dbError) throw new Error(`Database Error: ${dbError.message}`);

    // 2. Send Notification to Admin
    const adminEmail = process.env.ADMIN_EMAIL;
    if (adminEmail) {
      const emailHtml = generateEmailHtml({
        heading: "New Inquiry Received",
        subheading: "Contact Form Submission",
        content: `You have received a new message from <strong>${data.name}</strong>.<br/><br/>
                          <strong>Message:</strong><br/>
                          ${data.message.replace(/\n/g, '<br/>')}`,
        infoTable: {
          "Subject": data.subject,
          "Email": data.email,
          "Phone": data.phone || "Not Provided",
          "Preferred Contact": data.preferredContact || "Any"
        },
        action: {
          text: "Reply via Admin Panel",
          url: "https://merchantwealth.in/admin" // Or localhost for dev
        },
        footerText: "This is an automated notification."
      });

      await sendEmail({
        to: adminEmail,
        subject: `New Inquiry: ${data.subject}`,
        html: emailHtml,
        replyTo: data.email,
      });
    }

    return { success: true };
  } catch (error: any) {
    console.error("Server Action Error:", error);
    return { success: false, error: error.message };
  }
}

export async function replyToMessage(
  submissionId: string,
  userEmail: string,
  userName: string,
  replyContent: string
) {
  try {
    // 1. Update Status in Database (Using Admin Client if available to ensure permission)
    const client = adminSupabase || supabase;
    const { error: dbError } = await client
      .from("contact_submissions")
      .update({ status: "replied" })
      .eq("id", submissionId);

    if (dbError) throw new Error(`Database Update Error: ${dbError.message}`);

    // 2. Send Reply Email to User
    const emailHtml = generateEmailHtml({
      heading: "Response to Your Inquiry",
      subheading: "Support Team",
      content: `Dear ${userName},<br/><br/>
                      ${replyContent.replace(/\n/g, '<br/>')}<br/><br/>
                      We hope this answers your query. Feel free to reply to this email if you have more questions.`,
      footerText: "Thank you for choosing Merchant Wealth."
    });

    const emailResult = await sendSupportEmail({
      to: userEmail,
      subject: "Re: Your Inquiry - Merchant Wealth",
      html: emailHtml,
    });

    if (!emailResult.success) {
      console.warn("Reply status updated in DB, but email failed to dispatch:", emailResult.error);
      return { 
        success: true, 
        warning: "Reply saved to database. Note: Email could not be sent (please verify SMTP credentials in .env)." 
      };
    }

    return { success: true };
  } catch (error: any) {
    console.error("Reply Action Error:", error);
    return { success: false, error: error.message };
  }
}

export async function getContactSubmissions() {
  try {
    if (!adminSupabase) {
      console.warn("SUPABASE_SERVICE_ROLE_KEY is missing. Fetching contact submissions might fail due to RLS.");
      // Fallback to anon client, which will likely return [] if RLS blocks it.
      // We return a specific error to prompt the user.
      return { success: false, error: "Service Role Key missing in server configuration." };
    }

    const { data, error } = await adminSupabase
      .from("contact_submissions")
      .select("*")
      .order("created_at", { ascending: false });

    if (error) throw new Error(error.message);

    return { success: true, data };
  } catch (error: any) {
    console.error("Fetch Submissions Error:", error);
    return { success: false, error: error.message };
  }
}

export async function updateSubmissionStatus(id: string, status: string) {
  try {
    const client = adminSupabase || supabase;
    const { error } = await client
      .from("contact_submissions")
      .update({ status })
      .eq("id", id);

    if (error) throw new Error(error.message);
    return { success: true };
  } catch (error: any) {
    return { success: false, error: error.message };
  }
}
