"use client";

import { useEffect, useState } from "react";
import { Clock, CheckCircle2, XCircle, AlertTriangle } from "lucide-react";

interface Approval {
  id: string;
  runId: string;
  type: string;
  agent: string;
  action: string;
  risk: string;
  preview?: string;
  status: "pending" | "approved" | "denied";
  createdAt: string;
}

export default function ApprovalPanel() {
  const [approvals, setApprovals] = useState<Approval[]>([]);
  const [loading, setLoading] = useState(true);
  const [processing, setProcessing] = useState<string | null>(null);

  // Fetch pending approvals
  const fetchApprovals = async () => {
    try {
      const response = await fetch("/api/approvals");
      const data = await response.json();
      setApprovals(data.approvals || []);
    } catch (error) {
      console.error("Failed to fetch approvals:", error);
    } finally {
      setLoading(false);
    }
  };

  // Handle approve/deny action
  const handleApproval = async (
    runId: string,
    approvalId: string,
    action: "approve" | "deny"
  ) => {
    setProcessing(approvalId);

    try {
      const response = await fetch("/api/approvals", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ runId, approvalId, action }),
      });

      if (response.ok) {
        // Refresh approvals list
        await fetchApprovals();
      } else {
        const error = await response.json();
        alert(`Failed to ${action}: ${error.error}`);
      }
    } catch (error) {
      console.error(`Failed to ${action}:`, error);
      alert(`Failed to ${action} approval`);
    } finally {
      setProcessing(null);
    }
  };

  useEffect(() => {
    fetchApprovals();
    // Poll for new approvals every 5 seconds
    const interval = setInterval(fetchApprovals, 5000);
    return () => clearInterval(interval);
  }, []);

  if (loading) {
    return (
      <div className="bg-gray-900 border border-gray-800 rounded-lg p-6">
        <div className="flex items-center gap-2 text-gray-400">
          <Clock className="w-4 h-4 animate-spin" />
          <span>Loading approvals...</span>
        </div>
      </div>
    );
  }

  if (approvals.length === 0) {
    return (
      <div className="bg-gray-900 border border-gray-800 rounded-lg p-6">
        <div className="text-center text-gray-500">
          <CheckCircle2 className="w-8 h-8 mx-auto mb-2 opacity-50" />
          <p className="text-sm">No pending approvals</p>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <div className="flex items-center gap-2">
        <AlertTriangle className="w-5 h-5 text-yellow-500" />
        <h3 className="text-lg font-semibold text-white">
          Pending Approvals ({approvals.length})
        </h3>
      </div>

      {approvals.map((approval) => (
        <div
          key={approval.id}
          className="bg-gray-900 border border-yellow-500/30 rounded-lg p-6 hover:border-yellow-500/50 transition-colors"
        >
          {/* Header */}
          <div className="flex items-start justify-between mb-4">
            <div>
              <h4 className="text-white font-semibold text-lg mb-1">
                {approval.action}
              </h4>
              <p className="text-gray-400 text-sm">
                Run ID: <code className="text-xs bg-gray-800 px-2 py-1 rounded">{approval.runId}</code>
              </p>
            </div>
            <div className="flex items-center gap-2 bg-yellow-500/10 px-3 py-1 rounded-full">
              <Clock className="w-4 h-4 text-yellow-500" />
              <span className="text-yellow-500 text-sm font-medium">Pending</span>
            </div>
          </div>

          {/* Details */}
          <div className="space-y-3 mb-4">
            <div className="grid grid-cols-2 gap-4 text-sm">
              <div>
                <span className="text-gray-500">Type:</span>
                <span className="ml-2 text-white capitalize">{approval.type}</span>
              </div>
              <div>
                <span className="text-gray-500">Agent:</span>
                <span className="ml-2 text-white capitalize">{approval.agent}</span>
              </div>
            </div>

            <div className="bg-red-500/10 border border-red-500/20 rounded p-3">
              <p className="text-red-400 text-sm font-medium mb-1">⚠️ Risk Assessment</p>
              <p className="text-gray-300 text-sm">{approval.risk}</p>
            </div>

            {approval.preview && (
              <div className="bg-blue-500/10 border border-blue-500/20 rounded p-3">
                <p className="text-blue-400 text-sm font-medium mb-1">📋 Preview</p>
                <p className="text-gray-300 text-sm">{approval.preview}</p>
              </div>
            )}

            <div className="text-xs text-gray-500">
              Requested: {new Date(approval.createdAt).toLocaleString()}
            </div>
          </div>

          {/* Action Buttons */}
          <div className="flex gap-3">
            <button
              onClick={() => handleApproval(approval.runId, approval.id, "approve")}
              disabled={processing === approval.id}
              className="flex-1 bg-green-600 hover:bg-green-700 disabled:bg-gray-700 disabled:cursor-not-allowed text-white font-semibold py-3 px-4 rounded-lg transition-colors flex items-center justify-center gap-2"
            >
              <CheckCircle2 className="w-5 h-5" />
              {processing === approval.id ? "Processing..." : "Approve"}
            </button>
            <button
              onClick={() => handleApproval(approval.runId, approval.id, "deny")}
              disabled={processing === approval.id}
              className="flex-1 bg-red-600 hover:bg-red-700 disabled:bg-gray-700 disabled:cursor-not-allowed text-white font-semibold py-3 px-4 rounded-lg transition-colors flex items-center justify-center gap-2"
            >
              <XCircle className="w-5 h-5" />
              {processing === approval.id ? "Processing..." : "Deny"}
            </button>
          </div>
        </div>
      ))}
    </div>
  );
}
