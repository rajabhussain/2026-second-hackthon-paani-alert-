export const CATS = ['Water leakage', 'Flooded street', 'Broken pipe'];
export const STATUS = ['New', 'In progress', 'Resolved'];
export const TANKER_STATUS = ['Waiting', 'Dispatched', 'Delivered'];
export const COLORS = ['#d92d20', '#dc8a00', '#079455'];
export type Report = { id: string; uid?: string; cat: string; place: string; lat: number; lng: number; desc: string; s: number; photo?: string; sample?: boolean; createdAt?: any };
export type Tanker = { id: string; uid?: string; place: string; name: string; phone: string; s: number; sample?: boolean; createdAt?: any };
export type Data = { r: Report[]; t: Tanker[]; q: { id: string; s: number; createdAt?: any }[] };
