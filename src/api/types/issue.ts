export type IssueStatus =
    | "open"
    | "in_progress"
    | "resolved"
    | "rejected";

export type IssueCategory =
    | "missing_equipment"
    | "broken_equipment"
    | "it_av"
    | "cleaning"
    | "other";

export type IssueReporterType =
    | "student"
    | "teacher"
    | "other";

export type IssueEventKind =
    | "reported"
    | "status"
    | "assignee"
    | "note";

export interface ReportIssueRequest {
    category: IssueCategory;
    subject: string;            
    description: string;        
    reporterType?: IssueReporterType; 
    reporterEmail?: string | null;    
}

export interface ListIssuesParams {
    status?: IssueStatus;
    building?: string;
    room?: string;
    category?: IssueCategory;
    assignee?: string;
    mine?: boolean;             
    reporter_type?: IssueReporterType;
    created_after?: string;     
    reporter_email?: string;    
    limit?: number;             
    offset?: number;
}

export interface UpdateIssueRequest {
    category?: IssueCategory | null;
    subject?: string | null;
    description?: string | null; 
    status?: IssueStatus | null;
    assignee_id?: number | null;
    reporter_type?: IssueReporterType | null;
    reporter_email?: string | null;
    note?: string | null; 
}

export interface AddNoteRequest {
    note: string;               
}

export interface UploadPhotoRequest {
    file: File;
}

//--------------------------------------
// Responses

export interface StaffOut {
    id: number;
    username: string;
}

export interface StaffRoomOut {
    code: string;
    name: string;
    building: string;
    floor: number;
    id: number;
}

export interface RoomOut {
    code: string;
    name: string;
    building: string;
    floor: number;
}

export interface PhotoOut {
    id: number;
    created_at: string;         
}

export interface EventOut {
    id: number;
    kind: IssueEventKind;
    actor: StaffOut | null;
    old_value: string;
    new_value: string;
    note: string;
    created_at: string;         
}

export interface IssueCreated {
    id: number;
    status: IssueStatus;
    created_at: string;         
    tracking_token: string;
}

export interface IssueOut {
    id: number;
    category: IssueCategory;
    subject: string;
    description: string;
    status: IssueStatus;
    room: StaffRoomOut;
    assignee: StaffOut | null;
    reporter_type: IssueReporterType;
    reporter_email: string;
    photos: PhotoOut[];
    created_at: string;         
    updated_at: string;         
}

export interface IssueDetailOut extends IssueOut {
    events: EventOut[];
}

export interface IssueStatusOut {
    id: number;
    category: IssueCategory;
    status: IssueStatus;
    room: RoomOut;
    created_at: string;         // date-time
    updated_at: string;         // date-time
}

export interface PagedIssueOut {
    items: IssueOut[];
    count: number;
}