export const runtime = 'edge';
import { NextRequest, NextResponse } from "next/server";
import { supabaseAdmin } from "@/lib/supabase/server";

// Force dynamic rendering (skip during build)
export const dynamic = 'force-dynamic';

// GET: Serve the HTML for a deployed site by slug
export async function GET(
  request: NextRequest,
  context: { params: Promise<{ slug: string }> }
) {
  try {
    const params = await context.params;
    const { slug } = params;

    // Fetch deployment by project_name (slug)
    const { data, error } = await supabaseAdmin
      .from("deployments")
      .select("html_content, project_name, platform, status")
      .eq("project_name", slug)
      .single();

    if (error || !data) {
      return NextResponse.json(
        { error: "Deployment not found" },
        { status: 404 }
      );
    }

    // Return the HTML content
    return new NextResponse((data as any).html_content, {
      headers: {
        "Content-Type": "text/html; charset=utf-8",
        "Cache-Control": "public, max-age=3600",
      },
    });
  } catch (error) {
    return NextResponse.json(
      { error: error instanceof Error ? error.message : "Failed to load deployment" },
      { status: 500 }
    );
  }
}
