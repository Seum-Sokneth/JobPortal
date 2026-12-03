export interface Contact {
    id: number;
    name: string;
    email: string;
    message: string;
    status: "unread" | "read";
    created_at: string;
}

export type ContactResponse = Contact;

export type CreateContactMessage = Pick<Contact, "name" | "email" | "message">;
