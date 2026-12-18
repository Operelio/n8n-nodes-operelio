// Written by integrations/n8n/generate.mjs from integrations/samples. Don't edit by hand.

export const OPERELIO_EVENTS = [
  {
    "event": "lead.held",
    "name": "Lead Held",
    "description": "Starts when a trail holds a lead instead of pushing it. The lead shows why.",
    "sample": {
      "id": "0e9d8c7b-6a59-4483-9271-605f4e3d2c1b",
      "type": "lead.held",
      "createdAt": "2026-12-15T14:30:00.000Z",
      "workspaceId": "6f1c2a7e-3b4d-4e5f-8a9b-0c1d2e3f4a5b",
      "data": {
        "leadId": "2b7e9c1d-4f6a-4b8c-9d0e-1f2a3b4c5d6e",
        "trailId": "9a8b7c6d-5e4f-4a3b-8c2d-1e0f9a8b7c6d",
        "folderId": "4d3c2b1a-0f9e-4d8c-b7a6-5f4e3d2c1b0a",
        "isTest": false,
        "at": "2026-12-15T14:30:00.000Z",
        "reason": "waited_too_long"
      }
    }
  },
  {
    "event": "lead.pushed",
    "name": "Lead Pushed",
    "description": "Starts when a trail pushes a lead into your CRM.",
    "sample": {
      "id": "0e9d8c7b-6a59-4483-9271-605f4e3d2c1b",
      "type": "lead.pushed",
      "createdAt": "2026-12-15T14:30:00.000Z",
      "workspaceId": "6f1c2a7e-3b4d-4e5f-8a9b-0c1d2e3f4a5b",
      "data": {
        "leadId": "2b7e9c1d-4f6a-4b8c-9d0e-1f2a3b4c5d6e",
        "trailId": "9a8b7c6d-5e4f-4a3b-8c2d-1e0f9a8b7c6d",
        "folderId": "4d3c2b1a-0f9e-4d8c-b7a6-5f4e3d2c1b0a",
        "isTest": false,
        "at": "2026-12-15T14:30:00.000Z",
        "crm": "hubspot"
      }
    }
  },
  {
    "event": "run.completed",
    "name": "Run Completed",
    "description": "Starts when a trail run finishes: completed, parked, failed or canceled.",
    "sample": {
      "id": "0e9d8c7b-6a59-4483-9271-605f4e3d2c1b",
      "type": "run.completed",
      "createdAt": "2026-12-15T14:30:00.000Z",
      "workspaceId": "6f1c2a7e-3b4d-4e5f-8a9b-0c1d2e3f4a5b",
      "data": {
        "runId": "3e4f5a6b-7c8d-4e9f-a0b1-c2d3e4f5a6b7",
        "trailId": "9a8b7c6d-5e4f-4a3b-8c2d-1e0f9a8b7c6d",
        "status": "completed",
        "at": "2026-12-15T14:30:00.000Z"
      }
    }
  },
  {
    "event": "trail.paused",
    "name": "Trail Paused",
    "description": "Starts when a trail pauses by itself and needs attention.",
    "sample": {
      "id": "0e9d8c7b-6a59-4483-9271-605f4e3d2c1b",
      "type": "trail.paused",
      "createdAt": "2026-12-15T14:30:00.000Z",
      "workspaceId": "6f1c2a7e-3b4d-4e5f-8a9b-0c1d2e3f4a5b",
      "data": {
        "trailId": "9a8b7c6d-5e4f-4a3b-8c2d-1e0f9a8b7c6d",
        "reason": "needs_attention",
        "at": "2026-12-15T14:30:00.000Z"
      }
    }
  },
  {
    "event": "meeting.booked",
    "name": "Meeting Booked",
    "description": "Starts when a lead books a call.",
    "sample": {
      "id": "0e9d8c7b-6a59-4483-9271-605f4e3d2c1b",
      "type": "meeting.booked",
      "createdAt": "2026-12-15T14:30:00.000Z",
      "workspaceId": "6f1c2a7e-3b4d-4e5f-8a9b-0c1d2e3f4a5b",
      "data": {
        "meetingId": "7c6b5a49-3827-4165-9504-f3e2d1c0b9a8",
        "leadId": "2b7e9c1d-4f6a-4b8c-9d0e-1f2a3b4c5d6e",
        "trailId": "9a8b7c6d-5e4f-4a3b-8c2d-1e0f9a8b7c6d",
        "meetingTypeId": "1a2b3c4d-5e6f-4a7b-8c9d-0e1f2a3b4c5d",
        "hostCrm": "hubspot",
        "hostId": "81234567",
        "coHostIds": [],
        "via": "rep_link",
        "status": "booked",
        "startAt": "2026-12-17T15:00:00.000Z",
        "endAt": "2026-12-17T15:30:00.000Z",
        "at": "2026-12-15T14:30:00.000Z"
      }
    }
  },
  {
    "event": "meeting.reminder_due",
    "name": "Meeting Reminder Due",
    "description": "Starts a day before a booked call, when its reminder is due. A call booked less than a day ahead gets none.",
    "sample": {
      "id": "0e9d8c7b-6a59-4483-9271-605f4e3d2c1b",
      "type": "meeting.reminder_due",
      "createdAt": "2026-12-15T14:30:00.000Z",
      "workspaceId": "6f1c2a7e-3b4d-4e5f-8a9b-0c1d2e3f4a5b",
      "data": {
        "meetingId": "7c6b5a49-3827-4165-9504-f3e2d1c0b9a8",
        "leadId": "2b7e9c1d-4f6a-4b8c-9d0e-1f2a3b4c5d6e",
        "trailId": "9a8b7c6d-5e4f-4a3b-8c2d-1e0f9a8b7c6d",
        "meetingTypeId": "1a2b3c4d-5e6f-4a7b-8c9d-0e1f2a3b4c5d",
        "hostCrm": "hubspot",
        "hostId": "81234567",
        "coHostIds": [],
        "via": "rep_link",
        "status": "booked",
        "startAt": "2026-12-17T15:00:00.000Z",
        "endAt": "2026-12-17T15:30:00.000Z",
        "at": "2026-12-15T14:30:00.000Z"
      }
    }
  },
  {
    "event": "meeting.no_show",
    "name": "Meeting No-Show",
    "description": "Starts when a booked call is marked as a no-show.",
    "sample": {
      "id": "0e9d8c7b-6a59-4483-9271-605f4e3d2c1b",
      "type": "meeting.no_show",
      "createdAt": "2026-12-15T14:30:00.000Z",
      "workspaceId": "6f1c2a7e-3b4d-4e5f-8a9b-0c1d2e3f4a5b",
      "data": {
        "meetingId": "7c6b5a49-3827-4165-9504-f3e2d1c0b9a8",
        "leadId": "2b7e9c1d-4f6a-4b8c-9d0e-1f2a3b4c5d6e",
        "trailId": "9a8b7c6d-5e4f-4a3b-8c2d-1e0f9a8b7c6d",
        "meetingTypeId": "1a2b3c4d-5e6f-4a7b-8c9d-0e1f2a3b4c5d",
        "hostCrm": "hubspot",
        "hostId": "81234567",
        "coHostIds": [],
        "via": "rep_link",
        "status": "no_show",
        "startAt": "2026-12-17T15:00:00.000Z",
        "endAt": "2026-12-17T15:30:00.000Z",
        "at": "2026-12-15T14:30:00.000Z",
        "by": "crm"
      }
    }
  }
] as const;

export type OperelioEvent = (typeof OPERELIO_EVENTS)[number]["event"];
