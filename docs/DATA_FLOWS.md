# Data Flows & Sequence Diagrams

## 1. Transcript Import Sequence (Atomic & Idempotent)

```mermaid
sequenceDiagram
    participant UI as ImportDropzone
    participant API as POST /api/v1/import/transcript
    participant SVC as ImportService
    participant PARSER as TXT/VTT/JSON Parser
    participant DOM as TranscriptEngine
    participant DB as SQLite (Single Transaction)

    UI->>API: Upload file + Idempotency-Key
    API->>SVC: import_transcript(payload, key)
    SVC->>DB: Lookup ImportRecord by idempotency_key
    alt Idempotent replay
        DB-->>SVC: Existing ImportRecord + meeting_id
        SVC-->>API: 200 OK (existing meeting)
    else New import
        SVC->>PARSER: Validate size/UTF-8 & parse segments
        PARSER-->>SVC: RawSegment[]
        SVC->>DOM: Normalize speakers, ms timing, order & draft summary
        DOM-->>SVC: NormalizedImportBundle
        SVC->>DB: BEGIN TRANSACTION
        SVC->>DB: INSERT Meeting, Participants, Segments, Summary, Sections, ActionItems, ImportRecord
        Note over DB: FTS5 triggers auto-index rows
        alt Any invariant or DB failure
            SVC->>DB: ROLLBACK
            SVC-->>API: 422 / 500 (zero partial rows)
        else Success
            SVC->>DB: COMMIT
            SVC-->>API: 201 Created
        end
    end
```

## 2. Meeting Creation Sequence

```mermaid
sequenceDiagram
    participant UI as CreateMeetingDialog
    participant API as POST /api/v1/meetings
    participant SVC as MeetingService
    participant DOM as Domain Invariants
    participant DB as SQLite

    UI->>API: MeetingCreateRequest
    API->>SVC: create_meeting(dto)
    SVC->>DOM: Validate title, platform, duration_ms
    SVC->>DB: BEGIN TRANSACTION
    SVC->>DB: Upsert Participants & Topics
    SVC->>DB: INSERT Meeting + Links + Initial Summary
    SVC->>DB: COMMIT
    SVC-->>API: 201 Created
    UI->>UI: TanStack Query invalidates meetings cache
```

## 3. Transcript Playback Synchronization (Overlapping-Safe)

```mermaid
sequenceDiagram
    participant User
    participant Row as TranscriptSegmentRow
    participant Hook as usePlaybackSync
    participant Clock as VirtualTimer / HTML5 Audio
    participant Panel as TranscriptPanel

    User->>Row: Click segment (start_ms = 42500)
    Row->>Hook: seekTo(42500)
    Hook->>Clock: setCurrentTimeMs(42500)
    Clock-->>Hook: tick(currentTimeMs)
    Hook->>Hook: Resolve all overlapping segments where start_ms <= t < end_ms
    Hook->>Hook: Primary highlight tie-break: latest start_ms, then lowest sequence_index
    Hook-->>Panel: activeSegmentIds + primarySegmentId
    alt Auto-scroll active (not paused by user scroll)
        Panel->>Row: scrollIntoView(smooth, nearest)
    end
```

*Plain-Text Fallback:* When `has_source_timestamps = False`, segments store `start_ms = 0, end_ms = 0` ordered by `sequence_index`. Analytics (WPM / Talk-Time %) explicitly display `"Unavailable (no source timestamps)"` instead of invented values.

## 4. Workspace Search Sequence (FTS5 + Fallback)

```mermaid
sequenceDiagram
    participant UI as GlobalSearchDialog / AskFred
    participant API as GET /api/v1/search?q=...
    participant SVC as SearchService
    participant FTS as SQLite FTS5 Engine
    participant LIKE as Parameterized LIKE Fallback

    UI->>API: Debounced query
    API->>SVC: search_workspace(q, scope, limit)
    SVC->>SVC: Normalize & sanitize query tokens
    alt FTS5 available & valid syntax
        SVC->>FTS: MATCH + bm25() rank + snippet()
        FTS-->>SVC: Ranked hits with meeting_id & timestamp_ms
    else FTS5 unavailable or syntax error
        SVC->>LIKE: Parameterized LOWER(col) LIKE :pattern
        LIKE-->>SVC: Categorized hits
    end
    SVC-->>API: Grouped SearchResponse
    UI->>UI: Click hit -> /meetings/{id}?t={timestamp_ms}
```

## 5. Onboarding State Machine (5 Steps, Free-Plan Exit)

```mermaid
stateDiagram-v2
    [*] --> DemoAuth : "Get Started / Login"
    DemoAuth --> Step1_Features : "Demo OAuth / SSO"
    Step1_Features --> Step2_MeetingSettings : "Select features + Continue"
    Step2_MeetingSettings --> Step3a_Role : "Save prefs + Continue"
    Step3a_Role --> Step3b_Title : "Click role chip (inline transition)"
    Step3b_Title --> Step4_OptionalTrial : "Select title + Continue"
    Step4_OptionalTrial --> Step5_ConnectTools : "Continue with Free Plan"
    Step4_OptionalTrial --> Dashboard : "Top-right X -> Free Plan Exit"
    Step5_ConnectTools --> Dashboard : "Skip / Finish -> onboarding_completed=true"
    Dashboard --> [*]
```
