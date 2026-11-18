import type { RoomOut, StaffRoomOut } from "./issue";
export type { RoomOut, StaffRoomOut };


export interface SearchRoomsParams {
    search: string;
    building?: string | null;
    limit?: number;
    offset?: number;   
}

export interface ListRoomsParams {
    search?: string | null;
    building?: string | null;
    limit?: number;
    offset?: number;
}

export interface CreateRoomRequest {
    code: string;
    name?: string;
    building: string;
    floor: number;
}


export interface UpdateRoomRequest {
    code?: string | null;
    name?: string | null;
    building?: string | null;
    floor?: number | null;
}

// --------------
// Responses

export interface RoomSearchOut {
    code: string;
    name: string;
    building: string;
    floor: number;
    qr_token: string;
}


export interface BuildingOut {
    building: string;
    floors: number[];
}

export interface PagedRoomSearchOut {
    items: RoomSearchOut[];
    count: number;
}

export interface PagedStaffRoomOut {
    items: StaffRoomOut[];
    count: number;
}