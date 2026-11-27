import { useEffect, useState } from "react";
import { useNavigate, useParams, useLocation } from "react-router-dom";
import type { IssueOut } from "../api/types/issue";
import { issueService } from "../api/services/issueService";

export default function TicketPage(){
    const navigate = useNavigate();
    const location = useLocation();
    const { id } = useParams<{ id: string }>();

    const [issue, setIssue] = useState<IssueOut | null>(null);
    const [isLoading, setIsLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);

    const state = location.state as {background?: Location} | null;
    const isForeground = state?.background?.pathname === "/";

    const close = () => {
        if(isForeground) navigate("/")
    }

    useEffect(()=>{
        let ignore = false;
        (async () => {
            try {
                setIsLoading(true);
                const response = await issueService.getIssue(Number(id));
                if (!ignore) setIssue(response);
            } catch (err) {
                if (!ignore) {
                    setError(err instanceof Error ? err.message : "Failed to load issue");
                }
            } finally {
                if (!ignore) setIsLoading(false);
            }
        })();
        return () => {
            ignore = true;
        };
    }, [id]);

    // TODO: MAKE MOBILE ALWAYS BE FULL PAGE AND CHANGE LAYOUT FOR IT
    const pageContent = (
        <>
        <div className="flex items-center justify-between border-b border-gray-400 p-4">
            <h2 className="text-lg font-semibold uppercase tracking-wide">
            {issue ? `Issue ${issue.id}: ${issue.subject}` : `Issue #${id}`}
            </h2>
            {isForeground && (
                <button
                    onClick={close}
                    className="border border-black px-3 py-1 text-sm hover:bg-gray-100"
                >
                Close
                </button>
            )}
            
        </div>
        <div className="p-4">
            {isLoading && <p className="text-sm text-gray-500">Loading...</p>}
            {error && <p className="text-sm text-red-600">{error}</p>}
            {issue && (
            <>
                <p className="text-sm text-gray-700 mb-2">{issue.description}</p>
                <p className="text-xs text-gray-500">
                    Room {issue.room.code} - {issue.status}
                </p>
            </>
            )}
        </div>
        </>
    );

    if (!isForeground) {
        // Full page version
        return <div className="max-w-3xl mx-auto border border-black bg-white my-6">{pageContent}</div>;
    }

    return (
    <div
      onClick={close}
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-sm"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="bg-white border border-black shadow-xl w-full max-w-3xl max-h-[90vh] overflow-auto"
      >
        {pageContent}
      </div>
    </div>
  );
}