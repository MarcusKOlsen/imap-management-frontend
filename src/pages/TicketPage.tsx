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

    return (
        <div className="flex items-center justify-between border-b border-gray-400 p-4"></div>
    )
}