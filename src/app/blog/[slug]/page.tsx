import BlogDetailPage from "@/views/BlogDetailPage";
import { supabase } from "@/integrations/supabase/client";
import { Metadata } from "next";

interface Props {
  params: Promise<{ slug: string }> | { slug: string };
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const resolvedParams = await params;
  const slug = resolvedParams.slug;

  try {
    const { data: blog } = await supabase
      .from("blogs")
      .select("title, meta_title, meta_description, short_description, thumbnail_url, published_at")
      .eq("slug", slug)
      .maybeSingle();

    if (!blog) {
      return {
        title: "Article Not Found",
      };
    }

    const title = blog.meta_title || `${blog.title} | Merchant Wealth`;
    const description =
      blog.meta_description ||
      blog.short_description ||
      "Read educational insights on mutual fund investing by Hasan Merchant (ARN-347114).";
    const image = blog.thumbnail_url || "/images/og-image.jpg";

    return {
      title,
      description,
      alternates: {
        canonical: `https://merchantwealth.in/blog/${slug}`,
      },
      openGraph: {
        title,
        description,
        url: `https://merchantwealth.in/blog/${slug}`,
        siteName: "Merchant Wealth",
        type: "article",
        publishedTime: blog.published_at || undefined,
        images: [{ url: image }],
      },
      twitter: {
        card: "summary_large_image",
        title,
        description,
        images: [image],
      },
    };
  } catch (_) {
    return {
      title: "Article | Merchant Wealth",
    };
  }
}

export default function Page() {
  return <BlogDetailPage />;
}
