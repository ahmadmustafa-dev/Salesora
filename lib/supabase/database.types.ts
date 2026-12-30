export type Json = string | number | boolean | null | { [key: string]: Json | undefined } | Json[];

export type Database = {
  public: {
    Tables: {
      workspaces: {
        Row: {
          id: string;
          name: string;
          created_by: string;
          created_at: string;
        };
        Insert: {
          id?: string;
          name: string;
          created_by: string;
          created_at?: string;
        };
        Update: {
          name?: string;
        };
        Relationships: [];
      };
      workspace_members: {
        Row: {
          workspace_id: string;
          user_id: string;
          role: "owner" | "admin" | "member";
          created_at: string;
        };
        Insert: {
          workspace_id: string;
          user_id: string;
          role: "owner" | "admin" | "member";
          created_at?: string;
        };
        Update: {
          role?: "owner" | "admin" | "member";
        };
        Relationships: [];
      };
      leads: {
        Row: {
          id: string;
          workspace_id: string;
          name: string;
          title: string;
          company: string;
          industry: string;
          location: string;
          employees: string;
          revenue: string;
          email: string;
          signal_score: number;
          enriched: boolean;
          reviewed: boolean;
          created_by: string;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          workspace_id: string;
          name: string;
          title?: string;
          company: string;
          industry?: string;
          location?: string;
          employees?: string;
          revenue?: string;
          email: string;
          signal_score?: number;
          enriched?: boolean;
          reviewed?: boolean;
          created_by?: string;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          name?: string;
          title?: string;
          company?: string;
          industry?: string;
          location?: string;
          employees?: string;
          revenue?: string;
          email?: string;
          signal_score?: number;
          enriched?: boolean;
          reviewed?: boolean;
        };
        Relationships: [];
      };
      deals: {
        Row: {
          id: string;
          workspace_id: string;
          lead_id: string | null;
          name: string;
          company: string;
          value: number;
          stage: "discovery" | "qualification" | "proposal" | "negotiation" | "closed-won" | "closed-lost";
          owner_name: string;
          close_date: string;
          next_steps: Json;
          created_by: string;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          workspace_id: string;
          lead_id?: string | null;
          name: string;
          company: string;
          value?: number;
          stage?: "discovery" | "qualification" | "proposal" | "negotiation" | "closed-won" | "closed-lost";
          owner_name?: string;
          close_date?: string;
          next_steps?: Json;
          created_by?: string;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          lead_id?: string | null;
          name?: string;
          company?: string;
          value?: number;
          stage?: "discovery" | "qualification" | "proposal" | "negotiation" | "closed-won" | "closed-lost";
          owner_name?: string;
          close_date?: string;
          next_steps?: Json;
        };
        Relationships: [];
      };
      committee_members: {
        Row: {
          id: string;
          workspace_id: string;
          deal_id: string;
          name: string;
          title: string;
          role: "champion" | "economic-buyer" | "end-user" | "technical-evaluator" | "blocker" | "unknown";
          engaged: boolean;
          sentiment: "positive" | "neutral" | "negative" | "unknown";
          last_contact: string | null;
          created_at: string;
        };
        Insert: {
          id?: string;
          workspace_id: string;
          deal_id: string;
          name: string;
          title?: string;
          role?: "champion" | "economic-buyer" | "end-user" | "technical-evaluator" | "blocker" | "unknown";
          engaged?: boolean;
          sentiment?: "positive" | "neutral" | "negative" | "unknown";
          last_contact?: string | null;
          created_at?: string;
        };
        Update: {
          name?: string;
          title?: string;
          role?: "champion" | "economic-buyer" | "end-user" | "technical-evaluator" | "blocker" | "unknown";
          engaged?: boolean;
          sentiment?: "positive" | "neutral" | "negative" | "unknown";
          last_contact?: string | null;
        };
        Relationships: [];
      };
      meetings: {
        Row: {
          id: string;
          workspace_id: string;
          deal_id: string | null;
          title: string;
          meeting_date: string;
          attendees: string[];
          transcript_excerpt: string;
          summary: string;
          sentiment: "positive" | "neutral" | "negative";
          created_by: string;
          created_at: string;
        };
        Insert: {
          id?: string;
          workspace_id: string;
          deal_id?: string | null;
          title: string;
          meeting_date?: string;
          attendees?: string[];
          transcript_excerpt?: string;
          summary?: string;
          sentiment?: "positive" | "neutral" | "negative";
          created_by?: string;
          created_at?: string;
        };
        Update: {
          deal_id?: string | null;
          title?: string;
          meeting_date?: string;
          attendees?: string[];
          transcript_excerpt?: string;
          summary?: string;
          sentiment?: "positive" | "neutral" | "negative";
        };
        Relationships: [];
      };
      product_insights: {
        Row: {
          id: string;
          workspace_id: string;
          deal_id: string | null;
          meeting_id: string | null;
          type: "objection" | "pain-point" | "feature-request" | "competitor" | "buying-signal" | "praise";
          theme: string;
          detail: string;
          frequency: number;
          product_area: string;
          first_seen: string;
          last_seen: string;
          created_at: string;
        };
        Insert: {
          id?: string;
          workspace_id: string;
          deal_id?: string | null;
          meeting_id?: string | null;
          type: "objection" | "pain-point" | "feature-request" | "competitor" | "buying-signal" | "praise";
          theme: string;
          detail?: string;
          frequency?: number;
          product_area?: string;
          first_seen?: string;
          last_seen?: string;
          created_at?: string;
        };
        Update: {
          type?: "objection" | "pain-point" | "feature-request" | "competitor" | "buying-signal" | "praise";
          theme?: string;
          detail?: string;
          frequency?: number;
          product_area?: string;
          last_seen?: string;
        };
        Relationships: [];
      };
      sequences: {
        Row: {
          id: string;
          workspace_id: string;
          lead_id: string | null;
          name: string;
          target_persona: string;
          value_prop: string;
          created_by: string;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          workspace_id: string;
          lead_id?: string | null;
          name: string;
          target_persona: string;
          value_prop?: string;
          created_by?: string;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          lead_id?: string | null;
          name?: string;
          target_persona?: string;
          value_prop?: string;
        };
        Relationships: [];
      };
      sequence_steps: {
        Row: {
          id: string;
          workspace_id: string;
          sequence_id: string;
          step_order: number;
          channel: "email" | "linkedin" | "phone" | "task";
          day: number;
          subject: string | null;
          body: string;
          status: "pending" | "sent" | "replied" | "bounced";
          created_at: string;
        };
        Insert: {
          id?: string;
          workspace_id: string;
          sequence_id: string;
          step_order?: number;
          channel: "email" | "linkedin" | "phone" | "task";
          day?: number;
          subject?: string | null;
          body: string;
          status?: "pending" | "sent" | "replied" | "bounced";
          created_at?: string;
        };
        Update: {
          step_order?: number;
          channel?: "email" | "linkedin" | "phone" | "task";
          day?: number;
          subject?: string | null;
          body?: string;
          status?: "pending" | "sent" | "replied" | "bounced";
        };
        Relationships: [];
      };
      workspace_invitations: {
        Row: {
          id: string;
          workspace_id: string;
          email: string;
          role: "admin" | "member";
          status: "pending" | "accepted" | "revoked";
          invited_by: string;
          expires_at: string;
          created_at: string;
        };
        Insert: {
          id?: string;
          workspace_id: string;
          email: string;
          role?: "admin" | "member";
          status?: "pending" | "accepted" | "revoked";
          invited_by?: string;
          expires_at?: string;
          created_at?: string;
        };
        Update: {
          role?: "admin" | "member";
          status?: "pending" | "accepted" | "revoked";
        };
        Relationships: [];
      };
      workspace_subscriptions: {
        Row: {
          workspace_id: string;
          plan: "free" | "starter" | "growth" | "scale";
          status: "inactive" | "trialing" | "active" | "past_due" | "canceled";
          current_period_end: string | null;
          provider_customer_id: string | null;
          provider_subscription_id: string | null;
          updated_at: string;
        };
        Insert: {
          workspace_id: string;
          plan?: "free" | "starter" | "growth" | "scale";
          status?: "inactive" | "trialing" | "active" | "past_due" | "canceled";
          current_period_end?: string | null;
          provider_customer_id?: string | null;
          provider_subscription_id?: string | null;
          updated_at?: string;
        };
        Update: {
          plan?: "free" | "starter" | "growth" | "scale";
          status?: "inactive" | "trialing" | "active" | "past_due" | "canceled";
          current_period_end?: string | null;
          provider_customer_id?: string | null;
          provider_subscription_id?: string | null;
        };
        Relationships: [];
      };
    };
    Views: Record<string, never>;
    Functions: {
      is_workspace_member: {
        Args: { target_workspace_id: string };
        Returns: boolean;
      };
      has_workspace_admin_role: {
        Args: { target_workspace_id: string };
        Returns: boolean;
      };
      is_workspace_owner: {
        Args: { target_workspace_id: string };
        Returns: boolean;
      };
    };
    Enums: Record<string, never>;
    CompositeTypes: Record<string, never>;
  };
};
