import { useParams } from "react-router-dom";
import { useEffect, useState } from "react";

import { issueService } from "../api/services/issueService";
import { roomService } from "../api/services/roomService";


import type {
  IssueCategory,
  IssueReporterType,
  ReportIssueRequest,
  IssueCreated,
} from "../api/types/issue";

export default function TrackerPage() {
    const { token } = useParams<{ token?: string }>();
    return (<><p>Temp</p></>)
}