"use client";

import { useEffect, useState } from "react";
import { ArrowLeft, ExternalLink, Globe, Calendar, Package, AlertCircle } from "lucide-react";
import Link from "next/link";
export const dynamic = "force-dynamic";

interface Deployment {
  id: string;
  projectName: string;
  platform: string;
  url: string;
  status: "deploying" | "live" | "failed";
  taskId: string;
  agentId: string;
  metadata: Record<string, unknown>;
  createdAt: string;
  // Problem documentation
  problem?: string;
  solution?: string;
  reasoning?: string;
  targetAudience?: string;
  impact?: string;
  designStyle?: string;
  features?: string;
}

export default function DeploymentsPage() {
  const [deployments, setDeployments] = useState<Deployment[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    async function fetchDeployments() {
      try {
        const res = await fetch("/api/deployments");
        if (!res.ok) throw new Error("Failed to fetch deployments");
        const data = await res.json();
        setDeployments(data.deployments || []);
      } catch (err) {
        setError(err instanceof Error ? err.message : "Failed to load deployments");
      } finally {
        setLoading(false);
      }
    }
    fetchDeployments();
  }, []);

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-gray-950 via-purple-950 to-gray-950 text-white flex items-center justify-center">
        <div className="text-center">
          <div className="w-16 h-16 border-4 border-purple-500 border-t-transparent rounded-full animate-spin mx-auto mb-4" />
          <p className="text-gray-400">Loading deployments...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-gray-950 via-purple-950 to-gray-950 text-white flex items-center justify-center">
        <div className="text-center">
          <AlertCircle className="w-16 h-16 text-red-500 mx-auto mb-4" />
          <p className="text-red-400">{error}</p>
          <Link
            href="/"
            className="mt-4 inline-flex items-center gap-2 text-purple-400 hover:text-purple-300"
          >
            <ArrowLeft className="w-4 h-4" />
            Back to Dashboard
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-950 via-purple-950 to-gray-950 text-white p-8">
      {/* Header */}
      <div className="max-w-7xl mx-auto mb-8">
        <Link
          href="/"
          className="inline-flex items-center gap-2 text-purple-400 hover:text-purple-300 mb-6"
        >
          <ArrowLeft className="w-4 h-4" />
          Back to Dashboard
        </Link>

        <div className="flex items-center gap-4 mb-2">
          <Globe className="w-10 h-10 text-purple-400" />
          <h1 className="text-4xl font-bold bg-gradient-to-r from-purple-400 to-pink-400 bg-clip-text text-transparent">
            Deployed Websites
          </h1>
        </div>
        <p className="text-gray-400">
          {deployments.length} {deployments.length === 1 ? "site" : "sites"} deployed by The Hive
        </p>
      </div>

      {/* Deployments Grid */}
      <div className="max-w-7xl mx-auto grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {deployments.length === 0 ? (
          <div className="col-span-full text-center py-16">
            <Package className="w-16 h-16 text-gray-600 mx-auto mb-4" />
            <p className="text-gray-500 text-lg">No deployments yet</p>
            <p className="text-gray-600 text-sm mt-2">
              Dev team will start deploying websites soon
            </p>
          </div>
        ) : (
          deployments.map((deployment) => (
            <div
              key={deployment.id}
              className="bg-white/5 backdrop-blur-lg border border-white/10 rounded-2xl p-6 hover:bg-white/10 transition-all group"
            >
              {/* Status Badge */}
              <div className="flex items-center justify-between mb-4">
                <span
                  className={`px-3 py-1 rounded-full text-xs font-semibold ${
                    deployment.status === "live"
                      ? "bg-green-500/20 text-green-400"
                      : deployment.status === "deploying"
                      ? "bg-yellow-500/20 text-yellow-400"
                      : "bg-red-500/20 text-red-400"
                  }`}
                >
                  {deployment.status.toUpperCase()}
                </span>
                <span className="px-3 py-1 rounded-full text-xs font-semibold bg-purple-500/20 text-purple-400">
                  {deployment.platform}
                </span>
              </div>

              {/* Project Name */}
              <h3 className="text-xl font-bold text-white mb-3 capitalize">
                {deployment.projectName.replace(/-/g, " ")}
              </h3>

              {/* Problem Documentation */}
              {deployment.problem && (
                <div className="mb-4 space-y-2 text-sm">
                  <div className="p-3 bg-blue-500/10 border border-blue-500/20 rounded-lg">
                    <p className="text-blue-400 font-semibold mb-1">Problem</p>
                    <p className="text-gray-300 text-xs leading-relaxed">{deployment.problem}</p>
                  </div>

                  {deployment.reasoning && (
                    <div className="p-3 bg-purple-500/10 border border-purple-500/20 rounded-lg">
                      <p className="text-purple-400 font-semibold mb-1">Why It Matters</p>
                      <p className="text-gray-300 text-xs leading-relaxed">{deployment.reasoning}</p>
                    </div>
                  )}

                  {deployment.impact && (
                    <div className="p-3 bg-green-500/10 border border-green-500/20 rounded-lg">
                      <p className="text-green-400 font-semibold mb-1">Impact</p>
                      <p className="text-gray-300 text-xs leading-relaxed">{deployment.impact}</p>
                    </div>
                  )}
                </div>
              )}

              {/* Metadata */}
              <div className="space-y-2 mb-4 text-sm">
                <div className="flex items-center gap-2 text-gray-400">
                  <Calendar className="w-4 h-4" />
                  {new Date(deployment.createdAt).toLocaleDateString("en-US", {
                    month: "short",
                    day: "numeric",
                    year: "numeric",
                  })}
                </div>
                <div className="flex items-center gap-2 text-gray-400">
                  <Package className="w-4 h-4" />
                  By {deployment.agentId}
                </div>
              </div>

              {/* View Button */}
              <a
                href={deployment.url}
                target={deployment.platform === "local" ? "_blank" : "_blank"}
                rel="noopener noreferrer"
                className="flex items-center justify-center gap-2 w-full py-3 px-4 bg-gradient-to-r from-purple-600 to-pink-600 hover:from-purple-700 hover:to-pink-700 rounded-lg font-semibold transition-all group-hover:shadow-lg group-hover:shadow-purple-500/50"
              >
                <ExternalLink className="w-4 h-4" />
                {deployment.platform === "local" ? "View Site" : "Open Live Site"}
              </a>
            </div>
          ))
        )}
      </div>
    </div>
  );
}
